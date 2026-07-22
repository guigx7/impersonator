import { allWords, CategoryId, SecretEntry } from "@/lib/word-bank";
import { secureRandomInt } from "@/lib/random";

export function selectedWords(categoryIds: CategoryId[], usedWordIds: string[]) {
  const used = new Set(usedWordIds);
  return allWords.filter((entry) => categoryIds.includes(entry.categoryId) && !used.has(entry.id));
}

export function drawAvailableWord(categoryIds: CategoryId[], usedWordIds: string[]) {
  const available = selectedWords(categoryIds, usedWordIds);
  if (available.length === 0) return { status: "exhausted" as const };
  return { status: "ready" as const, entry: available[secureRandomInt(available.length)] };
}

export function hintIsValid(entry: SecretEntry) {
  const hint = entry.hint.trim();
  const word = entry.word.trim().toLocaleLowerCase("pt-BR");
  return hint.length > 0 && !/\s|[-/]/.test(hint) && hint.toLocaleLowerCase("pt-BR") !== word && !word.includes(hint.toLocaleLowerCase("pt-BR"));
}
