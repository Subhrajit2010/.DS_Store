"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis, { type LenisOptions } from "lenis";

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_LENIS_OPTIONS: LenisOptions = {
  // Lower lerp + higher multipliers give a silky gimbal coast after a wheel flick or swipe.
  lerp: 0.045,
  smoothWheel: true,
  wheelMultiplier: 1.35,
  touchMultiplier: 1.85,
  syncTouch: true,
  syncTouchLerp: 0.055,
  infinite: false,
};

/**
 * Initializes Lenis smooth scrolling, syncs it with GSAP's ScrollTrigger ticker,
 * and cleans up all listeners and instances on unmount.
 */
export function useLenis(options?: LenisOptions) {
  const lenisRef = useRef<Lenis | null>(null);
  const optionsRef = useRef<LenisOptions | undefined>(options);

  useEffect(() => {
    const lenis = new Lenis({
      ...DEFAULT_LENIS_OPTIONS,
      ...optionsRef.current,
    });

    lenisRef.current = lenis;

    // Keep ScrollTrigger measurements and progress in sync with Lenis scroll.
    const handleScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on("scroll", handleScroll);

    // Drive Lenis from GSAP's ticker so both share the exact same animation frame.
    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.off("scroll", handleScroll);
      gsap.ticker.remove(onTick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return lenisRef;
}

export default useLenis;
