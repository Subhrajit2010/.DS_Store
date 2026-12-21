"use client";

import { forwardRef, useEffect, useRef } from "react";
import gsap from "gsap";

export interface InteriorChapter {
  id: string;
  index: string;
  title: string;
  navLabel: string;
  subtitle: string;
  detail: string;
  startFrame: number;
  endFrame: number;
  positionClass: string;
}

const MOBILE_CARD_POS =
  "inset-x-4 mx-auto bottom-[max(1.25rem,env(safe-area-inset-bottom))] sm:inset-x-auto sm:mx-0";

export const HARD_CUT_FRAMES = [241, 481, 565, 721] as const;

export const INTERIOR_CHAPTERS: InteriorChapter[] = [
  {
    id: "entrance",
    index: "01",
    title: "Entrance",
    navLabel: "Entrance",
    subtitle: "Stone threshold & reflecting pool",
    detail: "Cantilevered limestone arrival framed by olive trees.",
    startFrame: 12,
    endFrame: 122,
    positionClass: `${MOBILE_CARD_POS} sm:bottom-12 sm:left-10`,
  },
  {
    id: "living-room",
    index: "02",
    title: "Living Room",
    navLabel: "Living",
    subtitle: "Double-height atrium",
    detail: "Floating timber stairs, marble floors, and globe chandelier.",
    startFrame: 138,
    endFrame: 230,
    positionClass: `${MOBILE_CARD_POS} sm:bottom-12 sm:right-20`,
  },
  {
    id: "kitchen",
    index: "03",
    title: "Kitchen",
    navLabel: "Kitchen",
    subtitle: "Monolithic marble island",
    detail: "Dark veined stone, brass fixtures, and warm walnut ceiling.",
    startFrame: 400,
    endFrame: 472,
    positionClass: `${MOBILE_CARD_POS} sm:bottom-12 sm:left-10`,
  },
  {
    id: "dining",
    index: "04",
    title: "Dining",
    navLabel: "Dining",
    subtitle: "Warm oak gallery",
    detail: "Sculpted brass pendants framing the long dining table.",
    startFrame: 492,
    endFrame: 556,
    positionClass: `${MOBILE_CARD_POS} sm:bottom-12 sm:right-20`,
  },
  {
    id: "bedroom",
    index: "05",
    title: "Bedroom",
    navLabel: "Bedroom",
    subtitle: "Warm timber-slat suite",
    detail: "Backlit oak paneling flowing straight into the private spa.",
    startFrame: 576,
    endFrame: 660,
    positionClass: `${MOBILE_CARD_POS} sm:bottom-12 sm:left-10`,
  },
  {
    id: "bathroom",
    index: "06",
    title: "Bathroom",
    navLabel: "Bathroom",
    subtitle: "Dark marble spa retreat",
    detail: "Freestanding soaking tub with brushed brass fittings.",
    startFrame: 676,
    endFrame: 714,
    positionClass: `${MOBILE_CARD_POS} sm:bottom-12 sm:right-20`,
  },
  {
    id: "garden",
    index: "07",
    title: "Garden",
    navLabel: "Garden",
    subtitle: "Infinity pool & terrace",
    detail: "Palm-lined sunset courtyard with sunken firepit lounge.",
    startFrame: 734,
    endFrame: 948,
    positionClass: `${MOBILE_CARD_POS} sm:bottom-12 sm:left-10`,
  },
];

export const InteriorOverlays = forwardRef<HTMLDivElement>(
  function InteriorOverlays(_, ref) {
    const parallaxRef = useRef<HTMLDivElement | null>(null);

    // Subtle mouse parallax applied to the glassmorphism layer (desktop only).
    useEffect(() => {
      if (!window.matchMedia("(pointer: fine)").matches) return;
      const layer = parallaxRef.current;
      if (!layer) return;

      const xTo = gsap.quickTo(layer, "x", { duration: 0.9, ease: "power3.out" });
      const yTo = gsap.quickTo(layer, "y", { duration: 0.9, ease: "power3.out" });

      const handleMove = (event: PointerEvent) => {
        const nx = event.clientX / window.innerWidth - 0.5;
        const ny = event.clientY / window.innerHeight - 0.5;
        xTo(nx * -14);
        yTo(ny * -10);
      };

      window.addEventListener("pointermove", handleMove, { passive: true });
      return () => {
        window.removeEventListener("pointermove", handleMove);
        gsap.killTweensOf(layer);
      };
    }, []);

    return (
      <div
        ref={ref}
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
        aria-label="Interior tour highlights"
      >
        <div
          ref={parallaxRef}
          className="relative h-full w-full will-change-transform"
        >
          {INTERIOR_CHAPTERS.map((chapter) => (
            <article
              key={chapter.id}
              data-chapter-card={chapter.id}
              className={`absolute max-w-[22rem] rounded-2xl border border-white/15 bg-black/35 px-5 py-4 text-white shadow-[0_8px_32px_rgba(0,0,0,0.32)] backdrop-blur-md will-change-[transform,opacity] sm:max-w-xs sm:bg-black/30 sm:px-6 sm:py-5 ${chapter.positionClass}`}
              style={{
                opacity: 0,
                transform: "translate3d(0, 22px, 0) scale(0.985)",
              }}
            >
              <div className="mb-1.5 flex items-center gap-2.5 sm:mb-2.5 sm:gap-3">
                <span className="font-mono text-[10px] tracking-[0.22em] text-amber-100/75 sm:tracking-[0.25em]">
                  {chapter.index}
                </span>
                <span className="h-px w-5 bg-white/25 sm:w-6" />
                <span className="truncate text-[9px] uppercase tracking-[0.2em] text-white/65 sm:text-[10px] sm:tracking-[0.24em]">
                  {chapter.subtitle}
                </span>
              </div>
              <h2 className="text-lg font-light tracking-tight text-white sm:text-2xl">
                {chapter.title}
              </h2>
              <p className="mt-1 text-[11px] leading-relaxed text-white/75 sm:mt-1.5 sm:text-xs sm:text-white/70">
                {chapter.detail}
              </p>
            </article>
          ))}
        </div>
      </div>
    );
  }
);

export default InteriorOverlays;
