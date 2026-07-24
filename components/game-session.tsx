"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowRight,
  BellRing,
  Check,
  Crown,
  EyeOff,
  Flag,
  Lightbulb,
  RefreshCw,
  Trophy,
  Vote,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { CharacterAvatar } from "@/components/character-avatar";
import { SwipeReveal } from "@/components/swipe-reveal";
import { useGameAlarm } from "@/hooks/use-game-alarm";
import { normalizeCharacterIds } from "@/lib/characters";
import { shuffle } from "@/lib/random";
import { categories, CategoryId, getCategory, SecretEntry } from "@/lib/word-bank";
import { drawAvailableWord } from "@/lib/words";

const GAME_KEY = "impersonator:game:v1";
const PLAYERS_KEY = "impersonator:players:v1";
const AVATARS_KEY = "impersonator:player-avatars:v1";
const CATEGORIES_KEY = "impersonator:categories:v1";
const SETTINGS_KEY = "impersonator:settings:v1";

type Phase = "reveal" | "playing" | "timeUp" | "voting" | "impostorGuess" | "result" | "scoreboard";
type Settings = {
  impostors: number;
  gameDurationMinutes: number;
  finalGuess: boolean;
  revealImpostors: boolean;
};
type Score = {
  points: number;
  commonWins: number;
  impostorWins: number;
  timesImpostor: number;
};
type GameBase = {
  players: string[];
  avatars: string[];
  categoryIds: CategoryId[];
  settings: Settings;
  usedWordIds: string[];
  scores: Score[];
};
type Session = GameBase & {
  phase: Phase;
  entry: SecretEntry;
  impostors: number[];
  revealIndex: number;
  gameRemaining: number;
  gameTimerRunning: boolean;
  selectedVote: number | null;
  eliminated: number | null;
  finalGuessCorrect: boolean | null;
};
type StoredSession = Partial<Omit<Session, "phase" | "settings">> & {
  phase?: string;
  settings?: Partial<Settings> & { timer?: number; randomOrder?: boolean };
};

function storage<T>(key: string, fallback: T): T {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null");
    return parsed === null ? fallback : parsed as T;
  } catch {
    return fallback;
  }
}

function emptyScores(count: number): Score[] {
  return Array.from({ length: count }, () => ({
    points: 0,
    commonWins: 0,
    impostorWins: 0,
    timesImpostor: 0,
  }));
}

function normalizeSettings(stored: Partial<Settings> | undefined, playerCount: number): Settings {
  return {
    impostors: Math.min(Math.max(stored?.impostors ?? 1, 1), Math.max(1, playerCount - 2)),
    gameDurationMinutes: stored?.gameDurationMinutes ?? 10,
    finalGuess: stored?.finalGuess ?? true,
    revealImpostors: stored?.revealImpostors ?? true,
  };
}

function migratePhase(phase: string | undefined): Phase {
  if (phase === "tieBreak") return "voting";
  if (phase === "clueOrder" || phase === "discussion") return "playing";
  if (
    phase === "reveal"
    || phase === "playing"
    || phase === "timeUp"
    || phase === "voting"
    || phase === "impostorGuess"
    || phase === "result"
    || phase === "scoreboard"
  ) return phase;
  return "reveal";
}

function createGame(base: GameBase): Session | null {
  const drawn = drawAvailableWord(base.categoryIds, base.usedWordIds);
  if (drawn.status === "exhausted") return null;

  const impostors = shuffle(
    Array.from({ length: base.players.length }, (_, index) => index),
  ).slice(0, base.settings.impostors).sort((a, b) => a - b);

  return {
    ...base,
    phase: "reveal",
    entry: drawn.entry,
    impostors,
    revealIndex: 0,
    gameRemaining: base.settings.gameDurationMinutes * 60,
    gameTimerRunning: false,
    selectedVote: null,
    eliminated: null,
    finalGuessCorrect: null,
    usedWordIds: [...base.usedWordIds, drawn.entry.id],
  };
}

function getInitialSession() {
  const players = storage<string[]>(PLAYERS_KEY, []);
  const avatars = normalizeCharacterIds(players.length, storage<unknown>(AVATARS_KEY, []));
  const validCategoryIds = new Set(categories.map((category) => category.id));
  const categoryIds = storage<string[]>(CATEGORIES_KEY, []).filter(
    (id): id is CategoryId => validCategoryIds.has(id as CategoryId),
  );
  const settings = normalizeSettings(storage<Partial<Settings>>(SETTINGS_KEY, {}), players.length);

  if (players.length < 3 || categoryIds.length === 0) return null;
  return createGame({
    players,
    avatars,
    categoryIds,
    settings,
    usedWordIds: [],
    scores: emptyScores(players.length),
  });
}

function restoreSession(saved: StoredSession | null): Session | null {
  const validCategoryIds = new Set(categories.map((category) => category.id));
  const players = Array.isArray(saved?.players) ? saved.players : [];
  const categoryIds = Array.isArray(saved?.categoryIds)
    ? saved.categoryIds.filter((id): id is CategoryId => validCategoryIds.has(id as CategoryId))
    : [];

  if (!saved?.entry || players.length < 3 || categoryIds.length === 0) return getInitialSession();

  const settings = normalizeSettings(saved.settings, players.length);
  const gameRemaining = typeof saved.gameRemaining === "number"
    ? Math.max(0, saved.gameRemaining)
    : settings.gameDurationMinutes * 60;
  const migratedPhase = migratePhase(saved.phase);
  const phase = migratedPhase === "playing" && gameRemaining === 0 ? "timeUp" : migratedPhase;

  return {
    phase,
    players,
    avatars: normalizeCharacterIds(
      players.length,
      saved.avatars ?? storage<unknown>(AVATARS_KEY, []),
    ),
    categoryIds,
    settings,
    usedWordIds: Array.isArray(saved.usedWordIds) ? saved.usedWordIds : [saved.entry.id],
    entry: saved.entry,
    impostors: Array.isArray(saved.impostors) ? saved.impostors : [],
    revealIndex: typeof saved.revealIndex === "number" ? saved.revealIndex : 0,
    gameRemaining,
    gameTimerRunning: phase === "playing" ? saved.gameTimerRunning ?? true : false,
    selectedVote: typeof saved.selectedVote === "number" ? saved.selectedVote : null,
    eliminated: typeof saved.eliminated === "number" ? saved.eliminated : null,
    finalGuessCorrect: typeof saved.finalGuessCorrect === "boolean" ? saved.finalGuessCorrect : null,
    scores: Array.isArray(saved.scores) && saved.scores.length === players.length
      ? saved.scores
      : emptyScores(players.length),
  };
}

export function GameSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [loaded, setLoaded] = useState(false);
  const { play: playAlarm, prime: primeAlarm, stop: stopAlarm } = useGameAlarm();

  useEffect(() => {
    const restore = window.setTimeout(() => {
      setSession(restoreSession(storage<StoredSession | null>(GAME_KEY, null)));
      setLoaded(true);
    }, 0);
    return () => window.clearTimeout(restore);
  }, []);

  useEffect(() => {
    if (loaded && session) window.localStorage.setItem(GAME_KEY, JSON.stringify(session));
  }, [loaded, session]);

  const gameClockRunning = session?.phase === "playing" && session.gameTimerRunning;
  useEffect(() => {
    if (!gameClockRunning) return;

    const timer = window.setInterval(() => {
      setSession((current) => {
        if (!current || current.phase !== "playing") return current;
        if (current.gameRemaining <= 1) {
          return {
            ...current,
            phase: "timeUp",
            gameRemaining: 0,
            gameTimerRunning: false,
            selectedVote: null,
          };
        }
        return { ...current, gameRemaining: current.gameRemaining - 1 };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [gameClockRunning]);

  const timeIsUp = session?.phase === "timeUp";
  useEffect(() => {
    if (!timeIsUp) return;
    void playAlarm();
    return stopAlarm;
  }, [playAlarm, stopAlarm, timeIsUp]);

  const currentPlayer = session?.phase === "reveal"
    ? session.players[session.revealIndex]
    : undefined;
  const category = session ? getCategory(session.entry.categoryId) : undefined;
  const isCurrentImpostor = session ? session.impostors.includes(session.revealIndex) : false;

  function update(next: Partial<Session>) {
    setSession((current) => current ? { ...current, ...next } : current);
  }

  function confirmReveal() {
    if (!session) return;
    if (session.revealIndex < session.players.length - 1) {
      update({ phase: "reveal", revealIndex: session.revealIndex + 1 });
      return;
    }

    update({ phase: "playing", gameTimerRunning: true });
  }

  async function endGameEarly() {
    await primeAlarm();
    update({ phase: "timeUp", gameTimerRunning: false, selectedVote: null });
  }

  function goToVoting() {
    stopAlarm();
    update({ phase: "voting", selectedVote: null });
  }

  function confirmVote() {
    if (session?.selectedVote !== null && session?.selectedVote !== undefined) {
      resolveElimination(session.selectedVote);
    }
  }

  function resolveElimination(playerIndex: number | null) {
    if (!session) return;
    const isImpostor = playerIndex !== null && session.impostors.includes(playerIndex);
    if (isImpostor && session.settings.finalGuess) {
      update({
        eliminated: playerIndex,
        phase: "impostorGuess",
        gameTimerRunning: false,
      });
      return;
    }
    updateScores(playerIndex, false);
  }

  function updateScores(eliminated: number | null, finalGuessCorrect: boolean) {
    if (!session) return;
    const eliminatedImpostor = eliminated !== null && session.impostors.includes(eliminated);
    const impostorsWon = !eliminatedImpostor || finalGuessCorrect;
    const scores = session.scores.map((score, index) => {
      const isImpostor = session.impostors.includes(index);
      if (impostorsWon && isImpostor) {
        return { ...score, points: score.points + 2, impostorWins: score.impostorWins + 1 };
      }
      if (!impostorsWon && !isImpostor) {
        return { ...score, points: score.points + 1, commonWins: score.commonWins + 1 };
      }
      return score;
    });

    update({
      eliminated,
      finalGuessCorrect,
      scores,
      phase: "result",
      gameTimerRunning: false,
    });
  }

  if (!loaded) {
    return (
      <div className="game-loading">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
        >
          <RefreshCw size={32} />
        </motion.div>
        <strong>Preparando o jogo…</strong>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="game-loading">
        <CharacterAvatar id="mimi" size="lg" decorative />
        <p>Não foi possível restaurar esta partida.</p>
        <Link className="button button-primary" href="/jogar">Montar a turma</Link>
      </div>
    );
  }

  if (session.phase === "reveal") {
    return (
      <main className="page-shell game-shell reveal-page">
        <header className="game-header">
          <span className="round-pill">REVELAÇÃO</span>
          <span className="game-category">{category?.name}</span>
        </header>
        <SwipeReveal
          playerName={currentPlayer ?? "Jogador"}
          avatarId={session.avatars[session.revealIndex]}
          category={category?.name}
          isImpostor={isCurrentImpostor}
          word={session.entry.word}
          hint={session.entry.hint}
          onPrepare={session.revealIndex === session.players.length - 1
            ? () => { void primeAlarm(); }
            : undefined}
          onConfirm={confirmReveal}
        />
      </main>
    );
  }

  if (session.phase === "playing") {
    return <Playing session={session} onEnd={endGameEarly} />;
  }

  if (session.phase === "timeUp") {
    return <TimeUp onVote={goToVoting} />;
  }

  if (session.phase === "voting") {
    return (
      <Voting
        session={session}
        category={category?.name}
        onFinish={confirmVote}
        onSelect={(index) => update({ selectedVote: index })}
      />
    );
  }

  if (session.phase === "impostorGuess") {
    const eliminated = session.eliminated ?? 0;
    return (
      <GameFrame session={session} category={category?.name} title="Última chance!">
        <motion.div
          className="guess-card playful-card"
          initial={{ rotate: -2, scale: .9, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
        >
          <CharacterAvatar id={session.avatars[eliminated]} size="hero" />
          <span className="role-sticker role-impostor">
            <EyeOff size={15} /> IMPERSONATOR
          </span>
          <h2>{session.players[eliminated]} pode virar o jogo!</h2>
          <p>Fale a resposta em voz alta. A turma registra o resultado.</p>
          <div className="guess-actions">
            <button className="button button-coral" onClick={() => updateScores(session.eliminated, false)}>
              <X size={20} /> Errou
            </button>
            <button className="button button-mint" onClick={() => updateScores(session.eliminated, true)}>
              <Check size={20} /> Acertou
            </button>
          </div>
        </motion.div>
      </GameFrame>
    );
  }

  if (session.phase === "scoreboard") {
    return (
      <Scoreboard
        session={session}
        onClose={() => {
          window.localStorage.removeItem(GAME_KEY);
          window.location.href = "/";
        }}
      />
    );
  }

  return (
    <Result
      session={session}
      category={category?.name}
      onScore={() => update({ phase: "scoreboard" })}
      onFinish={() => {
        window.localStorage.removeItem(GAME_KEY);
        window.location.href = "/";
      }}
    />
  );
}

function GameFrame({
  session,
  category,
  title,
  children,
}: {
  session: Session;
  category?: string;
  title: string;
  children: ReactNode;
}) {
  const phaseLabel = session.phase === "voting"
    ? "VOTAÇÃO"
    : session.phase === "impostorGuess"
      ? "TENTATIVA FINAL"
      : "RESULTADO";

  return (
    <main className="page-shell game-shell">
      <header className="game-header">
        <span className="round-pill">{phaseLabel}</span>
        <span className="game-category">{category}</span>
      </header>
      <section className="game-heading"><h1>{title}</h1></section>
      {children}
    </main>
  );
}

function formatTime(seconds: number) {
  const safeSeconds = Math.max(0, seconds);
  return `${String(Math.floor(safeSeconds / 60)).padStart(2, "0")}:${String(safeSeconds % 60).padStart(2, "0")}`;
}

function Playing({ session, onEnd }: { session: Session; onEnd: () => void }) {
  const urgent = session.gameRemaining <= 10;

  return (
    <main className="page-shell game-shell game-play-shell">
      <motion.section
        className={`game-clock-card ${urgent ? "game-clock-urgent" : ""}`}
        initial={{ opacity: 0, scale: .82, rotate: -3 }}
        animate={urgent ? { opacity: 1, scale: [1, 1.025, 1], rotate: 0 } : { opacity: 1, scale: 1, rotate: 0 }}
        transition={urgent ? { scale: { repeat: Infinity, duration: .8 } } : { type: "spring", stiffness: 240, damping: 18 }}
      >
        <span>TEMPO DE JOGO</span>
        <time dateTime={`PT${session.gameRemaining}S`}>{formatTime(session.gameRemaining)}</time>
      </motion.section>
      <button className="button button-coral end-game-button" type="button" onClick={onEnd}>
        <Flag size={21} /> Encerrar partida
      </button>
    </main>
  );
}

function TimeUp({ onVote }: { onVote: () => void }) {
  return (
    <main className="page-shell game-shell time-up-shell">
      <motion.section
        className="time-up-card"
        role="alert"
        initial={{ opacity: 0, scale: .78, rotate: -4 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
      >
        <motion.span
          className="alarm-icon"
          aria-hidden="true"
          animate={{ rotate: [-14, 14, -12, 12, 0] }}
          transition={{ duration: .55, repeat: 4 }}
        >
          <BellRing size={48} strokeWidth={2.8} />
        </motion.span>
        <h1>Tempo encerrado!</h1>
        <p>A votação já pode começar.</p>
      </motion.section>
      <button className="button button-primary time-up-button" type="button" onClick={onVote}>
        <Vote size={21} /> Ir para votação <ArrowRight size={20} />
      </button>
    </main>
  );
}

function Voting({
  session,
  category,
  onFinish,
  onSelect,
}: {
  session: Session;
  category?: string;
  onFinish: () => void;
  onSelect: (index: number) => void;
}) {
  return (
    <GameFrame session={session} category={category} title="Quem foi o mais votado?">
      <p className="voting-instruction">
        Decidam pessoalmente e selecione apenas o jogador mais votado pela turma.
      </p>
      <div className="vote-list">
        {session.players.map((player, index) => {
          const selected = session.selectedVote === index;
          return (
            <motion.button
              whileTap={{ scale: .96 }}
              className={`vote-row ${selected ? "vote-selected" : ""}`}
              type="button"
              key={index}
              onClick={() => onSelect(index)}
              aria-pressed={selected}
            >
              <CharacterAvatar id={session.avatars[index]} size="sm" />
              <span className="vote-player">
                <small>JOGADOR {index + 1}</small>
                <strong>{player}</strong>
                {selected ? <em>MAIS VOTADO</em> : null}
              </span>
              <span className="vote-radio">{selected ? <Check size={18} strokeWidth={4} /> : null}</span>
            </motion.button>
          );
        })}
      </div>
      <button
        className="button button-primary full-button"
        disabled={session.selectedVote === null}
        onClick={onFinish}
      >
        <Vote size={20} /> Confirmar escolhido <ArrowRight size={20} />
      </button>
    </GameFrame>
  );
}

function Result({
  session,
  category,
  onScore,
  onFinish,
}: {
  session: Session;
  category?: string;
  onScore: () => void;
  onFinish: () => void;
}) {
  const eliminatedName = session.eliminated === null
    ? "Ninguém foi eliminado"
    : session.players[session.eliminated];
  const eliminatedImpostor = session.eliminated !== null
    && session.impostors.includes(session.eliminated);
  const finalGuessVictory = eliminatedImpostor && session.finalGuessCorrect === true;
  const commonTeamWon = eliminatedImpostor && !finalGuessVictory;
  const resultAvatar = session.eliminated === null ? "mimi" : session.avatars[session.eliminated];

  return (
    <GameFrame session={session} category={category} title="Resultado!">
      <div className="confetti-burst" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
      <motion.div
        className={`result-hero playful-card ${commonTeamWon ? "result-good" : ""}`}
        initial={{ scale: .75, rotate: -5, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 240, damping: 17 }}
      >
        <CharacterAvatar id={resultAvatar} size="hero" />
        <span className={`result-status ${commonTeamWon ? "status-mint" : "status-coral"}`}>
          {commonTeamWon ? <Check size={17} /> : <EyeOff size={17} />}
          {commonTeamWon ? "DESCOBERTO!" : finalGuessVictory ? "VIROU O JOGO!" : "ESCAPOU!"}
        </span>
        <p>{eliminatedName}</p>
        <strong>
          {finalGuessVictory ? "Adivinhou a palavra secreta" : eliminatedImpostor ? "Era um Impersonator" : "Era da turma"}
        </strong>
      </motion.div>
      <div className="answer-card">
        <span>A palavra era</span>
        <strong>{session.entry.word}</strong>
        <small><Lightbulb size={14} /> Dica: {session.entry.hint}</small>
      </div>
      {session.settings.revealImpostors ? (
        <section className="impostor-reveal-card" aria-label="Impersonators da partida">
          <span><EyeOff size={17} /> {session.impostors.length === 1 ? "O IMPERSONATOR ERA" : "OS IMPERSONATORS ERAM"}</span>
          <div className="impostor-reveal-list">
            {session.impostors.map((index) => (
              <div className="impostor-reveal-player" key={index}>
                <CharacterAvatar id={session.avatars[index]} size="sm" />
                <strong>{session.players[index]}</strong>
              </div>
            ))}
          </div>
        </section>
      ) : null}
      <p className="result-message">
        {commonTeamWon
          ? "A turma mandou bem e encontrou o impostor!"
          : finalGuessVictory
            ? "O Impersonator acertou e virou o jogo."
            : "O Impersonator conseguiu se misturar."}
      </p>
      <div className="result-actions">
        <button className="button button-primary" onClick={onScore}>
          <Trophy size={20} /> Ver placar <ArrowRight size={20} />
        </button>
        <button className="text-button" onClick={onFinish}>Encerrar partida</button>
      </div>
    </GameFrame>
  );
}

function Scoreboard({ session, onClose }: { session: Session; onClose: () => void }) {
  const ranking = session.players
    .map((name, index) => ({ name, score: session.scores[index], index }))
    .sort((a, b) => b.score.points - a.score.points);

  return (
    <main className="page-shell game-shell scoreboard-shell">
      <header className="game-header">
        <span className="round-pill">PARTIDA FINALIZADA</span>
        <span className="game-category">Placar final</span>
      </header>
      <section className="scoreboard-hero">
        <span className="heading-icon heading-icon-yellow"><Trophy size={28} /></span>
        <h1>Placar da turma</h1>
        <p>Quem enganou melhor?</p>
      </section>
      <ol className="score-list">
        {ranking.map((item, rank) => (
          <motion.li
            className={`score-row ${rank === 0 ? "score-leader" : ""}`}
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: rank * .07 }}
            key={item.index}
          >
            <span className="score-rank">
              {rank === 0 ? <Crown size={22} fill="currentColor" /> : rank + 1}
            </span>
            <CharacterAvatar id={session.avatars[item.index]} size="sm" />
            <span>
              <strong>{item.name}</strong>
              <small>{item.score.commonWins} vitória turma · {item.score.impostorWins} Impersonator</small>
            </span>
            <b>{item.score.points}<small>PTS</small></b>
          </motion.li>
        ))}
      </ol>
      <button className="button button-primary full-button" onClick={onClose}>
        Nova partida <ArrowRight size={20} />
      </button>
    </main>
  );
}
