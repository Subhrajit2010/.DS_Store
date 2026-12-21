"use client";

import { useCallback, useRef } from "react";
import { INTERIOR_CHAPTERS, type InteriorChapter } from "./InteriorOverlays";

export interface ProgressNavProps {
  activeChapterId: string | null;
  progressFillRef?: React.RefObject<HTMLDivElement | null>;
  progressThumbRef?: React.RefObject<HTMLDivElement | null>;
  onNavigate?: (chapter: InteriorChapter) => void;
  onScrubProgress?: (progress: number) => void;
}

export default function ProgressNav({
  activeChapterId,
  progressFillRef,
  progressThumbRef,
  onNavigate,
  onScrubProgress,
}: ProgressNavProps) {
  const railRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const scrubFromClientY = useCallback(
    (clientY: number) => {
      const rail = railRef.current;
      if (!rail || !onScrubProgress) return;
      const rect = rail.getBoundingClientRect();
      if (rect.height <= 0) return;
      const progress = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
      onScrubProgress(progress);
    },
    [onScrubProgress]
  );

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    scrubFromClientY(event.clientY);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    scrubFromClientY(event.clientY);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <aside
      aria-label="Room progress navigation"
      className="pointer-events-none fixed right-2 top-[48%] z-30 flex -translate-y-1/2 items-center gap-2.5 sm:right-5 sm:top-1/2 sm:gap-4"
    >
      {/* Room quick-jump dots & active label (same on both phone & desktop) */}
      <div className="flex flex-col items-end gap-2.5 sm:gap-3">
        {INTERIOR_CHAPTERS.map((chapter) => {
          const isActive = chapter.id === activeChapterId;

          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => onNavigate?.(chapter)}
              aria-label={`Scroll to ${chapter.title}`}
              aria-current={isActive ? "location" : undefined}
              className="pointer-events-auto group flex items-center gap-2 py-0.5 focus:outline-none sm:gap-3 sm:py-1"
            >
              <span
                className={`text-[8px] uppercase tracking-[0.22em] drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] transition-all duration-300 sm:text-[9px] sm:tracking-[0.26em] ${
                  isActive
                    ? "translate-x-0 text-white opacity-100"
                    : "translate-x-1 text-white/60 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                }`}
              >
                {chapter.title}
              </span>

              <span className="flex h-3 w-5 items-center justify-end sm:w-6">
                <span
                  className={`block rounded-full transition-all duration-500 ease-out ${
                    isActive
                      ? "h-px w-5 bg-amber-100 shadow-[0_0_10px_rgba(253,230,138,0.85)] sm:w-6"
                      : "h-1 w-1 bg-white/45 group-hover:w-3.5 group-hover:bg-white/80"
                  }`}
                />
              </span>
            </button>
          );
        })}
      </div>

      {/* Bespoke glowing interactive scroll rail (replaces native browser scrollbar) */}
      <div
        ref={railRef}
        role="slider"
        aria-label="Tour scroll progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        tabIndex={-1}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="pointer-events-auto group relative flex h-40 w-5 cursor-pointer touch-none items-center justify-center sm:h-56"
      >
        {/* Ultra-thin track */}
        <div className="relative h-full w-[2px] overflow-hidden rounded-full bg-white/15 backdrop-blur-sm transition-[width] duration-300 group-hover:w-[3px]">
          {/* Animated glowing champagne -> white fill */}
          <div
            ref={progressFillRef}
            className="h-full w-full origin-top rounded-full bg-gradient-to-b from-amber-200/70 via-amber-100 to-white shadow-[0_0_12px_rgba(253,230,138,0.85)] will-change-transform"
            style={{ transform: "scaleY(0)" }}
          />
        </div>

        {/* Floating indicator bead */}
        <div
          ref={progressThumbRef}
          className="pointer-events-none absolute top-0 left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-100 shadow-[0_0_12px_rgba(253,230,138,0.95),0_0_22px_rgba(255,255,255,0.65)] transition-transform duration-150 will-change-transform group-hover:scale-125"
          style={{ top: "0%" }}
        />
      </div>
    </aside>
  );
}
