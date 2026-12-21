"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function AtmosphericEffects() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Only enable custom cursor on precise pointer devices (desktop mice / trackpads).
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    document.documentElement.classList.add("has-custom-cursor");

    const xDot = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3.out" });
    const yDot = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3.out" });
    const xRing = gsap.quickTo(ring, "x", { duration: 0.38, ease: "power3.out" });
    const yRing = gsap.quickTo(ring, "y", { duration: 0.38, ease: "power3.out" });

    let visible = false;
    let hovering = false;

    const setHoverState = (next: boolean) => {
      if (hovering === next) return;
      hovering = next;
      gsap.to(ring, {
        scale: next ? 1.8 : 1,
        borderColor: next
          ? "rgba(255, 255, 255, 0.8)"
          : "rgba(255, 255, 255, 0.42)",
        backgroundColor: next
          ? "rgba(255, 255, 255, 0.08)"
          : "rgba(255, 255, 255, 0)",
        duration: 0.3,
        ease: "power2.out",
      });
      gsap.to(dot, {
        scale: next ? 0.5 : 1,
        duration: 0.25,
        ease: "power2.out",
      });
    };

    const handleMove = (event: PointerEvent) => {
      if (!visible) {
        visible = true;
        gsap.to([dot, ring], { opacity: 1, duration: 0.25, ease: "power2.out" });
      }
      xDot(event.clientX);
      yDot(event.clientY);
      xRing(event.clientX);
      yRing(event.clientY);

      const target = event.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest("a, button, [role='button'], input, textarea, select")
      );
      setHoverState(isInteractive);
    };

    const handleLeave = () => {
      visible = false;
      gsap.to([dot, ring], { opacity: 0, duration: 0.25, ease: "power2.out" });
    };

    const handleDown = () => {
      gsap.to(ring, { scale: hovering ? 1.45 : 0.8, duration: 0.16, ease: "power2.out" });
    };

    const handleUp = () => {
      gsap.to(ring, { scale: hovering ? 1.8 : 1, duration: 0.22, ease: "power2.out" });
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerdown", handleDown, { passive: true });
    window.addEventListener("pointerup", handleUp, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      document.removeEventListener("mouseleave", handleLeave);
      gsap.killTweensOf([dot, ring]);
    };
  }, []);

  return (
    <>
      {/* Soft edge vignette framing the architecture */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[15]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 48%, rgba(0,0,0,0.42) 100%)",
        }}
      />

      {/* Subtle film grain overlay (inline SVG turbulence, zero blend-mode stall) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[16] opacity-[0.028]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          transform: "translateZ(0)",
        }}
      />

      {/* Luxury custom cursor (desktop fine pointer only) */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[60] hidden h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40 opacity-0 md:block"
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[61] hidden h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white opacity-0 md:block"
      />
    </>
  );
}
