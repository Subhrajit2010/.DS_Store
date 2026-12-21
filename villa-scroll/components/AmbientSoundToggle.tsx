"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Light architectural ambient music synthesized via the Web Audio API:
 *  - Lush warm slow-breathing chord pad (Fmaj7 -> Cmaj7 -> Am7 -> G6)
 *  - Delicate felt-piano / glass-harp melody notes drifting across a soft stereo echo tail
 * Zero external downloads, zero copyright issues, instant start on desktop & phone.
 */
const CHORD_SEQUENCE: { pad: number[]; melody: number[] }[] = [
  {
    pad: [174.61, 220.0, 261.63, 329.63], // Fmaj7
    melody: [523.25, 659.25, 587.33, 440.0], // C5 E5 D5 A4
  },
  {
    pad: [130.81, 196.0, 246.94, 329.63], // Cmaj7
    melody: [493.88, 523.25, 392.0, 440.0], // B4 C5 G4 A4
  },
  {
    pad: [110.0, 164.81, 220.0, 261.63], // Am7
    melody: [392.0, 440.0, 523.25, 493.88], // G4 A4 C5 B4
  },
  {
    pad: [146.83, 196.0, 246.94, 329.63], // G6
    melody: [440.0, 392.0, 329.63, 392.0], // A4 G4 E4 G4
  },
];

const CHORD_DURATION_SEC = 8.0;
const TARGET_VOLUME = 0.68;

export default function AmbientSoundToggle() {
  const [isPlaying, setIsPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const busRef = useRef<AudioNode | null>(null);
  const melodyBusRef = useRef<AudioNode | null>(null);
  const intervalRef = useRef<number | null>(null);
  const chordIdxRef = useRef<number>(0);
  const userMutedRef = useRef<boolean>(false);

  const playMelodyNote = useCallback(
    (ctx: AudioContext, destination: AudioNode, freq: number, delaySec: number) => {
      const start = ctx.currentTime + delaySec;

      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      const overtone = ctx.createOscillator();
      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(freq * 2, start);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.08, start);
      overtone.connect(overtoneGain);

      const noteGain = ctx.createGain();
      noteGain.gain.setValueAtTime(0.0001, start);
      noteGain.gain.linearRampToValueAtTime(0.38, start + 0.06);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, start + 3.4);

      osc.connect(noteGain);
      overtoneGain.connect(noteGain);
      noteGain.connect(destination);

      osc.start(start);
      overtone.start(start);
      osc.stop(start + 3.3);
      overtone.stop(start + 3.3);
    },
    []
  );

  const playChord = useCallback(
    (ctx: AudioContext, padDest: AudioNode, melodyDest: AudioNode) => {
      const entry = CHORD_SEQUENCE[chordIdxRef.current % CHORD_SEQUENCE.length];
      chordIdxRef.current += 1;

      const now = ctx.currentTime;
      const fadeIn = 0.85;
      const sustain = CHORD_DURATION_SEC;
      const fadeOut = 3.0;

      // Warm analog pad chord
      const chordGain = ctx.createGain();
      chordGain.gain.setValueAtTime(0.0001, now);
      chordGain.gain.linearRampToValueAtTime(
        0.42 / entry.pad.length,
        now + fadeIn
      );
      chordGain.gain.setValueAtTime(0.42 / entry.pad.length, now + sustain);
      chordGain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + sustain + fadeOut
      );
      chordGain.connect(padDest);

      entry.pad.forEach((freq, idx) => {
        const oscA = ctx.createOscillator();
        oscA.type = idx === 0 ? "sine" : "triangle";
        oscA.frequency.setValueAtTime(freq, now);
        oscA.detune.setValueAtTime(-3.5, now);
        oscA.connect(chordGain);

        const oscB = ctx.createOscillator();
        oscB.type = "sine";
        oscB.frequency.setValueAtTime(freq * (idx === 0 ? 1 : 2), now);
        oscB.detune.setValueAtTime(4.5, now);

        const shimmerGain = ctx.createGain();
        shimmerGain.gain.setValueAtTime(idx === 0 ? 0.42 : 0.12, now);
        oscB.connect(shimmerGain);
        shimmerGain.connect(chordGain);

        oscA.start(now);
        oscB.start(now);
        oscA.stop(now + sustain + fadeOut + 0.1);
        oscB.stop(now + sustain + fadeOut + 0.1);
      });

      // Soft felt-piano / glass-harp notes spaced gently across the bar
      entry.melody.forEach((freq, i) => {
        playMelodyNote(ctx, melodyDest, freq, 0.1 + i * 1.8);
      });
    },
    [playMelodyNote]
  );

  const initAudioGraph = useCallback(
    (ctx: AudioContext) => {
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.connect(ctx.destination);

      // Soft warm lowpass for the chord pad
      const padFilter = ctx.createBiquadFilter();
      padFilter.type = "lowpass";
      padFilter.frequency.setValueAtTime(860, ctx.currentTime);
      padFilter.Q.setValueAtTime(0.65, ctx.currentTime);
      padFilter.connect(master);

      // Airy stereo echo / feedback delay tail for the melody notes
      const melodyFilter = ctx.createBiquadFilter();
      melodyFilter.type = "lowpass";
      melodyFilter.frequency.setValueAtTime(1650, ctx.currentTime);

      const delay = ctx.createDelay(1.2);
      delay.delayTime.setValueAtTime(0.55, ctx.currentTime);

      const feedback = ctx.createGain();
      feedback.gain.setValueAtTime(0.42, ctx.currentTime);

      const wetGain = ctx.createGain();
      wetGain.gain.setValueAtTime(0.48, ctx.currentTime);

      melodyFilter.connect(master);
      melodyFilter.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(wetGain);
      wetGain.connect(master);

      masterGainRef.current = master;
      busRef.current = padFilter;
      melodyBusRef.current = melodyFilter;
    },
    []
  );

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
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      window.setTimeout(() => {
        if (ctxRef.current === ctx) {
          void ctx.suspend();
        }
      }, 700);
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
    if (!ctx) {
      ctx = new AudioCtx();
      ctxRef.current = ctx;
      initAudioGraph(ctx);
    } else if (ctx.state === "suspended") {
      await ctx.resume();
    }

    const padBus = busRef.current;
    const melodyBus = melodyBusRef.current;
    const master = masterGainRef.current;
    if (!padBus || !melodyBus || !master) return;

    if (intervalRef.current === null) {
      playChord(ctx, padBus, melodyBus);
      intervalRef.current = window.setInterval(() => {
        if (ctxRef.current && ctxRef.current.state === "running") {
          playChord(ctxRef.current, padBus, melodyBus);
        }
      }, CHORD_DURATION_SEC * 1000);
    }

    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
    master.gain.linearRampToValueAtTime(TARGET_VOLUME, now + 0.55);
    setIsPlaying(true);
  }, [initAudioGraph, playChord]);

  const handleToggle = useCallback(() => {
    if (isPlaying) {
      userMutedRef.current = true;
      stopEngine();
    } else {
      userMutedRef.current = false;
      void startEngine();
    }
  }, [isPlaying, startEngine, stopEngine]);

  // Gently start ambient music on the visitor's first tap/click anywhere (unless muted).
  useEffect(() => {
    const unlockOnFirstInteraction = (event: PointerEvent) => {
      if (userMutedRef.current || ctxRef.current) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-sound-toggle]")) return;
      void startEngine();
    };

    window.addEventListener("pointerdown", unlockOnFirstInteraction, {
      once: true,
      passive: true,
    });

    return () => {
      window.removeEventListener("pointerdown", unlockOnFirstInteraction);
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
      }
      if (ctxRef.current) {
        void ctxRef.current.close();
        ctxRef.current = null;
      }
    };
  }, [startEngine]);

  return (
    <button
      type="button"
      data-sound-toggle
      onClick={handleToggle}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? "Mute ambient music" : "Play ambient music"}
      title={isPlaying ? "Mute ambient music" : "Play ambient music"}
      className={`group flex h-[30px] items-center gap-1.5 rounded-full border px-2.5 backdrop-blur-md transition-all duration-300 ${
        isPlaying
          ? "border-amber-100/45 bg-amber-100/12 text-amber-100 shadow-[0_0_16px_rgba(253,230,138,0.18)]"
          : "border-white/20 bg-black/25 text-white/70 hover:border-white/35 hover:text-white"
      }`}
    >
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
