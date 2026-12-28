import { normalizeCharacterIds } from "@/lib/characters";
import { secureRandomInt, shuffle } from "@/lib/random";
import { allWords, categories, type CategoryId, type SecretEntry } from "@/lib/word-bank";
import { drawAvailableWord } from "@/lib/words";

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 20;
export const DURATIONS = [3, 5, 8, 10, 15, 20, 30] as const;

export type Phase =
  | "reveal"
  | "playing"
  | "timeUp"
  | "voting"
  | "tieBreak"
  | "suspense"
  | "impostorGuess"
  | "result"
  | "scoreboard";

export type VotingMode = "group" | "secret";

export type Settings = {
  impostors: number;
  gameDurationMinutes: number;
  finalGuess: boolean;
  revealImpostors: boolean;
  votingMode: VotingMode;
};

export type Score = {
  points: number;
  commonWins: number;
  impostorWins: number;
  timesImpostor: number;
};

export type Session = {
  phase: Phase;
  round: number;
  players: string[];
  avatars: string[];
  categoryIds: CategoryId[];
  settings: Settings;
  usedWordIds: string[];
  entry: SecretEntry;
  impostors: number[];
  starter: number;
  revealIndex: number;
  /** Segundos restantes no momento da última pausa (ou o total, antes de começar). */
  gameRemaining: number;
  /** Instante em que o tempo acaba. `null` quando o relógio está parado. */
  endsAt: number | null;
  /** Voto secreto: `votes[quem votou] = em quem votou`. */
  votes: number[];
  tied: number[];
  eliminated: number | null;
  finalGuessCorrect: boolean | null;
  scores: Score[];
  /** Pontos ganhos na rodada atual, para animar o placar. */
  gained: number[];
};

export type Outcome = "caught" | "stolen" | "escaped";

const PHASES: Phase[] = [
  "reveal", "playing", "timeUp", "voting", "tieBreak", "suspense", "impostorGuess", "result", "scoreboard",
];

export function maxImpostors(playerCount: number) {
  return Math.max(1, Math.ceil(playerCount / 2) - 1);
}

export function suggestedImpostors(playerCount: number) {
  if (playerCount >= 14) return 3;
  return playerCount >= 8 ? 2 : 1;
}

export function validCategoryIds(value: unknown): CategoryId[] {
  if (!Array.isArray(value)) return [];
  return categories.map((category) => category.id).filter((id) => value.includes(id));
}

export function normalizeSettings(stored: Partial<Settings> | null | undefined, playerCount: number): Settings {
  const impostors = typeof stored?.impostors === "number" ? stored.impostors : suggestedImpostors(playerCount);
  const minutes = typeof stored?.gameDurationMinutes === "number" ? stored.gameDurationMinutes : 8;
  return {
    impostors: Math.min(Math.max(1, Math.round(impostors)), maxImpostors(playerCount)),
    gameDurationMinutes: Math.min(30, Math.max(1, minutes)),
    finalGuess: stored?.finalGuess ?? true,
    revealImpostors: stored?.revealImpostors ?? true,
    votingMode: stored?.votingMode === "secret" ? "secret" : "group",
  };
}

function emptyScores(count: number): Score[] {
  return Array.from({ length: count }, () => ({ points: 0, commonWins: 0, impostorWins: 0, timesImpostor: 0 }));
}

type RoundBase = Pick<Session, "players" | "avatars" | "categoryIds" | "settings" | "usedWordIds" | "scores" | "round">;

function createRound(base: RoundBase): Session {
  let used = base.usedWordIds;
  let drawn = drawAvailableWord(base.categoryIds, used);
  if (drawn.status === "exhausted") {
    // Todas as palavras já saíram: recomeça o baralho, sem repetir a última.
    used = used.slice(-1);
    drawn = drawAvailableWord(base.categoryIds, used);
  }
  if (drawn.status === "exhausted") throw new Error("Nenhuma palavra disponível nas categorias escolhidas.");

  const everyone = base.players.map((_, index) => index);
  const impostors = shuffle(everyone).slice(0, base.settings.impostors).sort((a, b) => a - b);

  return {
    ...base,
    phase: "reveal",
    entry: drawn.entry,
    impostors,
    starter: secureRandomInt(base.players.length),
    revealIndex: 0,
    gameRemaining: base.settings.gameDurationMinutes * 60,
    endsAt: null,
    votes: [],
    tied: [],
    eliminated: null,
    finalGuessCorrect: null,
    gained: base.players.map(() => 0),
    usedWordIds: [...used, drawn.entry.id],
    scores: base.scores.map((score, index) =>
      impostors.includes(index) ? { ...score, timesImpostor: score.timesImpostor + 1 } : score),
  };
}

export function createGame(input: {
  players: string[];
  avatars: string[];
  categoryIds: CategoryId[];
  settings: Partial<Settings>;
}): Session | null {
  if (input.players.length < MIN_PLAYERS || input.categoryIds.length === 0) return null;
  return createRound({
    players: input.players,
    avatars: normalizeCharacterIds(input.players.length, input.avatars),
    categoryIds: input.categoryIds,
    settings: normalizeSettings(input.settings, input.players.length),
    usedWordIds: [],
    scores: emptyScores(input.players.length),
    round: 1,
  });
}

export function nextRound(session: Session): Session {
  return createRound({ ...session, round: session.round + 1 });
}

export function remainingSeconds(session: Session, now: number) {
  if (session.endsAt === null) return session.gameRemaining;
  return Math.max(0, Math.ceil((session.endsAt - now) / 1000));
}

export function confirmReveal(session: Session, now: number): Session {
  if (session.phase !== "reveal") return session;
  if (session.revealIndex < session.players.length - 1) {
    return { ...session, revealIndex: session.revealIndex + 1 };
  }
  return { ...session, phase: "playing", endsAt: now + session.gameRemaining * 1000 };
}

export function pauseClock(session: Session, now: number): Session {
  if (session.phase !== "playing" || session.endsAt === null) return session;
  return { ...session, gameRemaining: remainingSeconds(session, now), endsAt: null };
}

export function resumeClock(session: Session, now: number): Session {
  if (session.phase !== "playing" || session.endsAt !== null) return session;
  return { ...session, endsAt: now + session.gameRemaining * 1000 };
}

export function addTime(session: Session, seconds: number): Session {
  if (session.phase !== "playing") return session;
  return session.endsAt === null
    ? { ...session, gameRemaining: session.gameRemaining + seconds }
    : { ...session, endsAt: session.endsAt + seconds * 1000 };
}

export function endClock(session: Session): Session {
  if (session.phase !== "playing") return session;
  return { ...session, phase: "timeUp", gameRemaining: 0, endsAt: null };
}

export function startVoting(session: Session): Session {
  if (session.phase !== "playing" && session.phase !== "timeUp") return session;
  return { ...session, phase: "voting", endsAt: null, votes: [], tied: [], eliminated: null };
}

/** A turma decidiu em voz alta quem acusar. */
export function accuse(session: Session, playerIndex: number): Session {
  if (session.phase !== "voting" && session.phase !== "tieBreak") return session;
  return { ...session, phase: "suspense", eliminated: playerIndex, tied: [] };
}

export function tally(session: Session) {
  const counts = session.players.map(() => 0);
  for (const target of session.votes) counts[target] += 1;
  return counts;
}

/** Registra o voto secreto da vez; no último voto, acusa o mais votado ou abre o desempate. */
export function castSecretVote(session: Session, target: number): Session {
  const voter = session.votes.length;
  if (session.phase !== "voting" || voter >= session.players.length || target === voter) return session;
  const next = { ...session, votes: [...session.votes, target] };
  if (next.votes.length < session.players.length) return next;

  const counts = tally(next);
  const top = Math.max(...counts);
  const leaders = counts.flatMap((count, index) => count === top ? [index] : []);
  if (leaders.length > 1) return { ...next, phase: "tieBreak", tied: leaders };
  return { ...next, phase: "suspense", eliminated: leaders[0] };
}

export function caughtImpostor(session: Session) {
  return session.eliminated !== null && session.impostors.includes(session.eliminated);
}

export function outcomeOf(session: Session): Outcome {
  if (!caughtImpostor(session)) return "escaped";
  return session.finalGuessCorrect ? "stolen" : "caught";
}

export function finishSuspense(session: Session): Session {
  if (session.phase !== "suspense") return session;
  if (caughtImpostor(session) && session.settings.finalGuess) return { ...session, phase: "impostorGuess" };
  return settle(session, null);
}

export function finishGuess(session: Session, correct: boolean): Session {
  if (session.phase !== "impostorGuess") return session;
  return settle(session, correct);
}

/**
 * Pontuação: turma vence = 1 ponto para cada jogador comum; Impersonators
 * vencem = 2 pontos para cada um. No voto secreto, quem é da turma e votou
 * em um Impersonator leva 1 ponto extra, mesmo se a turma perder.
 */
function settle(session: Session, finalGuessCorrect: boolean | null): Session {
  const settled: Session = { ...session, phase: "result", finalGuessCorrect };
  const turmaWon = outcomeOf(settled) === "caught";
  const gained = session.players.map((_, index) => {
    const isImpostor = session.impostors.includes(index);
    if (isImpostor) return turmaWon ? 0 : 2;
    const sharpEye = session.votes[index] !== undefined && session.impostors.includes(session.votes[index]);
    return (turmaWon ? 1 : 0) + (sharpEye ? 1 : 0);
  });
  return {
    ...settled,
    gained,
    scores: session.scores.map((score, index) => {
      const isImpostor = session.impostors.includes(index);
      return {
        ...score,
        points: score.points + gained[index],
        commonWins: score.commonWins + (turmaWon && !isImpostor ? 1 : 0),
        impostorWins: score.impostorWins + (!turmaWon && isImpostor ? 1 : 0),
      };
    }),
  };
}

export type RankedPlayer = { index: number; name: string; avatar: string; score: Score; gained: number; place: number };

/** Classificação com empates dividindo a mesma posição. */
export function ranking(session: Session): RankedPlayer[] {
  const ordered = session.players
    .map((name, index) => ({
      index, name, avatar: session.avatars[index], score: session.scores[index], gained: session.gained[index] ?? 0,
    }))
    .sort((a, b) => b.score.points - a.score.points || a.index - b.index);
  return ordered.map((player) => ({
    ...player,
    place: ordered.findIndex((other) => other.score.points === player.score.points) + 1,
  }));
}

/** Restaura uma partida salva, inclusive as gravadas por versões anteriores do app. */
export function restoreSession(value: unknown, now: number): Session | null {
  if (!value || typeof value !== "object") return null;
  const saved = value as Partial<Session> & { phase?: string; gameTimerRunning?: boolean };
  const players = Array.isArray(saved.players) ? saved.players.filter((name): name is string => typeof name === "string") : [];
  const categoryIds = validCategoryIds(saved.categoryIds);
  const entry = allWords.find((word) => word.id === saved.entry?.id);
  const isPlayer = (index: unknown): index is number =>
    typeof index === "number" && Number.isInteger(index) && index >= 0 && index < players.length;
  const impostors = Array.isArray(saved.impostors) ? saved.impostors.filter(isPlayer) : [];
  if (players.length < MIN_PLAYERS || !entry || categoryIds.length === 0 || impostors.length === 0) return null;

  const settings = normalizeSettings(saved.settings, players.length);
  const tied = Array.isArray(saved.tied) ? saved.tied.filter(isPlayer) : [];
  const eliminated = isPlayer(saved.eliminated) ? saved.eliminated : null;

  let phase: Phase = PHASES.includes(saved.phase as Phase) ? saved.phase as Phase : "reveal";
  const legacyPhase = saved.phase as string | undefined;
  if (legacyPhase === "clueOrder" || legacyPhase === "discussion") phase = "playing";
  if (phase === "tieBreak" && tied.length < 2) phase = "voting";
  if ((phase === "suspense" || phase === "impostorGuess") && eliminated === null) phase = "voting";

  let gameRemaining = typeof saved.gameRemaining === "number"
    ? Math.max(0, saved.gameRemaining)
    : settings.gameDurationMinutes * 60;
  let endsAt: number | null = null;
  if (phase === "playing") {
    if (typeof saved.endsAt === "number") endsAt = saved.endsAt;
    else if (saved.gameTimerRunning) endsAt = now + gameRemaining * 1000;
    if (endsAt !== null ? endsAt <= now : gameRemaining === 0) {
      phase = "timeUp";
      gameRemaining = 0;
      endsAt = null;
    }
  }

  const votes = Array.isArray(saved.votes) && saved.votes.every(isPlayer) ? saved.votes.slice(0, players.length) : [];
  return {
    phase,
    round: typeof saved.round === "number" ? saved.round : 1,
    players,
    avatars: normalizeCharacterIds(players.length, saved.avatars),
    categoryIds,
    settings,
    usedWordIds: Array.isArray(saved.usedWordIds) ? saved.usedWordIds : [entry.id],
    entry,
    impostors,
    starter: isPlayer(saved.starter) ? saved.starter : 0,
    revealIndex: isPlayer(saved.revealIndex) ? saved.revealIndex : 0,
    gameRemaining,
    endsAt,
    votes: phase === "voting" && votes.length === players.length ? [] : votes,
    tied,
    eliminated,
    finalGuessCorrect: typeof saved.finalGuessCorrect === "boolean" ? saved.finalGuessCorrect : null,
    scores: Array.isArray(saved.scores) && saved.scores.length === players.length ? saved.scores : emptyScores(players.length),
    gained: Array.isArray(saved.gained) && saved.gained.length === players.length ? saved.gained : players.map(() => 0),
  };
}
