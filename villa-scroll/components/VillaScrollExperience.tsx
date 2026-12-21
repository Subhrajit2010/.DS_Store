"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "@/hooks/useLenis";
import ImageSequenceCanvas, {
  type ImageSequenceCanvasHandle,
} from "./ImageSequenceCanvas";
import HeroChrome from "./HeroChrome";
import InteriorOverlays, {
  HARD_CUT_FRAMES,
  INTERIOR_CHAPTERS,
  type InteriorChapter,
} from "./InteriorOverlays";
import ProgressNav from "./ProgressNav";
import AtmosphericEffects from "./AtmosphericEffects";
import PropertyDetails from "./PropertyDetails";

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 960;
const PRELOAD_COUNT = 150;
const SCROLL_DISTANCE_PX = 8500;
const CUT_BLUR_HALF_WIDTH = 14;

/** Smooth cosine bell (0 -> 1 -> 0) locked to the exact frame distance from each hard cut. */
function getCutBlurStrength(frame: number): number {
  let maxStrength = 0;
  for (let i = 0; i < HARD_CUT_FRAMES.length; i++) {
    const distance = Math.abs(frame - HARD_CUT_FRAMES[i]);
    if (distance < CUT_BLUR_HALF_WIDTH) {
      const normalized = distance / CUT_BLUR_HALF_WIDTH;
      const strength = 0.5 * (1 + Math.cos(Math.PI * normalized));
      if (strength > maxStrength) {
        maxStrength = strength;
      }
    }
  }
  return maxStrength;
}

function findChapterForFrame(frame: number): string | null {
  for (let i = INTERIOR_CHAPTERS.length - 1; i >= 0; i--) {
    const chapter = INTERIOR_CHAPTERS[i];
    if (frame >= chapter.startFrame - 10) {
      return chapter.id;
    }
  }
  return INTERIOR_CHAPTERS[0]?.id ?? null;
}

export default function VillaScrollExperience() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<ImageSequenceCanvasHandle | null>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement | null>(null);
  const overlaysRef = useRef<HTMLDivElement | null>(null);
  const transitionBlurRef = useRef<HTMLDivElement | null>(null);
  const exitFadeRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const progressThumbRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const overlaysTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const autoScrollTweenRef = useRef<gsap.core.Tween | null>(null);
  const introTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const hasPlayedIntroRef = useRef<boolean>(false);
  const isIntroPlayingRef = useRef<boolean>(false);
  const lastFrameRef = useRef<number>(0);
  const lastChapterIdRef = useRef<string | null>(
    INTERIOR_CHAPTERS[0]?.id ?? null
  );
  const lastScrolledRef = useRef<boolean>(false);
  const lastInTourRef = useRef<boolean>(true);

  const [activeChapterId, setActiveChapterId] = useState<string | null>(
    INTERIOR_CHAPTERS[0]?.id ?? null
  );
  const [isScrolled, setIsScrolled] = useState(false);
  const [isCanvasReady, setIsCanvasReady] = useState(false);
  const [showTourRail, setShowTourRail] = useState(true);

  // Replace native scrolling with Lenis synced to GSAP's ticker.
  const lenisRef = useLenis();

  // Shared helper that keeps canvas, overlay timeline, navbar, rail, blur veil, and active dot in sync.
  const applyProgress = useCallback((rawProgress: number) => {
    const progress = Math.min(1, Math.max(0, rawProgress));
    overlaysTimelineRef.current?.progress(progress);

    if (progressFillRef.current) {
      progressFillRef.current.style.transform = `scaleY(${progress})`;
    }
    if (progressThumbRef.current) {
      progressThumbRef.current.style.top = `${progress * 100}%`;
    }

    const exactFrame = progress * (TOTAL_FRAMES - 1) + 1;
    const nextFrame = Math.floor(progress * (TOTAL_FRAMES - 1));

    // Scroll-locked blur mask centered exactly on each hard cut (interactive scroll only,
    // keeping the opening intro forward & reverse sweeps razor-sharp).
    if (transitionBlurRef.current) {
      if (isIntroPlayingRef.current) {
        transitionBlurRef.current.style.opacity = "0";
      } else {
        const blurOpacity = getCutBlurStrength(exactFrame);
        transitionBlurRef.current.style.opacity =
          blurOpacity > 0.004 ? blurOpacity.toFixed(3) : "0";
      }
    }

    // Softly dissolve the final twilight frames into #070707 (interactive scroll only).
    if (exitFadeRef.current) {
      if (isIntroPlayingRef.current) {
        exitFadeRef.current.style.opacity = "0";
      } else {
        const exitOpacity =
          progress <= 0.88 ? 0 : Math.min(1, (progress - 0.88) / 0.12);
        const eased = exitOpacity * exitOpacity * (3 - 2 * exitOpacity);
        exitFadeRef.current.style.opacity =
          eased > 0.004 ? eased.toFixed(3) : "0";
      }
    }

    const nextScrolled = progress > 0.015;
    if (nextScrolled !== lastScrolledRef.current) {
      lastScrolledRef.current = nextScrolled;
      setIsScrolled(nextScrolled);
    }

    const nextChapterId = findChapterForFrame(nextFrame);
    if (nextChapterId !== lastChapterIdRef.current) {
      lastChapterIdRef.current = nextChapterId;
      setActiveChapterId(nextChapterId);
    }

    if (nextFrame !== lastFrameRef.current) {
      lastFrameRef.current = nextFrame;
      canvasRef.current?.renderFrame(nextFrame);
    }
  }, []);

  const handleNavigate = useCallback(
    (chapter: InteriorChapter) => {
      if (isIntroPlayingRef.current) return;

      const trigger = triggerRef.current;
      const midFrame = (chapter.startFrame + chapter.endFrame) * 0.5;
      const targetProgress = Math.min(
        1,
        Math.max(0, midFrame / (TOTAL_FRAMES - 1))
      );

      const startY = trigger ? trigger.start : 0;
      const endY = trigger ? trigger.end : SCROLL_DISTANCE_PX;
      const targetY = Math.round(startY + targetProgress * (endY - startY));
      const currentY = window.scrollY;
      const distance = Math.abs(targetY - currentY);

      if (distance < 4) return;

      // Cancel any in-flight automatic scroll before starting a new one.
      autoScrollTweenRef.current?.kill();

      // Scale duration by scroll distance so adjacent rooms feel snappy
      // and Entrance -> Garden glides quickly through the full sequence.
      const duration = Math.min(
        1.8,
        Math.max(0.65, (distance / SCROLL_DISTANCE_PX) * 1.9)
      );

      const scrollState = { y: currentY };
      autoScrollTweenRef.current = gsap.to(scrollState, {
        y: targetY,
        duration,
        ease: "power2.inOut",
        onUpdate: () => {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(scrollState.y, { immediate: true });
          } else {
            window.scrollTo(0, scrollState.y);
          }
        },
        onComplete: () => {
          autoScrollTweenRef.current = null;
        },
      });
    },
    [lenisRef]
  );

  // Opening cinematic tour: lock scroll, sweep start -> end -> start (frame 1), then unlock scroll.
  const handleCanvasReady = useCallback(() => {
    setIsCanvasReady(true);
    ScrollTrigger.refresh();

    if (hasPlayedIntroRef.current) return;
    hasPlayedIntroRef.current = true;
    isIntroPlayingRef.current = true;

    const prevOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    lenisRef.current?.stop();

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }

    const introState = { progress: 0 };
    const introTl = gsap.timeline({
      onComplete: () => {
        // Guarantee the intro ends strictly on frame 1 (0-based index 0) before unlocking scroll.
        applyProgress(0);
        canvasRef.current?.renderFrame(0);
        lastFrameRef.current = 0;

        if ("scrollRestoration" in window.history) {
          window.history.scrollRestoration = "manual";
        }
        window.scrollTo(0, 0);
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { immediate: true });
        }

        document.body.style.overflow = prevOverflow;
        document.documentElement.style.overflow = prevHtmlOverflow;
        ScrollTrigger.refresh();
        isIntroPlayingRef.current = false;
        introTimelineRef.current = null;
        lenisRef.current?.start();
      },
    });

    // Forward showcase: Entrance -> Garden (brisk yet cinematic pace)
    introTl.to(introState, {
      progress: 1,
      duration: 6.5,
      ease: "sine.inOut",
      onUpdate: () => applyProgress(introState.progress),
    });

    // Immediate, seamless reverse: Garden -> Entrance with zero pause
    introTl.to(introState, {
      progress: 0,
      duration: 4.5,
      ease: "sine.inOut",
      onUpdate: () => applyProgress(introState.progress),
    });

    introTimelineRef.current = introTl;
  }, [applyProgress, lenisRef]);

  const handleScrollToContact = useCallback(() => {
    if (isIntroPlayingRef.current) return;
    const contactEl = document.getElementById("contact");
    if (!contactEl) return;

    autoScrollTweenRef.current?.kill();
    const targetY = Math.round(
      window.scrollY + contactEl.getBoundingClientRect().top - 40
    );
    const currentY = window.scrollY;
    if (Math.abs(targetY - currentY) < 4) return;

    const scrollState = { y: currentY };
    autoScrollTweenRef.current = gsap.to(scrollState, {
      y: targetY,
      duration: 1.5,
      ease: "power2.inOut",
      onUpdate: () => {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(scrollState.y, { immediate: true });
        } else {
          window.scrollTo(0, scrollState.y);
        }
      },
      onComplete: () => {
        autoScrollTweenRef.current = null;
      },
    });
  }, [lenisRef]);

  const handleScrollShift = useCallback(
    (deltaY: number) => {
      const nextY = Math.max(0, window.scrollY + deltaY);
      if (lenisRef.current) {
        lenisRef.current.resize();
        lenisRef.current.scrollTo(nextY, { immediate: true });
      } else {
        window.scrollTo({ top: nextY, behavior: "instant" });
      }
    },
    [lenisRef]
  );

  const handleBackToTop = useCallback(() => {
    if (isIntroPlayingRef.current) return;
    autoScrollTweenRef.current?.kill();

    const currentY = window.scrollY;
    if (currentY < 4) return;

    const scrollState = { y: currentY };
    autoScrollTweenRef.current = gsap.to(scrollState, {
      y: 0,
      duration: 1.6,
      ease: "power2.inOut",
      onUpdate: () => {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(scrollState.y, { immediate: true });
        } else {
          window.scrollTo(0, scrollState.y);
        }
      },
      onComplete: () => {
        autoScrollTweenRef.current = null;
      },
    });
  }, [lenisRef]);

  // Hide the floating tour rail once the user scrolls past the final frame into the property details.
  useEffect(() => {
    const updateRailVisibility = () => {
      const trigger = triggerRef.current;
      const inTour = trigger ? window.scrollY <= trigger.end - 20 : true;
      if (inTour !== lastInTourRef.current) {
        lastInTourRef.current = inTour;
        setShowTourRail(inTour);
      }
    };

    window.addEventListener("scroll", updateRailVisibility, { passive: true });
    updateRailVisibility();
    return () => {
      window.removeEventListener("scroll", updateRailVisibility);
    };
  }, []);

  // Immediately yield control if the user scrolls manually during a nav auto-scroll.
  useEffect(() => {
    const cancelAutoScroll = () => {
      if (isIntroPlayingRef.current) return;
      if (autoScrollTweenRef.current) {
        autoScrollTweenRef.current.kill();
        autoScrollTweenRef.current = null;
      }
    };

    window.addEventListener("wheel", cancelAutoScroll, { passive: true });
    window.addEventListener("touchstart", cancelAutoScroll, { passive: true });

    return () => {
      window.removeEventListener("wheel", cancelAutoScroll);
      window.removeEventListener("touchstart", cancelAutoScroll);
      autoScrollTweenRef.current?.kill();
      autoScrollTweenRef.current = null;
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const blurVeil = transitionBlurRef.current;
    if (!section) return;

    const overlaysTimeline = gsap.timeline({ paused: true });
    overlaysTimeline.to({}, { duration: 1 }, 0);
    overlaysTimelineRef.current = overlaysTimeline;

    if (scrollIndicatorRef.current) {
      overlaysTimeline.fromTo(
        scrollIndicatorRef.current,
        { opacity: 1, y: 0 },
        {
          opacity: 0,
          y: 10,
          duration: 0.03,
          ease: "power2.out",
        },
        0.005
      );
    }

    const overlaysContainer = overlaysRef.current;
    if (overlaysContainer) {
      INTERIOR_CHAPTERS.forEach((chapter) => {
        const card = overlaysContainer.querySelector<HTMLElement>(
          `[data-chapter-card="${chapter.id}"]`
        );
        if (!card) return;

        const startProgress = chapter.startFrame / (TOTAL_FRAMES - 1);
        const endProgress = chapter.endFrame / (TOTAL_FRAMES - 1);
        const span = Math.max(0.02, endProgress - startProgress);
        const fadeDuration = Math.min(0.035, span * 0.25);

        overlaysTimeline.fromTo(
          card,
          { opacity: 0, y: 22, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: fadeDuration,
            ease: "power3.out",
            force3D: true,
          },
          startProgress
        );

        overlaysTimeline.to(
          card,
          {
            opacity: 0,
            y: -16,
            scale: 0.99,
            duration: fadeDuration,
            ease: "power2.in",
            force3D: true,
          },
          endProgress - fadeDuration
        );
      });
    }

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: `+=${SCROLL_DISTANCE_PX}`,
      pin: true,
      pinSpacing: true,
      refreshPriority: 1,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (isIntroPlayingRef.current) return;
        applyProgress(self.progress);
      },
    });
    triggerRef.current = trigger;
    ScrollTrigger.sort();
    ScrollTrigger.refresh();

    return () => {
      introTimelineRef.current?.kill();
      introTimelineRef.current = null;
      if (blurVeil) {
        gsap.killTweensOf(blurVeil);
      }
      if (isIntroPlayingRef.current) {
        isIntroPlayingRef.current = false;
        document.body.style.overflow = "";
        document.documentElement.style.overflow = "";
      }
      overlaysTimeline.kill();
      overlaysTimelineRef.current = null;
      trigger.kill();
      triggerRef.current = null;
    };
  }, [applyProgress]);

  return (
    <div className="relative w-full bg-black">
      <section ref={sectionRef} className="relative h-[100dvh] w-full bg-black">
        <ImageSequenceCanvas
          ref={canvasRef}
          totalFrames={TOTAL_FRAMES}
          preloadCount={PRELOAD_COUNT}
          onReady={handleCanvasReady}
        />
        {/* Scroll-locked focus-pull blur veil centered exactly on each hard cut */}
        <div
          ref={transitionBlurRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5] bg-black/20 opacity-0 backdrop-blur-lg will-change-opacity"
        />
        {/* Smooth dissolve veil near frame 960 bridging seamlessly into the property showcase */}
        <div
          ref={exitFadeRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[6] opacity-0 will-change-opacity"
          style={{
            background:
              "linear-gradient(to bottom, rgba(7,7,7,0) 0%, rgba(7,7,7,0.25) 45%, rgba(7,7,7,0.85) 76%, #070707 95%, #070707 100%)",
          }}
        />
        <InteriorOverlays ref={overlaysRef} />
        {/* Bottom Center: Minimal Animated Scroll / Swipe Indicator */}
        <div
          ref={scrollIndicatorRef}
          className="pointer-events-none absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2.5 text-white/80 sm:bottom-7 sm:gap-3"
        >
          <span className="text-[9px] font-normal uppercase tracking-[0.34em] text-white/75 md:hidden">
            Swipe
          </span>
          <span className="hidden text-[9px] font-normal uppercase tracking-[0.34em] text-white/75 md:inline">
            Scroll
          </span>
          <div className="relative h-8 w-px overflow-hidden bg-white/20 sm:h-10">
            <div className="animate-scroll-line absolute inset-x-0 top-0 h-1/2 bg-white" />
          </div>
        </div>
      </section>

      <HeroChrome
        isScrolled={isScrolled}
        activeChapterId={activeChapterId}
        onNavigate={handleNavigate}
        onEnquire={handleScrollToContact}
      />

      <PropertyDetails
        onSelectRoom={handleNavigate}
        onBackToTop={handleBackToTop}
        onScrollShift={handleScrollShift}
      />

      <div
        className={`transition-opacity duration-500 ${
          isCanvasReady && showTourRail
            ? "opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        <ProgressNav
          activeChapterId={activeChapterId}
          progressFillRef={progressFillRef}
          progressThumbRef={progressThumbRef}
          onNavigate={handleNavigate}
          onScrubProgress={(progress) => {
            if (isIntroPlayingRef.current) return;
            autoScrollTweenRef.current?.kill();
            autoScrollTweenRef.current = null;
            const trigger = triggerRef.current;
            const startY = trigger ? trigger.start : 0;
            const endY = trigger ? trigger.end : SCROLL_DISTANCE_PX;
            const targetY = startY + progress * (endY - startY);
            if (lenisRef.current) {
              lenisRef.current.scrollTo(targetY, { immediate: true });
            } else {
              window.scrollTo(0, targetY);
            }
          }}
        />
      </div>
      <AtmosphericEffects />
    </div>
  );
}
