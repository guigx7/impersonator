"use client";

import { useTable } from "@/store/table";

let context: AudioContext | null = null;
let alarm: { stop: () => void } | null = null;

function audio() {
  if (typeof window === "undefined" || !useTable.getState().prefs.sound) return null;
  try {
    context ??= new window.AudioContext();
    if (context.state === "suspended") void context.resume();
    return context;
  } catch {
    return null;
  }
}

/** Precisa rodar dentro de um toque para o navegador liberar o áudio. */
export function unlockAudio() {
  audio();
}

type Note = { at?: number; from: number; to?: number; length?: number; type?: OscillatorType; volume?: number };

function play(notes: Note[]) {
  const ctx = audio();
  if (!ctx) return null;
  const out = ctx.createGain();
  out.connect(ctx.destination);
  for (const { at = 0, from, to = from, length = 0.12, type = "sine", volume = 0.16 } of notes) {
    const start = ctx.currentTime + at;
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    tone.type = type;
    tone.frequency.setValueAtTime(from, start);
    tone.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    tone.connect(gain).connect(out);
    tone.start(start);
    tone.stop(start + length + 0.02);
  }
  return out;
}

function noise(at: number, length: number, volume: number, frequency: number) {
  const ctx = audio();
  if (!ctx) return;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index += 1) data[index] = (Math.random() * 2 - 1) * (1 - index / data.length);
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.value = frequency;
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(ctx.currentTime + at);
}

function buzz(pattern: number | number[]) {
  if (typeof navigator === "undefined" || !useTable.getState().prefs.haptics) return;
  navigator.vibrate?.(pattern);
}

export const sfx = {
  tap() { play([{ from: 420, to: 620, length: 0.07, volume: 0.09 }]); buzz(8); },
  pop() { play([{ from: 260, to: 780, length: 0.11, volume: 0.16 }]); buzz(12); },
  drop() { play([{ from: 520, to: 170, length: 0.15, volume: 0.13 }]); buzz(8); },
  flip() { noise(0, 0.16, 0.25, 1900); buzz(14); },
  tick() { play([{ from: 1100, length: 0.05, type: "triangle", volume: 0.12 }]); buzz(10); },
  /** Rufar de tambores do suspense. */
  drumroll(seconds: number) {
    const hits = Math.floor(seconds * 18);
    for (let hit = 0; hit < hits; hit += 1) noise((hit / hits) * seconds, 0.07, 0.1 + (hit / hits) * 0.4, 210 + (hit % 2) * 60);
    buzz(Array.from({ length: 16 }, () => 40));
  },
  caught() {
    play([523, 659, 784, 1047].map((from, index) => ({ at: index * 0.1, from, length: index === 3 ? 0.5 : 0.16, type: "triangle", volume: 0.2 })));
    buzz([40, 40, 40, 40, 160]);
  },
  escaped() {
    play([392, 370, 349, 262].map((from, index) => ({ at: index * 0.2, from, to: index === 3 ? 180 : from, length: index === 3 ? 0.7 : 0.2, type: "sawtooth", volume: 0.09 })));
    buzz([200, 80, 200]);
  },
  alarm() {
    sfx.stopAlarm();
    const out = play(Array.from({ length: 12 }, (_, pulse) => ({
      at: pulse * 0.25, from: pulse % 2 === 0 ? 880 : 660, length: 0.2, type: "square" as const, volume: 0.12,
    })));
    buzz([300, 120, 300, 120, 300]);
    if (out) alarm = { stop: () => out.disconnect() };
  },
  stopAlarm() {
    alarm?.stop();
    alarm = null;
  },
};
