import { secureRandomInt } from "@/lib/random";

export type CharacterAccessory = "cap" | "glasses" | "crown" | "leaf" | "horns" | "headphones" | "bandana" | "star" | "antenna" | "bow";

export type CharacterDefinition = {
  id: string;
  name: string;
  body: string;
  accent: string;
  accessory: CharacterAccessory;
  expression: "happy" | "cool" | "curious" | "cheeky";
};

export const characters: CharacterDefinition[] = [
  { id: "zuzu", name: "Zuzu", body: "#ff6f91", accent: "#ffd45e", accessory: "crown", expression: "cheeky" },
  { id: "pingo", name: "Pingo", body: "#59d6b4", accent: "#7048e8", accessory: "cap", expression: "happy" },
  { id: "nino", name: "Nino", body: "#ffbd3f", accent: "#ff5f7f", accessory: "glasses", expression: "cool" },
  { id: "lola", name: "Lola", body: "#9b78ff", accent: "#ff7b9e", accessory: "bow", expression: "happy" },
  { id: "tutu", name: "Tutu", body: "#4ec4e6", accent: "#ffd45e", accessory: "headphones", expression: "cool" },
  { id: "mimi", name: "Mimi", body: "#ff8b5c", accent: "#59d6b4", accessory: "leaf", expression: "curious" },
  { id: "bilu", name: "Bilu", body: "#6bdf8f", accent: "#ff6f91", accessory: "antenna", expression: "curious" },
  { id: "kiko", name: "Kiko", body: "#f55c72", accent: "#fff1a8", accessory: "horns", expression: "cheeky" },
  { id: "joca", name: "Joca", body: "#6c55d9", accent: "#5ee0c1", accessory: "bandana", expression: "cool" },
  { id: "fifi", name: "Fifi", body: "#ff9f43", accent: "#fff3c9", accessory: "star", expression: "happy" },
  { id: "guto", name: "Guto", body: "#52b788", accent: "#ffd166", accessory: "crown", expression: "curious" },
  { id: "babi", name: "Babi", body: "#e76fbb", accent: "#78e3d1", accessory: "glasses", expression: "cool" },
  { id: "dudu", name: "Dudu", body: "#4d96ff", accent: "#ffcf56", accessory: "cap", expression: "happy" },
  { id: "juju", name: "Juju", body: "#ff7675", accent: "#6de5c2", accessory: "leaf", expression: "cheeky" },
  { id: "caco", name: "Caco", body: "#8c6dfd", accent: "#ffa94d", accessory: "antenna", expression: "curious" },
  { id: "lilo", name: "Lilo", body: "#2ec4b6", accent: "#ff6b8a", accessory: "bow", expression: "happy" },
  { id: "zeco", name: "Zeco", body: "#ffca3a", accent: "#6a4cdb", accessory: "headphones", expression: "cool" },
  { id: "keka", name: "Keka", body: "#f28482", accent: "#84dcc6", accessory: "bandana", expression: "cheeky" },
  { id: "pupu", name: "Pupu", body: "#7bd389", accent: "#ff6b8a", accessory: "horns", expression: "happy" },
  { id: "xuxu", name: "Xuxu", body: "#70c1ff", accent: "#ffcb69", accessory: "star", expression: "curious" },
];

export function getCharacter(id?: string) {
  return characters.find((character) => character.id === id) ?? characters[0];
}

export function randomCharacterId(excluded: string[] = []) {
  const available = characters.filter((character) => !excluded.includes(character.id));
  const pool = available.length > 0 ? available : characters;
  return pool[secureRandomInt(pool.length)].id;
}

export function normalizeCharacterIds(count: number, saved: unknown) {
  const ids = Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string" && characters.some((character) => character.id === id)).slice(0, count) : [];
  while (ids.length < count) ids.push(randomCharacterId(ids));
  return ids;
}
