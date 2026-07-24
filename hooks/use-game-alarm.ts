"use client";

import { useCallback, useEffect, useRef } from "react";

const ALARM_DURATION_MS = 3000;

export function useGameAlarm() {
  const contextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const stopTimerRef = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (stopTimerRef.current !== null) {
      window.clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }

    try {
      oscillatorRef.current?.stop();
    } catch {
      // The oscillator may already have stopped naturally.
    }
    oscillatorRef.current = null;
  }, []);

  const prime = useCallback(async () => {
    try {
      const context = contextRef.current ?? new window.AudioContext();
      contextRef.current = context;
      if (context.state === "suspended") await context.resume();
    } catch {
      // The visual alert remains available if audio is blocked.
    }
  }, []);

  const play = useCallback(async () => {
    stop();
    await prime();

    const context = contextRef.current;
    if (!context || context.state !== "running") return;

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const startsAt = context.currentTime;

    oscillator.type = "square";
    for (let pulse = 0; pulse < 12; pulse += 1) {
      const pulseStart = startsAt + pulse * 0.25;
      oscillator.frequency.setValueAtTime(pulse % 2 === 0 ? 880 : 660, pulseStart);
      gain.gain.setValueAtTime(0.0001, pulseStart);
      gain.gain.exponentialRampToValueAtTime(0.12, pulseStart + 0.02);
      gain.gain.setValueAtTime(0.12, pulseStart + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.0001, pulseStart + 0.22);
    }

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(startsAt);
    oscillator.stop(startsAt + ALARM_DURATION_MS / 1000);
    oscillatorRef.current = oscillator;
    stopTimerRef.current = window.setTimeout(() => {
      oscillatorRef.current = null;
      stopTimerRef.current = null;
    }, ALARM_DURATION_MS + 100);
  }, [prime, stop]);

  useEffect(() => {
    return () => {
      stop();
      const context = contextRef.current;
      contextRef.current = null;
      if (context) void context.close();
    };
  }, [stop]);

  return { play, prime, stop };
}
