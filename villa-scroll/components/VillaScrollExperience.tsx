"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ImageSequenceCanvas, {
  type ImageSequenceCanvasHandle,
} from "./ImageSequenceCanvas";

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 960;
const PRELOAD_COUNT = 150;
const SCROLL_DISTANCE_PX = 6000;

export default function VillaScrollExperience() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<ImageSequenceCanvasHandle | null>(null);
  const lastFrameRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: `+=${SCROLL_DISTANCE_PX}`,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const progress = Math.min(1, Math.max(0, self.progress));
        const nextFrame = Math.floor(progress * (TOTAL_FRAMES - 1));

        // Only redraw when ScrollTrigger progress maps to a different frame.
        if (nextFrame === lastFrameRef.current) return;
        lastFrameRef.current = nextFrame;

        if (rafIdRef.current !== null) {
          cancelAnimationFrame(rafIdRef.current);
        }

        // One-shot rAF purely to paint the updated frame after scroll changes.
        rafIdRef.current = requestAnimationFrame(() => {
          rafIdRef.current = null;
          canvasRef.current?.renderFrame(lastFrameRef.current);
        });
      },
    });

    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      trigger.kill();
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative h-screen w-full bg-black">
      <ImageSequenceCanvas
        ref={canvasRef}
        totalFrames={TOTAL_FRAMES}
        preloadCount={PRELOAD_COUNT}
        onReady={() => ScrollTrigger.refresh()}
      />
    </section>
  );
}
