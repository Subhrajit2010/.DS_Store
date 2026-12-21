"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

export interface ImageSequenceCanvasHandle {
  /** Imperatively draw a specific 0-based frame index without triggering a React re-render. */
  renderFrame: (index: number) => void;
  /** Number of frames currently cached in memory. */
  getLoadedCount: () => number;
}

export interface ImageSequenceCanvasProps {
  /** Total number of frames in the sequence. Defaults to 960. */
  totalFrames?: number;
  /** Number of initial frames to preload before hiding the preloader. Defaults to 150. */
  preloadCount?: number;
  /** 1-based starting frame number in filenames. Defaults to 1. */
  startIndex?: number;
  /** URL prefix before the zero-padded frame number. Defaults to "/frames/frame_". */
  framePrefix?: string;
  /** File extension including the dot. Defaults to ".jpg". */
  frameExtension?: string;
  /** Zero-padding width for the frame number. Defaults to 4. */
  padLength?: number;
  /** Optional 0-based frame index to render declaratively. */
  frameIndex?: number;
  /** How the image scales within the canvas. Defaults to "cover". */
  fit?: "cover" | "contain";
  /** Optional className applied to the outer container. */
  className?: string;
  /** Whether to show the fullscreen loading percentage overlay. Defaults to true. */
  showPreloader?: boolean;
  /** Called once the initial preload batch has finished loading. */
  onReady?: () => void;
}

const PRELOAD_CONCURRENCY = 12;
const BACKGROUND_CONCURRENCY = 6;

function buildFrameUrl(
  zeroBasedIndex: number,
  startIndex: number,
  framePrefix: string,
  frameExtension: string,
  padLength: number
): string {
  const frameNumber = String(zeroBasedIndex + startIndex).padStart(
    padLength,
    "0"
  );
  return `${framePrefix}${frameNumber}${frameExtension}`;
}

function drawImageFitted(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number,
  fit: "cover" | "contain"
) {
  const imgWidth = img.naturalWidth;
  const imgHeight = img.naturalHeight;
  if (!imgWidth || !imgHeight || !canvasWidth || !canvasHeight) return;

  const imgRatio = imgWidth / imgHeight;
  const canvasRatio = canvasWidth / canvasHeight;

  let drawWidth = canvasWidth;
  let drawHeight = canvasHeight;

  if (fit === "cover") {
    if (canvasRatio > imgRatio) {
      drawWidth = canvasWidth;
      drawHeight = canvasWidth / imgRatio;
    } else {
      drawHeight = canvasHeight;
      drawWidth = canvasHeight * imgRatio;
    }
  } else if (canvasRatio > imgRatio) {
    drawHeight = canvasHeight;
    drawWidth = canvasHeight * imgRatio;
  } else {
    drawWidth = canvasWidth;
    drawHeight = canvasWidth / imgRatio;
  }

  const offsetX = (canvasWidth - drawWidth) * 0.5;
  const offsetY = (canvasHeight - drawHeight) * 0.5;

  if (fit !== "cover") {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }
  ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

export const ImageSequenceCanvas = forwardRef<
  ImageSequenceCanvasHandle,
  ImageSequenceCanvasProps
>(function ImageSequenceCanvas(
  {
    totalFrames = 960,
    preloadCount = 150,
    startIndex = 1,
    framePrefix = "/frames/frame_",
    frameExtension = ".jpg",
    padLength = 4,
    frameIndex = 0,
    fit = "cover",
    className = "",
    showPreloader = true,
    onReady,
  },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const currentFrameRef = useRef<number>(frameIndex);
  const lastDrawnRef = useRef<{
    img: HTMLImageElement;
    width: number;
    height: number;
  } | null>(null);
  const loadedCountRef = useRef<number>(0);
  const onReadyRef = useRef(onReady);

  const [progress, setProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [showOverlay, setShowOverlay] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  const drawFrame = useCallback(
    (index: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      let ctx = ctxRef.current;
      if (!ctx) {
        ctx = canvas.getContext("2d", {
          alpha: false,
          desynchronized: true,
        });
        ctxRef.current = ctx;
      }
      if (!ctx) return;

      const clamped = Math.max(0, Math.min(totalFrames - 1, Math.round(index)));
      currentFrameRef.current = clamped;

      const frames = framesRef.current;
      let img = frames[clamped];

      // Fall back to the nearest loaded frame to avoid blank flashes during fast scrubbing.
      if (!img) {
        for (let offset = 1; offset < totalFrames; offset++) {
          if (clamped - offset >= 0 && frames[clamped - offset]) {
            img = frames[clamped - offset];
            break;
          }
          if (clamped + offset < totalFrames && frames[clamped + offset]) {
            img = frames[clamped + offset];
            break;
          }
        }
      }

      if (!img) return;

      const lastDrawn = lastDrawnRef.current;
      if (
        lastDrawn &&
        lastDrawn.img === img &&
        lastDrawn.width === canvas.width &&
        lastDrawn.height === canvas.height
      ) {
        return;
      }

      drawImageFitted(ctx, img, canvas.width, canvas.height, fit);
      lastDrawnRef.current = {
        img,
        width: canvas.width,
        height: canvas.height,
      };
    },
    [fit, totalFrames]
  );

  useImperativeHandle(
    ref,
    () => ({
      renderFrame: drawFrame,
      getLoadedCount: () => loadedCountRef.current,
    }),
    [drawFrame]
  );

  // Sync declarative frameIndex prop changes.
  useEffect(() => {
    drawFrame(frameIndex);
  }, [frameIndex, drawFrame]);

  // Keep canvas backing store matched to its CSS size and devicePixelRatio.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const nextWidth = Math.max(1, Math.round(rect.width * dpr));
      const nextHeight = Math.max(1, Math.round(rect.height * dpr));

      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
        lastDrawnRef.current = null;
      }
      drawFrame(currentFrameRef.current);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener("resize", resize);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [drawFrame]);

  // Preload initial frames, hide preloader, then fetch remaining frames in the background.
  useEffect(() => {
    let cancelled = false;
    const targetPreload = Math.min(Math.max(1, preloadCount), totalFrames);
    framesRef.current = new Array<HTMLImageElement | null>(totalFrames).fill(
      null
    );
    loadedCountRef.current = 0;

    setProgress(0);
    setIsReady(false);
    setShowOverlay(true);
    setLoadError(null);

    const loadSingleFrame = (index: number): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled) {
          resolve();
          return;
        }

        const img = new Image();
        img.decoding = "async";

        const finish = (success: boolean) => {
          img.onload = null;
          img.onerror = null;
          if (!cancelled && success) {
            framesRef.current[index] = img;
            loadedCountRef.current += 1;
            if (index === currentFrameRef.current) {
              drawFrame(index);
            }
          }
          resolve();
        };

        img.onload = () => {
          if (typeof img.decode === "function") {
            img
              .decode()
              .then(() => finish(true))
              .catch(() => finish(true));
          } else {
            finish(true);
          }
        };

        img.onerror = () => finish(false);
        img.src = buildFrameUrl(
          index,
          startIndex,
          framePrefix,
          frameExtension,
          padLength
        );
      });

    const loadIndices = async (
      indices: number[],
      concurrency: number,
      onEachSettled?: (completed: number, total: number) => void
    ) => {
      const count = indices.length;
      if (count <= 0) return;

      let cursor = 0;
      let completed = 0;

      const worker = async () => {
        while (!cancelled) {
          const current = cursor;
          if (current >= count) return;
          cursor += 1;

          await loadSingleFrame(indices[current]);
          completed += 1;
          onEachSettled?.(completed, count);
        }
      };

      const workerCount = Math.min(concurrency, count);
      await Promise.all(Array.from({ length: workerCount }, () => worker()));
    };

    const run = async () => {
      // Phase 1: Preload initial frames and update loading percentage.
      const initialIndices = Array.from(
        { length: targetPreload },
        (_, i) => i
      );
      await loadIndices(
        initialIndices,
        PRELOAD_CONCURRENCY,
        (done, total) => {
          if (cancelled) return;
          setProgress(Math.round((done / total) * 100));
        }
      );

      if (cancelled) return;

      if (loadedCountRef.current === 0) {
        setLoadError(
          `No frames could be loaded from ${framePrefix}${String(startIndex).padStart(padLength, "0")}${frameExtension}.`
        );
        return;
      }

      // Ensure the initial frame is rendered before revealing the canvas.
      drawFrame(currentFrameRef.current);
      setProgress(100);
      setIsReady(true);
      onReadyRef.current?.();

      // Phase 2: Fast sparse skeleton pass first (including final frame_0960) so the
      // opening intro always reaches the Garden finale even on phone Wi-Fi, then fill gaps.
      if (targetPreload < totalFrames) {
        const startBackground = async () => {
          const skeletonIndices: number[] = [];
          const remainingIndices: number[] = [];
          const skeletonStep = 8;

          for (let i = targetPreload; i < totalFrames; i++) {
            const isSkeleton =
              i === totalFrames - 1 || (i - targetPreload) % skeletonStep === 0;
            if (isSkeleton) {
              skeletonIndices.push(i);
            } else {
              remainingIndices.push(i);
            }
          }

          await loadIndices(skeletonIndices, PRELOAD_CONCURRENCY);
          if (cancelled) return;
          await loadIndices(remainingIndices, BACKGROUND_CONCURRENCY);
        };

        if (typeof window.requestIdleCallback === "function") {
          window.requestIdleCallback(() => void startBackground(), {
            timeout: 300,
          });
        } else {
          setTimeout(() => void startBackground(), 0);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [
    totalFrames,
    preloadCount,
    startIndex,
    framePrefix,
    frameExtension,
    padLength,
    drawFrame,
  ]);

  // Unmount the overlay after the fade-out transition completes.
  useEffect(() => {
    if (!isReady) return;
    const timer = window.setTimeout(() => setShowOverlay(false), 500);
    return () => window.clearTimeout(timer);
  }, [isReady]);

  return (
    <div
      className={`relative h-[100dvh] w-full overflow-hidden bg-black ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        aria-label="Image sequence canvas"
      />

      {showPreloader && showOverlay && (
        <div
          role="status"
          aria-live="polite"
          aria-label={`Loading frames: ${progress}%`}
          className={`fixed inset-0 z-[55] flex flex-col items-center justify-center bg-[#050505] text-white transition-opacity duration-700 ease-out ${
            isReady ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          {/* Editorial brand mark during preload */}
          <div className="mb-10 flex items-center gap-3 opacity-85">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              className="text-amber-100/90"
              aria-hidden="true"
            >
              <rect
                x="2.5"
                y="2.5"
                width="19"
                height="19"
                stroke="currentColor"
                strokeWidth="1"
              />
              <path
                d="M2.5 14.5H15.5V21.5"
                stroke="currentColor"
                strokeWidth="1"
              />
              <circle cx="17.5" cy="7.5" r="1.5" fill="currentColor" />
            </svg>
            <span className="text-[11px] font-medium tracking-[0.28em] text-white/90">
              DreamHOMES
            </span>
          </div>

          <span className="font-mono text-5xl font-extralight tracking-tight text-white tabular-nums sm:text-6xl">
            {progress}
            <span className="ml-1 text-xl text-amber-100/60 sm:text-2xl">%</span>
          </span>
          <div className="mt-7 h-px w-52 overflow-hidden bg-white/12">
            <div
              className="h-full bg-gradient-to-r from-amber-200/70 via-amber-100 to-white shadow-[0_0_12px_rgba(253,230,138,0.65)] transition-[width] duration-150 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-5 text-[10px] uppercase tracking-[0.34em] text-white/45">
            {loadError ? loadError : "Preparing residence"}
          </p>
        </div>
      )}
    </div>
  );
});

export default ImageSequenceCanvas;
