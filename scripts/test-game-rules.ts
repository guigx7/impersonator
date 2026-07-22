import assert from "node:assert/strict";
import { categories, allWords } from "@/lib/word-bank";
import { drawAvailableWord, hintIsValid, selectedWords } from "@/lib/words";

assert.equal(categories.length, 6);
assert.equal(allWords.length, 300);
assert.ok(categories.every((category) => category.entries.length >= 50));
assert.ok(allWords.every(hintIsValid));

const ids = allWords.map((entry) => entry.id);
const first = drawAvailableWord(["animals"], []);
assert.equal(first.status, "ready");
if (first.status === "ready") {
  const second = drawAvailableWord(["animals"], [first.entry.id]);
  assert.equal(second.status, "ready");
  assert.notEqual(second.status === "ready" ? second.entry.id : "", first.entry.id);
}
assert.equal(selectedWords(["animals"], ids).length, 0);
assert.equal(drawAvailableWord(["animals"], categories[0].entries.map((entry) => entry.id)).status, "exhausted");
console.log("Regras críticas aprovadas: banco, dicas, repetição e esgotamento.");
