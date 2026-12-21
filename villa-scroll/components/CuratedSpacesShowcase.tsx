"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { INTERIOR_CHAPTERS, type InteriorChapter } from "./InteriorOverlays";

export interface CuratedSpacesShowcaseProps {
  onSelectRoom?: (chapter: InteriorChapter) => void;
  onScrollShift?: (deltaY: number) => void;
}

const ROOM_MEDIA: Record<
  string,
  { image: string; highlights: string[]; note: string }
> = {
  entrance: {
    image: "/frames/frame_0080.jpg",
    note: "A serene arrival sequence crossing still reflecting water beneath warm stone.",
    highlights: [
      "Cantilevered limestone canopy",
      "Full-height pivot walnut entry door",
    ],
  },
  "living-room": {
    image: "/frames/frame_0200.jpg",
    note: "Double-height glass proportions unite the atrium directly with the pool horizon.",
    highlights: [
      "Floating timber & glass staircase",
      "Blown-glass globe chandelier",
    ],
  },
  kitchen: {
    image: "/frames/frame_0480.jpg",
    note: "Sculptural dark veined stone paired with brushed brass and warm walnut.",
    highlights: ["Monolithic marble island", "Coved walnut slatted ceiling"],
  },
  dining: {
    image: "/frames/frame_0520.jpg",
    note: "Warm brass pendants frame the dining gallery leading straight to the private wing.",
    highlights: ["Solid oak eight-seat table", "Pocket doors to the suite"],
  },
  bedroom: {
    image: "/frames/frame_0640.jpg",
    note: "Soft backlit timber and layered linens open effortlessly into the evening spa.",
    highlights: [
      "Backlit vertical oak headboard",
      "Open flow to en-suite bath",
    ],
  },
  bathroom: {
    image: "/frames/frame_0720.jpg",
    note: "Carved in dark textured stone with soft perimeter light as a quiet ritual.",
    highlights: ["Freestanding soaking tub", "Walk-in glass rain shower"],
  },
  garden: {
    image: "/frames/frame_0880.jpg",
    note: "The infinity pool mirrors the glowing villa facade surrounded by palms and firelight.",
    highlights: [
      "Heated saltwater infinity pool",
      "Sunken courtyard firepit lounge",
    ],
  },
};

export default function CuratedSpacesShowcase({
  onSelectRoom,
  onScrollShift,
}: CuratedSpacesShowcaseProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLElement | null>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const detailRefs = useRef<(HTMLDivElement | null)[]>([]);
  const activeIdxRef = useRef<number>(-1);
  const hasCompletedRef = useRef<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  const transitionToIndex = useCallback((nextIdx: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    if (nextIdx === activeIdxRef.current) return;

    const prevIdx = activeIdxRef.current;
    activeIdxRef.current = nextIdx;
    setActiveIndex(nextIdx);

    const stageRect = stage.getBoundingClientRect();
    const centerX = stageRect.left + stageRect.width * 0.5;
    const centerY = stageRect.top + stageRect.height * 0.5;
    const enlargedScale = stageRect.width < 640 ? 1.06 : 1.48;

    // Close the previous card cleanly back into its resting slot.
    if (prevIdx >= 0) {
      const prevCard = cardRefs.current[prevIdx];
      const prevDetail = detailRefs.current[prevIdx];
      if (prevDetail) {
        gsap.killTweensOf(prevDetail);
        gsap.to(prevDetail, {
          opacity: 0,
          maxHeight: 0,
          marginTop: 0,
          duration: 0.2,
          ease: "power2.in",
        });
      }
      if (prevCard) {
        gsap.killTweensOf(prevCard);
        gsap.to(prevCard, {
          x: 0,
          y: 0,
          scale: 1,
          boxShadow: "0 0px 0px rgba(0, 0, 0, 0)",
          duration: 0.38,
          ease: "power3.inOut",
          force3D: true,
          onComplete: () => {
            if (activeIdxRef.current !== prevIdx) {
              gsap.set(prevCard, { zIndex: 1 });
            }
          },
        });
      }
    }

    // Pop the target card cleanly from its exact slot to dead-center.
    if (nextIdx >= 0) {
      const nextSlot = slotRefs.current[nextIdx];
      const nextCard = cardRefs.current[nextIdx];
      const nextDetail = detailRefs.current[nextIdx];

      if (nextSlot && nextCard) {
        const rect = nextSlot.getBoundingClientRect();
        const dx = centerX - (rect.left + rect.width * 0.5);
        const dy = centerY - (rect.top + rect.height * 0.5);

        gsap.killTweensOf(nextCard);
        gsap.set(nextCard, { zIndex: 40 });
        gsap.to(nextCard, {
          x: dx,
          y: dy,
          scale: enlargedScale,
          opacity: 1,
          boxShadow: "0 36px 96px rgba(0, 0, 0, 0.88)",
          duration: 0.45,
          ease: "power3.out",
          force3D: true,
        });
      }

      if (nextDetail) {
        gsap.killTweensOf(nextDetail);
        gsap.to(nextDetail, {
          opacity: 1,
          maxHeight: 160,
          marginTop: 10,
          duration: 0.32,
          delay: 0.12,
          ease: "power2.out",
        });
      }
    }

    // Dim siblings while a card is enlarged; restore all when resting.
    cardRefs.current.forEach((card, i) => {
      if (!card || i === nextIdx) return;
      gsap.to(card, {
        opacity: nextIdx >= 0 ? 0.2 : 1,
        duration: 0.3,
        ease: "power2.out",
      });
    });
  }, []);

  // Clicking a card or progress dot also syncs scroll position to that card's slice
  // so subsequent scroll up/down steps smoothly to idx - 1 / idx + 1.
  const selectCardIndex = useCallback(
    (idx: number) => {
      transitionToIndex(idx);

      const wrapper = wrapperRef.current;
      if (!wrapper || hasCompletedRef.current) return;

      const total = INTERIOR_CHAPTERS.length;
      const scrollable = Math.max(1, wrapper.offsetHeight - window.innerHeight);
      const targetProgress = 0.04 + ((idx + 0.5) / total) * 0.92;
      const wrapperTop = window.scrollY + wrapper.getBoundingClientRect().top;
      const targetY = wrapperTop + targetProgress * scrollable;
      const deltaY = targetY - window.scrollY;

      if (Math.abs(deltaY) < 4) return;
      if (onScrollShift) {
        onScrollShift(deltaY);
      } else {
        window.scrollTo({ top: targetY, behavior: "instant" });
      }
    },
    [transitionToIndex, onScrollShift]
  );

  // Pure CSS sticky stage driven by real scroll position — works cleanly with
  // mouse wheel, middle-click auto-scroll, touch swipe, trackpad, and keyboard.
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const total = INTERIOR_CHAPTERS.length;

    const handleScroll = () => {
      const rect = wrapper.getBoundingClientRect();
      const viewportH = window.innerHeight;

      // Once user scrolls back above the wrapper, re-arm the sticky showcase for the next downward pass.
      if (hasCompletedRef.current) {
        if (rect.top > viewportH * 0.25) {
          const prevHeight = wrapper.offsetHeight;
          hasCompletedRef.current = false;
          wrapper.style.height = "260vh";
          const added = wrapper.offsetHeight - prevHeight;
          if (added > 0 && rect.top <= 0) {
            if (onScrollShift) {
              onScrollShift(added);
            } else {
              window.scrollBy({ top: added, behavior: "instant" });
            }
          }
        }
        return;
      }

      const scrollable = Math.max(1, wrapper.offsetHeight - viewportH);
      const rawProgress = -rect.top / scrollable;

      // Finished exploring past the bottom: collapse the extra sticky space invisibly
      // and keep Lenis + native scroll in lockstep so Specifications is never skipped.
      if (rawProgress >= 0.99) {
        hasCompletedRef.current = true;
        transitionToIndex(-1);
        const prevHeight = wrapper.offsetHeight;
        wrapper.style.height = "auto";
        const removed = prevHeight - wrapper.offsetHeight;
        if (removed > 0) {
          if (onScrollShift) {
            onScrollShift(-removed);
          } else {
            window.scrollBy({ top: -removed, behavior: "instant" });
          }
        }
        return;
      }

      if (rawProgress <= 0.04) {
        transitionToIndex(-1);
        return;
      }

      // While actively exploring inside the section, BOTH scrolling down AND scrolling up
      // step cleanly forward/backward through all 7 cards.
      const normalized = (rawProgress - 0.04) / 0.92;
      const nextIdx = Math.min(
        total - 1,
        Math.max(0, Math.floor(normalized * total))
      );
      transitionToIndex(nextIdx);
    };

    const handleResize = () => {
      const current = activeIdxRef.current;
      if (current >= 0) {
        activeIdxRef.current = -1;
        transitionToIndex(current);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, [transitionToIndex, onScrollShift]);

  return (
    <div ref={wrapperRef} className="relative h-[260vh] w-full bg-[#070707]">
      <section
        ref={stageRef}
        aria-label="Curated spaces showcase"
        className="sticky top-0 flex min-h-[100dvh] w-full flex-col justify-start overflow-x-clip bg-[#070707] pb-12 pt-[calc(max(1rem,env(safe-area-inset-top))+4.5rem)] sm:h-[100dvh] sm:justify-center sm:overflow-hidden sm:py-16"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-10">
          <div className="mb-4 flex flex-col justify-between gap-1.5 sm:mb-8 sm:flex-row sm:items-end sm:gap-2">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-amber-100/70 sm:text-[10px] sm:tracking-[0.32em]">
                Curated Spaces
              </p>
              <h3 className="mt-1.5 text-xl font-light tracking-tight text-white sm:mt-2 sm:text-4xl">
                Explore every chapter of the villa
              </h3>
            </div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-white/45 sm:text-[10px] sm:tracking-[0.22em]">
              Scroll or tap a space to inspect
            </p>
          </div>

          {/* Fluid Responsive Grid — scales cleanly to every phone, tablet & desktop ratio */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {INTERIOR_CHAPTERS.map((chapter, idx) => {
              const media = ROOM_MEDIA[chapter.id];
              const isActive = idx === activeIndex;

              return (
                <div
                  key={chapter.id}
                  ref={(el) => {
                    slotRefs.current[idx] = el;
                  }}
                  className="relative"
                >
                  <article
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    onClick={() => {
                      if (isActive) {
                        onSelectRoom?.(chapter);
                      } else {
                        selectCardIndex(idx);
                      }
                    }}
                    className="relative cursor-pointer will-change-transform"
                  >
                    <div
                      className={`rounded-xl border bg-[#0e0e0e] transition-all duration-300 ease-out sm:rounded-2xl ${
                        isActive
                          ? "rounded-b-none border-amber-100/45 border-b-transparent"
                          : "overflow-hidden border-white/10 hover:-translate-y-1.5 hover:scale-[1.03] hover:border-amber-100/40 hover:shadow-[0_18px_45px_rgba(253,230,138,0.12)]"
                      }`}
                    >
                      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-t-xl bg-black sm:aspect-[16/10] sm:rounded-t-2xl">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={media?.image ?? "/frames/frame_0080.jpg"}
                          alt={chapter.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                        <span className="absolute left-2 top-2 rounded-full border border-white/20 bg-black/45 px-2 py-0.5 font-mono text-[8px] tracking-[0.2em] text-amber-100 backdrop-blur-md sm:left-3 sm:top-3 sm:px-2.5 sm:text-[9px] sm:tracking-[0.22em]">
                          {chapter.index}
                        </span>
                      </div>

                      <div className="px-2.5 py-2 sm:p-4">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="truncate text-[13px] font-light tracking-tight text-white sm:text-base">
                            {chapter.title}
                          </h4>
                          {isActive && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectRoom?.(chapter);
                              }}
                              className="shrink-0 text-[8px] uppercase tracking-[0.2em] text-amber-100/85 transition-colors hover:text-amber-100"
                            >
                              Tour →
                            </button>
                          )}
                        </div>
                        <p
                          className={`mt-0.5 text-[7.5px] uppercase leading-tight tracking-[0.14em] text-white/50 sm:mt-1 sm:text-[9px] sm:tracking-[0.16em] ${
                            isActive ? "text-white/65" : "line-clamp-1"
                          }`}
                        >
                          {chapter.subtitle}
                        </p>
                      </div>

                      {/* Attached details drawer revealed cleanly ONLY while enlarged in the center */}
                      <div
                        ref={(el) => {
                          detailRefs.current[idx] = el;
                        }}
                        className={`absolute inset-x-0 top-full -mt-px overflow-hidden rounded-b-2xl bg-[#0e0e0e] px-3.5 sm:px-4 ${
                          isActive
                            ? "border border-t-0 border-amber-100/45"
                            : "pointer-events-none border-0"
                        }`}
                        style={{ opacity: 0, maxHeight: 0, marginTop: 0 }}
                      >
                        <div className="border-t border-white/10 pb-3.5 pt-2.5 sm:pb-4">
                          <p className="text-[10px] leading-relaxed text-white/75">
                            {media?.note ?? chapter.detail}
                          </p>
                          <ul className="mt-2 space-y-1 border-t border-white/10 pt-2">
                            {media?.highlights.map((item) => (
                              <li
                                key={item}
                                className="flex items-center gap-1.5 text-[9px] text-white/65"
                              >
                                <span className="h-1 w-1 shrink-0 rounded-full bg-amber-100/75" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>

        {/* Subtle bottom progress indicator dots */}
        <div
          className={`pointer-events-none absolute bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 transition-opacity duration-300 ${
            activeIndex >= 0 ? "opacity-100" : "opacity-0"
          }`}
        >
          {INTERIOR_CHAPTERS.map((chapter, idx) => (
            <button
              key={chapter.id}
              type="button"
              aria-label={`Inspect ${chapter.title}`}
              onClick={() => selectCardIndex(idx)}
              className={`pointer-events-auto block h-1 rounded-full transition-all duration-300 ${
                idx === activeIndex
                  ? "w-7 bg-amber-100 shadow-[0_0_10px_rgba(253,230,138,0.85)]"
                  : "w-1.5 bg-white/25 hover:bg-white/55"
              }`}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
