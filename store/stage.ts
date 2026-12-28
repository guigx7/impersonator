"use client";

import { create } from "zustand";
import type { CategoryId } from "@/lib/word-bank";

export type Mood = "idle" | "cheer" | "sad" | "sneak" | "spin" | "chat";

export type Actor = {
  /** Identificador do personagem; o boneco continua o mesmo entre telas. */
  id: string;
  x: number;
  z: number;
  y?: number;
  turn?: number;
  scale?: number;
  mood?: Mood;
  disguised?: boolean;
  dimmed?: boolean;
  onPoke?: () => void;
};

export type Framing = {
  width: number;
  height: number;
  /** Altura do ponto para onde a câmera olha. */
  lookY: number;
  /** Inclinação da câmera em radianos. */
  tilt: number;
  /** Voltas lentas em torno do palco. */
  orbit?: boolean;
};

export type SecretCard = {
  key: string;
  theme: string;
  title: string;
  label: string;
  answer: string;
  note: string;
};

export type Scene = {
  tone: Tone;
  actors: Actor[];
  framing: Framing;
  card?: SecretCard | null;
  props?: { selected: CategoryId[]; onToggle: (id: CategoryId) => void } | null;
  spotlight?: boolean;
  podium?: number[] | null;
  /** Mudar a chave dispara uma nova chuva de confete. */
  confetti?: string | null;
};

export type Tone = "mint" | "mango" | "pink" | "sky" | "lilac" | "night" | "alarm";

type Stage = {
  scene: Scene;
  /** `false` quando o aparelho não consegue abrir o WebGL. */
  available: boolean;
  slot: HTMLElement | null;
  setScene: (scene: Scene) => void;
  setSlot: (slot: HTMLElement | null) => void;
  setAvailable: (available: boolean) => void;
};

export const useStage = create<Stage>()((set) => ({
  scene: { tone: "mint", actors: [], framing: { width: 6, height: 3, lookY: 1, tilt: 0.14 } },
  available: true,
  slot: null,
  setScene: (scene) => set({ scene }),
  setSlot: (slot) => set({ slot }),
  setAvailable: (available) => set({ available }),
}));

/** Valores lidos a cada quadro, fora do ciclo de renderização do React. */
export const live = { peek: 0, peekTarget: 0, tiltX: 0, tiltY: 0 };
