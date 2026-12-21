"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Luxury ambient sound toggle powered by the Web Audio API.
 * Synthesizes a serene, slow-breathing architectural chord pad (Fmaj7 -> Cmaj7 -> Am7 -> G6)
 * with zero external audio downloads, instant start, and smooth fade-in / fade-out.
 */
const CHORD_SEQUENCE: number[][] = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [130.81, 196.0, 246.94, 329.63], // Cmaj7
  [110.0, 164.81, 220.0, 261.63], // Am7
  [146.83, 196.0, 246.94, 329.63], // G6
];

const CHORD_DURATION_SEC = 8.5;
const TARGET_VOLUME = 0.12;

export default function AmbientSoundToggle() {
  const [isPlaying, setIsPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const intervalRef = useRef<number | null>(null);
  const chordIdxRef = useRef<number>(0);

  const playChord = useCallback((ctx: AudioContext, destination: AudioNode) => {
    const freqs = CHORD_SEQUENCE[chordIdxRef.current % CHORD_SEQUENCE.length];
    chordIdxRef.current += 1;

    const now = ctx.currentTime;
    const fadeIn = 2.6;
    const sustain = CHORD_DURATION_SEC;
    const fadeOut = 3.2;

    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(0.0001, now);
    chordGain.gain.linearRampToValueAtTime(0.28 / freqs.length, now + fadeIn);
    chordGain.gain.setValueAtTime(0.28 / freqs.length, now + sustain);
    chordGain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + sustain + fadeOut
    );
    chordGain.connect(destination);

    freqs.forEach((freq, idx) => {
      // Layer two gently detuned sine/triangle voices for a warm analog-pad shimmer.
      const oscA = ctx.createOscillator();
      oscA.type = idx === 0 ? "sine" : "triangle";
      oscA.frequency.setValueAtTime(freq, now);
      oscA.detune.setValueAtTime(-4, now);
      oscA.connect(chordGain);

      const oscB = ctx.createOscillator();
      oscB.type = "sine";
      oscB.frequency.setValueAtTime(freq * (idx === 0 ? 1 : 2), now);
      oscB.detune.setValueAtTime(5, now);

      const shimmerGain = ctx.createGain();
      shimmerGain.gain.setValueAtTime(idx === 0 ? 0.45 : 0.14, now);
      oscB.connect(shimmerGain);
      shimmerGain.connect(chordGain);

      oscA.start(now);
      oscB.start(now);
      oscA.stop(now + sustain + fadeOut + 0.1);
      oscB.stop(now + sustain + fadeOut + 0.1);
    });
  }, []);

  const stopEngine = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
      window.setTimeout(() => {
        if (ctxRef.current === ctx) {
          void ctx.suspend();
        }
      }, 750);
    }
    setIsPlaying(false);
  }, []);

  const startEngine = useCallback(async () => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    let ctx = ctxRef.current;
    let master = masterGainRef.current;

    if (!ctx) {
      ctx = new AudioCtx();
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(920, ctx.currentTime);
      filter.Q.setValueAtTime(0.7, ctx.currentTime);

      master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);

      filter.connect(master);
      master.connect(ctx.destination);

      ctxRef.current = ctx;
      masterGainRef.current = master;

      playChord(ctx, filter);
      const localFilter = filter;
      intervalRef.current = window.setInterval(() => {
        if (ctxRef.current && ctxRef.current.state === "running") {
          playChord(ctxRef.current, localFilter);
        }
      }, CHORD_DURATION_SEC * 1000);
    } else {
      await ctx.resume();
      if (intervalRef.current === null) {
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(920, ctx.currentTime);
        filter.Q.setValueAtTime(0.7, ctx.currentTime);
        if (master) filter.connect(master);
        playChord(ctx, filter);
        intervalRef.current = window.setInterval(() => {
          if (ctxRef.current && ctxRef.current.state === "running") {
            playChord(ctxRef.current, filter);
          }
        }, CHORD_DURATION_SEC * 1000);
      }
    }

    if (master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.linearRampToValueAtTime(TARGET_VOLUME, now + 1.4);
    }

    setIsPlaying(true);
  }, [playChord]);

  const handleToggle = useCallback(() => {
    if (isPlaying) {
      stopEngine();
    } else {
      void startEngine();
    }
  }, [isPlaying, startEngine, stopEngine]);

  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
      }
      if (ctxRef.current) {
        void ctxRef.current.close();
        ctxRef.current = null;
      }
    };
  }, []);

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? "Mute ambient sound" : "Play ambient sound"}
      title={isPlaying ? "Mute ambient sound" : "Play ambient sound"}
      className={`group flex h-[30px] items-center gap-1.5 rounded-full border px-2.5 backdrop-blur-md transition-all duration-300 ${
        isPlaying
          ? "border-amber-100/45 bg-amber-100/12 text-amber-100 shadow-[0_0_16px_rgba(253,230,138,0.18)]"
          : "border-white/20 bg-black/25 text-white/70 hover:border-white/35 hover:text-white"
      }`}
    >
      {/* Minimal 3-bar equalizer */}
      <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
        <span
          className={`w-[2px] rounded-full bg-current transition-all duration-300 ${
            isPlaying ? "h-2.5 animate-pulse" : "h-1"
          }`}
        />
        <span
          className={`w-[2px] rounded-full bg-current transition-all duration-300 ${
            isPlaying
              ? "h-3 animate-pulse [animation-delay:180ms]"
              : "h-1.5"
          }`}
        />
        <span
          className={`w-[2px] rounded-full bg-current transition-all duration-300 ${
            isPlaying
              ? "h-2 animate-pulse [animation-delay:340ms]"
              : "h-1"
          }`}
        />
      </span>
      <span className="hidden text-[9px] uppercase tracking-[0.2em] sm:inline">
        {isPlaying ? "Sound On" : "Sound"}
      </span>
    </button>
  );
}
