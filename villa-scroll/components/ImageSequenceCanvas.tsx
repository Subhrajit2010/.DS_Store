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

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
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
    onReady,
  },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const currentFrameRef = useRef<number>(frameIndex);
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
      const ctx = canvas.getContext("2d");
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
      drawImageFitted(ctx, img, canvas.width, canvas.height, fit);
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
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = Math.max(1, Math.round(rect.width * dpr));
      const nextHeight = Math.max(1, Math.round(rect.height * dpr));

      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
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

    const loadRange = async (
      start: number,
      end: number,
      concurrency: number,
      onEachSettled?: (completed: number, total: number) => void
    ) => {
      const count = end - start;
      if (count <= 0) return;

      let nextIndex = start;
      let completed = 0;

      const worker = async () => {
        while (!cancelled) {
          const current = nextIndex;
          if (current >= end) return;
          nextIndex += 1;

          await loadSingleFrame(current);
          completed += 1;
          onEachSettled?.(completed, count);
        }
      };

      const workerCount = Math.min(concurrency, count);
      await Promise.all(Array.from({ length: workerCount }, () => worker()));
    };

    const run = async () => {
      // Phase 1: Preload initial frames and update loading percentage.
      await loadRange(0, targetPreload, PRELOAD_CONCURRENCY, (done, total) => {
        if (cancelled) return;
        setProgress(Math.round((done / total) * 100));
      });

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

      // Phase 2: Fetch and cache remaining frames in the background without blocking UI.
      if (targetPreload < totalFrames) {
        const startBackground = () => {
          void loadRange(targetPreload, totalFrames, BACKGROUND_CONCURRENCY);
        };

        if (typeof window.requestIdleCallback === "function") {
          window.requestIdleCallback(startBackground, { timeout: 500 });
        } else {
          setTimeout(startBackground, 0);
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
      className={`relative h-screen w-full overflow-hidden bg-black ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        aria-label="Image sequence canvas"
      />

      {showOverlay && (
        <div
          role="status"
          aria-live="polite"
          aria-label={`Loading frames: ${progress}%`}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-black text-white transition-opacity duration-500 ${
            isReady ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <span className="font-mono text-5xl font-light tracking-tight tabular-nums sm:text-6xl">
            {progress}%
          </span>
          <div className="mt-6 h-px w-48 overflow-hidden bg-white/15">
            <div
              className="h-full bg-white transition-[width] duration-150 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-4 text-xs uppercase tracking-[0.25em] text-white/50">
            {loadError ? loadError : "Loading sequence"}
          </p>
        </div>
      )}
    </div>
  );
});

export default ImageSequenceCanvas;
