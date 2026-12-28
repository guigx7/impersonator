"use client";

import { create } from "zustand";
import { normalizeCharacterIds, randomCharacterId } from "@/lib/characters";
import { createGame, MAX_PLAYERS, normalizeSettings, restoreSession, validCategoryIds, type Session, type Settings } from "@/lib/game";
import { categories, type CategoryId } from "@/lib/word-bank";

const KEYS = {
  players: "impersonator:players:v1",
  avatars: "impersonator:player-avatars:v1",
  categories: "impersonator:categories:v1",
  settings: "impersonator:settings:v1",
  session: "impersonator:game:v1",
  prefs: "impersonator:prefs:v1",
} as const;

export type Player = { id: string; name: string; avatar: string };
export type Prefs = { sound: boolean; haptics: boolean; calm: boolean };

type Table = {
  hydrated: boolean;
  players: Player[];
  categoryIds: CategoryId[];
  settings: Partial<Settings>;
  prefs: Prefs;
  session: Session | null;
  hydrate: () => void;
  setPlayers: (players: Player[]) => void;
  addPlayer: (name: string) => void;
  swapAvatar: (id: string) => void;
  setCategories: (ids: CategoryId[]) => void;
  setSettings: (settings: Partial<Settings>) => void;
  setPrefs: (prefs: Partial<Prefs>) => void;
  setSession: (update: (session: Session) => Session) => void;
  startGame: () => boolean;
  leaveGame: () => void;
  eraseEverything: () => void;
};

const defaults = {
  players: [] as Player[],
  categoryIds: categories.map((category) => category.id),
  settings: {} as Partial<Settings>,
  prefs: { sound: true, haptics: true, calm: false } as Prefs,
  session: null as Session | null,
};

function read(key: string): unknown {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sem armazenamento (modo privado, cota cheia) o jogo segue só na memória.
  }
}

let nextPlayerId = 0;
const newPlayer = (name: string, avatar: string): Player => ({ id: `p${nextPlayerId++}`, name, avatar });

export const useTable = create<Table>()((set, get) => ({
  ...defaults,
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return;
    const savedNames = read(KEYS.players);
    const names = Array.isArray(savedNames)
      ? savedNames.filter((name): name is string => typeof name === "string").slice(0, MAX_PLAYERS)
      : [];
    const avatars = normalizeCharacterIds(names.length, read(KEYS.avatars));
    const savedCategories = read(KEYS.categories);
    const prefs = read(KEYS.prefs);
    const settings = read(KEYS.settings);
    set({
      hydrated: true,
      players: names.map((name, index) => newPlayer(name, avatars[index])),
      categoryIds: Array.isArray(savedCategories) ? validCategoryIds(savedCategories) : defaults.categoryIds,
      settings: settings && typeof settings === "object" ? settings : {},
      prefs: { ...defaults.prefs, ...(prefs && typeof prefs === "object" ? prefs : {}) },
      session: restoreSession(read(KEYS.session), Date.now()),
    });
  },

  setPlayers: (players) => {
    write(KEYS.players, players.map((player) => player.name));
    write(KEYS.avatars, players.map((player) => player.avatar));
    set({ players });
  },
  addPlayer: (name) => {
    const { players, setPlayers } = get();
    if (players.length >= MAX_PLAYERS) return;
    setPlayers([...players, newPlayer(name, randomCharacterId(players.map((player) => player.avatar)))]);
  },
  swapAvatar: (id) => {
    const { players, setPlayers } = get();
    const taken = players.map((player) => player.avatar);
    // Com os 20 personagens em jogo não sobra nenhum livre: mantém o atual.
    if (taken.length >= MAX_PLAYERS) return;
    setPlayers(players.map((player) => player.id === id ? { ...player, avatar: randomCharacterId(taken) } : player));
  },
  setCategories: (categoryIds) => {
    write(KEYS.categories, categoryIds);
    set({ categoryIds });
  },
  setSettings: (settings) => {
    const next = { ...get().settings, ...settings };
    write(KEYS.settings, next);
    set({ settings: next });
  },
  setPrefs: (prefs) => {
    const next = { ...get().prefs, ...prefs };
    write(KEYS.prefs, next);
    set({ prefs: next });
  },
  setSession: (update) => {
    const current = get().session;
    if (!current) return;
    const session = update(current);
    if (session === current) return;
    write(KEYS.session, session);
    set({ session });
  },
  startGame: () => {
    const { players, categoryIds, settings } = get();
    const session = createGame({
      players: players.map((player) => player.name),
      avatars: players.map((player) => player.avatar),
      categoryIds,
      settings: normalizeSettings(settings, players.length),
    });
    if (!session) return false;
    write(KEYS.session, session);
    set({ session });
    return true;
  },
  leaveGame: () => {
    write(KEYS.session, null);
    set({ session: null });
  },
  eraseEverything: () => {
    for (const key of Object.values(KEYS)) write(key, null);
    set({ ...defaults });
  },
}));
