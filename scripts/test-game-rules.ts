import assert from "node:assert/strict";
import { categories, allWords } from "@/lib/word-bank";
import { drawAvailableWord, hintIsValid, selectedWords } from "@/lib/words";
import { characters, normalizeCharacterIds } from "@/lib/characters";
import {
  accuse, addTime, castSecretVote, confirmReveal, createGame, endClock, finishGuess, finishSuspense, maxImpostors,
  nextRound, normalizeSettings, outcomeOf, pauseClock, ranking, remainingSeconds, restoreSession, resumeClock,
  startVoting, suggestedImpostors, type Session, type Settings,
} from "@/lib/game";

assert.equal(categories.length, 5);
assert.equal(allWords.length, 250);
assert.ok(categories.every((category) => String(category.id) !== "spicy"));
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
const assignedCharacters = normalizeCharacterIds(20, []);
assert.equal(characters.length, 20);
assert.equal(assignedCharacters.length, 20);
assert.equal(new Set(assignedCharacters).size, 20);
assert.deepEqual(normalizeCharacterIds(3, assignedCharacters), assignedCharacters.slice(0, 3));
console.log("Regras críticas aprovadas: banco, dicas, repetição, esgotamento e personagens.");

// Motor da partida
const names = ["Ana", "Beto", "Caio", "Duda"];
const newGame = (settings: Partial<Settings> = {}) => {
  const game = createGame({ players: names, avatars: [], categoryIds: ["animals"], settings });
  assert.ok(game);
  return { ...game, impostors: [1] };
};
const toVoting = (game: Session) => {
  let current = game;
  for (let index = 0; index < names.length; index += 1) current = confirmReveal(current, 0);
  assert.equal(current.phase, "playing");
  return startVoting(current);
};

assert.equal(createGame({ players: ["A", "B"], avatars: [], categoryIds: ["animals"], settings: {} }), null);
assert.equal(createGame({ players: names, avatars: [], categoryIds: [], settings: {} }), null);
assert.equal(normalizeSettings({ impostors: 9 }, 4).impostors, 1);
assert.equal(maxImpostors(3), 1);
assert.ok(Array.from({ length: 18 }, (_, i) => i + 3).every((n) => suggestedImpostors(n) <= maxImpostors(n) && maxImpostors(n) * 2 < n));

// Relógio: pausa, retomada, acréscimo e fim
let clock: Session = newGame({ gameDurationMinutes: 3 });
for (let index = 0; index < names.length; index += 1) clock = confirmReveal(clock, 1_000);
assert.equal(remainingSeconds(clock, 1_000), 180);
clock = pauseClock(clock, 61_000);
assert.equal(remainingSeconds(clock, 999_000), 120);
clock = addTime(resumeClock(clock, 100_000), 60);
assert.equal(remainingSeconds(clock, 100_000), 180);
assert.equal(restoreSession(JSON.parse(JSON.stringify(clock)), 500_000)?.phase, "timeUp");
assert.equal(endClock(clock).phase, "timeUp");

// Votação em grupo: turma acerta e o Impersonator erra o palpite
let group = finishSuspense(accuse(toVoting(newGame()), 1));
assert.equal(group.phase, "impostorGuess");
group = finishGuess(group, false);
assert.equal(outcomeOf(group), "caught");
assert.deepEqual(group.gained, [1, 0, 1, 1]);

// Palpite certo rouba a vitória; acusar inocente deixa escapar
const stolen = finishGuess(finishSuspense(accuse(toVoting(newGame()), 1)), true);
assert.equal(outcomeOf(stolen), "stolen");
assert.deepEqual(stolen.gained, [0, 2, 0, 0]);
const escaped = finishSuspense(accuse(toVoting(newGame()), 0));
assert.equal(outcomeOf(escaped), "escaped");
assert.equal(finishSuspense(accuse(toVoting(newGame({ finalGuess: false })), 1)).phase, "result");

// Voto secreto: maioria, empate e ponto de faro
let secret = toVoting(newGame({ votingMode: "secret", finalGuess: false }));
assert.equal(castSecretVote(secret, 0), secret, "ninguém vota em si mesmo");
for (const vote of [1, 0, 1, 0]) secret = castSecretVote(secret, vote);
assert.equal(secret.phase, "tieBreak");
assert.deepEqual(secret.tied, [0, 1]);
secret = finishSuspense(accuse(secret, 0));
assert.deepEqual(secret.gained, [1, 2, 1, 0]);

// Próxima rodada mantém placar e não repete palavra
const second = nextRound(group);
assert.equal(second.round, 2);
assert.equal(second.scores[0].points, 1);
assert.notEqual(second.entry.id, group.entry.id);
const exhausted = nextRound({ ...group, usedWordIds: categories[0].entries.map((entry) => entry.id) });
assert.equal(exhausted.usedWordIds.length, 2);
assert.deepEqual(ranking(group).map((player) => player.place), [1, 1, 1, 4]);

// Sessões antigas e corrompidas
const legacy = restoreSession({ ...newGame(), phase: "discussion", gameTimerRunning: true, endsAt: undefined, votes: undefined, tied: undefined, round: undefined }, 0);
assert.equal(legacy?.phase, "playing");
assert.equal(legacy?.round, 1);
assert.equal(restoreSession({ players: "x" }, 0), null);
assert.equal(restoreSession(null, 0), null);
console.log("Motor da partida aprovado: relógio, votos, desempate, pontuação, rodadas e restauração.");
