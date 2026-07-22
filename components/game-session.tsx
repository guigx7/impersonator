"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Clock3, Crown, EyeOff, FastForward, Lightbulb, Pause, Play, RefreshCw, Trophy, Users, Vote, X } from "lucide-react";
import { motion } from "motion/react";
import { CharacterAvatar } from "@/components/character-avatar";
import { SwipeReveal } from "@/components/swipe-reveal";
import { normalizeCharacterIds } from "@/lib/characters";
import { drawAvailableWord } from "@/lib/words";
import { categories, CategoryId, getCategory, SecretEntry } from "@/lib/word-bank";
import { shuffle } from "@/lib/random";

const GAME_KEY = "impersonator:game:v1";
const PLAYERS_KEY = "impersonator:players:v1";
const AVATARS_KEY = "impersonator:player-avatars:v1";
const CATEGORIES_KEY = "impersonator:categories:v1";
const SETTINGS_KEY = "impersonator:settings:v1";

type Phase = "reveal" | "clueOrder" | "discussion" | "voting" | "impostorGuess" | "result" | "scoreboard";
type Settings = { impostors: number; gameDurationMinutes: number; timer: number; randomOrder: boolean; finalGuess: boolean };
type Score = { points: number; commonWins: number; impostorWins: number; timesImpostor: number };
type Session = { phase: Phase; players: string[]; avatars: string[]; categoryIds: CategoryId[]; settings: Settings; usedWordIds: string[]; entry: SecretEntry; impostors: number[]; revealIndex: number; clueOrder: number[]; clueIndex: number; gameRemaining: number; gameTimerRunning: boolean; timer: number; timerRunning: boolean; selectedVote: number | null; eliminated: number | null; finalGuessCorrect: boolean | null; scores: Score[] };

function storage<T>(key: string, fallback: T): T { try { const parsed: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null"); return parsed === null ? fallback : parsed as T; } catch { return fallback; } }
function emptyScores(count: number): Score[] { return Array.from({ length: count }, () => ({ points: 0, commonWins: 0, impostorWins: 0, timesImpostor: 0 })); }
function createGame(base: Omit<Session, "phase" | "entry" | "impostors" | "revealIndex" | "clueOrder" | "clueIndex" | "gameRemaining" | "gameTimerRunning" | "timer" | "timerRunning" | "selectedVote" | "eliminated" | "finalGuessCorrect">): Session | null {
  const drawn = drawAvailableWord(base.categoryIds, base.usedWordIds);
  if (drawn.status === "exhausted") return null;
  const entry = drawn.entry;
  const impostors = shuffle(Array.from({ length: base.players.length }, (_, index) => index)).slice(0, base.settings.impostors).sort((a, b) => a - b);
  const clueOrder = base.settings.randomOrder ? shuffle(Array.from({ length: base.players.length }, (_, index) => index)) : Array.from({ length: base.players.length }, (_, index) => index);
  return { ...base, phase: "reveal", entry, impostors, revealIndex: 0, clueOrder, clueIndex: 0, gameRemaining: base.settings.gameDurationMinutes * 60, gameTimerRunning: false, timer: base.settings.timer, timerRunning: false, selectedVote: null, eliminated: null, finalGuessCorrect: null, usedWordIds: [...base.usedWordIds, entry.id] };
}

function getInitialSession() {
  const players = storage<string[]>(PLAYERS_KEY, []);
  const avatars = normalizeCharacterIds(players.length, storage<unknown>(AVATARS_KEY, []));
  const validCategoryIds = new Set(categories.map((category) => category.id));
  const categoryIds = storage<string[]>(CATEGORIES_KEY, []).filter((id): id is CategoryId => validCategoryIds.has(id as CategoryId));
  const storedSettings = storage<Partial<Settings>>(SETTINGS_KEY, {});
  const settings: Settings = { impostors: storedSettings.impostors ?? 1, gameDurationMinutes: storedSettings.gameDurationMinutes ?? 10, timer: storedSettings.timer ?? 60, randomOrder: storedSettings.randomOrder ?? true, finalGuess: storedSettings.finalGuess ?? true };
  if (players.length < 3 || categoryIds.length === 0) return null;
  return createGame({ players, avatars, categoryIds, settings, usedWordIds: [], scores: emptyScores(players.length) });
}

export function GameSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const restore = window.setTimeout(() => {
      const saved = storage<Session | null>(GAME_KEY, null);
      const duration = saved?.settings?.gameDurationMinutes ?? 10;
      const validCategoryIds = new Set(categories.map((category) => category.id));
      const restoredCategoryIds = saved?.categoryIds?.filter((id): id is CategoryId => validCategoryIds.has(id as CategoryId)) ?? [];
      const restored = saved?.entry && saved.players?.length >= 3 && restoredCategoryIds.length > 0 ? {
        ...saved,
        phase: (saved.phase as string) === "tieBreak" ? "voting" as const : saved.phase,
        avatars: normalizeCharacterIds(saved.players.length, saved.avatars ?? storage<unknown>(AVATARS_KEY, [])),
        categoryIds: restoredCategoryIds,
        settings: { ...saved.settings, gameDurationMinutes: duration },
        gameRemaining: typeof saved.gameRemaining === "number" ? saved.gameRemaining : duration * 60,
        gameTimerRunning: saved.gameTimerRunning ?? false,
        selectedVote: saved.selectedVote ?? null,
      } : getInitialSession();
      setSession(restored);
      setLoaded(true);
    }, 0);
    return () => window.clearTimeout(restore);
  }, []);

  useEffect(() => { if (loaded && session) window.localStorage.setItem(GAME_KEY, JSON.stringify(session)); }, [loaded, session]);

  const discussionActive = session?.phase === "discussion";
  const discussionRunning = session?.timerRunning ?? false;
  useEffect(() => {
    if (!discussionActive || !discussionRunning) return;
    const timer = window.setInterval(() => setSession((current) => current ? { ...current, timer: Math.max(0, current.timer - 1), timerRunning: current.timer > 1 } : current), 1000);
    return () => window.clearInterval(timer);
  }, [discussionActive, discussionRunning]);

  const gameClockActive = session?.phase === "clueOrder" || session?.phase === "discussion";
  const gameClockRunning = session?.gameTimerRunning ?? false;
  useEffect(() => {
    if (!gameClockActive || !gameClockRunning) return;
    const timer = window.setInterval(() => setSession((current) => {
      if (!current) return current;
      if (current.gameRemaining <= 1) return { ...current, phase: "voting", gameRemaining: 0, gameTimerRunning: false, timerRunning: false, selectedVote: null };
      return { ...current, gameRemaining: current.gameRemaining - 1 };
    }), 1000);
    return () => window.clearInterval(timer);
  }, [gameClockActive, gameClockRunning]);

  const currentPlayer = session?.phase === "reveal" ? session.players[session.revealIndex] : undefined;
  const currentCluePlayer = session?.phase === "clueOrder" ? session.players[session.clueOrder[session.clueIndex]] : undefined;
  const category = session ? getCategory(session.entry.categoryId) : undefined;
  const isCurrentImpostor = session ? session.impostors.includes(session.revealIndex) : false;

  function update(next: Partial<Session>) { setSession((current) => current ? { ...current, ...next } : current); }

  function confirmReveal() {
    if (!session) return;
    if (session.revealIndex < session.players.length - 1) update({ phase: "reveal", revealIndex: session.revealIndex + 1 });
    else update({ phase: "clueOrder", clueIndex: 0, gameTimerRunning: true });
  }

  function advanceClue() { if (!session) return; if (session.clueIndex >= session.clueOrder.length - 1) update({ phase: "discussion", timerRunning: false }); else update({ clueIndex: session.clueIndex + 1 }); }
  function resetTimer() { if (session) update({ timer: session.settings.timer, timerRunning: false }); }
  function beginDiscussion() { update({ timerRunning: true }); }

  function confirmVote() { if (session?.selectedVote !== null && session?.selectedVote !== undefined) resolveElimination(session.selectedVote); }
  function resolveElimination(playerIndex: number | null) { if (!session) return; const isImpostor = playerIndex !== null && session.impostors.includes(playerIndex); if (isImpostor && session.settings.finalGuess) update({ eliminated: playerIndex, phase: "impostorGuess", timerRunning: false, gameTimerRunning: false }); else updateScores(playerIndex, false); }
  function updateScores(eliminated: number | null, finalGuessCorrect: boolean) {
    if (!session) return;
    const eliminatedImpostor = eliminated !== null && session.impostors.includes(eliminated);
    const impostorsWon = !eliminatedImpostor || finalGuessCorrect;
    const scores = session.scores.map((score, index) => {
      const isImpostor = session.impostors.includes(index);
      if (impostorsWon && isImpostor) return { ...score, points: score.points + 2, impostorWins: score.impostorWins + 1 };
      if (!impostorsWon && !isImpostor) return { ...score, points: score.points + 1, commonWins: score.commonWins + 1 };
      return score;
    });
    update({ eliminated, finalGuessCorrect, scores, phase: "result", timerRunning: false, gameTimerRunning: false });
  }
  if (!loaded) return <div className="game-loading"><motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}><RefreshCw size={32} /></motion.div><strong>Preparando o jogo…</strong></div>;
  if (!session) return <div className="game-loading"><CharacterAvatar id="mimi" size="lg" decorative /><p>Não foi possível restaurar esta partida.</p><Link className="button button-primary" href="/jogar">Montar a turma</Link></div>;

  if (session.phase === "reveal") return <main className="page-shell game-shell reveal-page"><header className="game-header"><span className="round-pill">REVELAÇÃO</span><span className="game-category">{category?.name}</span></header><SwipeReveal playerName={currentPlayer ?? "Jogador"} avatarId={session.avatars[session.revealIndex]} category={category?.name} isImpostor={isCurrentImpostor} word={session.entry.word} hint={session.entry.hint} onConfirm={confirmReveal} /></main>;
  if (session.phase === "clueOrder") { const playerIndex = session.clueOrder[session.clueIndex]; return <GameFrame session={session} category={category?.name} title="Hora das pistas!"><motion.div className="clue-card playful-card" key={playerIndex} initial={{ scale: .88, y: 25, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 280, damping: 20 }}><span className="clue-progress">PISTA {session.clueIndex + 1} DE {session.players.length}</span><CharacterAvatar id={session.avatars[playerIndex]} size="hero" /><h2>{currentCluePlayer}, é sua vez!</h2><p><Lightbulb size={18} /> Diga uma palavra relacionada sem entregar a resposta.</p><button className="button button-primary" onClick={advanceClue}>{session.clueIndex === session.players.length - 1 ? "Começar discussão" : "Próximo jogador"} <ArrowRight size={20} strokeWidth={3} /></button><button className="text-button" onClick={advanceClue}><FastForward size={16} /> Pular jogador</button></motion.div></GameFrame>; }
  if (session.phase === "discussion") return <Discussion session={session} category={category?.name} onStart={beginDiscussion} onPause={() => update({ timerRunning: false })} onReset={resetTimer} onVote={() => update({ phase: "voting", timerRunning: false, gameTimerRunning: false, selectedVote: null })} />;
  if (session.phase === "voting") return <Voting session={session} category={category?.name} onFinish={confirmVote} onSelect={(index) => update({ selectedVote: index })} />;
  if (session.phase === "impostorGuess") { const eliminated = session.eliminated ?? 0; return <GameFrame session={session} category={category?.name} title="Última chance!"><motion.div className="guess-card playful-card" initial={{ rotate: -2, scale: .9, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }}><CharacterAvatar id={session.avatars[eliminated]} size="hero" /><span className="role-sticker role-impostor"><EyeOff size={15} /> IMPERSONATOR</span><h2>{session.players[eliminated]} pode virar o jogo!</h2><p>Fale a resposta em voz alta. A turma registra o resultado.</p><div className="guess-actions"><button className="button button-coral" onClick={() => updateScores(session.eliminated, false)}><X size={20} /> Errou</button><button className="button button-mint" onClick={() => updateScores(session.eliminated, true)}><Check size={20} /> Acertou</button></div></motion.div></GameFrame>; }
  if (session.phase === "scoreboard") return <Scoreboard session={session} onClose={() => { window.localStorage.removeItem(GAME_KEY); window.location.href = "/"; }} />;
  return <Result session={session} category={category?.name} onScore={() => update({ phase: "scoreboard" })} onFinish={() => { window.localStorage.removeItem(GAME_KEY); window.location.href = "/"; }} />;
}

function GameFrame({ session, category, title, children }: { session: Session; category?: string; title: string; children: React.ReactNode }) {
  const showGameTime = session.phase === "clueOrder" || session.phase === "discussion";
  const phaseLabel = session.phase === "voting" ? "VOTAÇÃO" : session.phase === "impostorGuess" ? "TENTATIVA FINAL" : "RESULTADO";
  return <main className="page-shell game-shell"><header className="game-header"><span className={`round-pill ${showGameTime ? "game-time" : ""}`}>{showGameTime ? <><Clock3 size={14} /> {formatTime(session.gameRemaining)}</> : phaseLabel}</span><span className="game-category">{category}</span></header><section className="game-heading"><h1>{title}</h1></section>{children}</main>;
}

function formatTime(seconds: number) { const safeSeconds = Math.max(0, seconds); return `${String(Math.floor(safeSeconds / 60)).padStart(2, "0")}:${String(safeSeconds % 60).padStart(2, "0")}`; }

function Discussion({ session, category, onStart, onPause, onReset, onVote }: { session: Session; category?: string; onStart: () => void; onPause: () => void; onReset: () => void; onVote: () => void }) {
  const urgent = session.timer > 0 && session.timer <= 10;
  return <GameFrame session={session} category={category} title="Hora do debate!"><motion.div className={`timer-card playful-card ${urgent ? "timer-urgent" : ""}`} aria-live="polite" animate={urgent ? { scale: [1, 1.025, 1] } : {}} transition={{ repeat: urgent ? Infinity : 0, duration: .8 }}><span><Clock3 size={18} /> {session.timer > 0 ? "TEMPO RESTANTE" : "SEM CRONÔMETRO"}</span><strong>{session.timer > 0 ? `${String(Math.floor(session.timer / 60)).padStart(2, "0")}:${String(session.timer % 60).padStart(2, "0")}` : "∞"}</strong><div className="timer-actions">{session.settings.timer > 0 && <>{session.timerRunning ? <button className="button button-coral" onClick={onPause}><Pause size={19} fill="currentColor" /> Pausar</button> : <button className="button button-mint" onClick={onStart}><Play size={19} fill="currentColor" /> Iniciar</button>}<button className="text-button" onClick={onReset}><RefreshCw size={15} /> Reiniciar</button></>}</div></motion.div><div className="discussion-copy"><Users size={25} /><p>Conversem sobre as pistas.<br /><strong>Quem está improvisando?</strong></p></div><button className="button button-primary full-button" onClick={onVote}><Vote size={20} /> Ir para votação <ArrowRight size={20} strokeWidth={3} /></button></GameFrame>;
}

function Voting({ session, category, onFinish, onSelect }: { session: Session; category?: string; onFinish: () => void; onSelect: (index: number) => void }) {
  return <GameFrame session={session} category={category} title="Quem foi o mais votado?"><p className="voting-instruction">Decidam pessoalmente e selecione apenas o jogador mais votado pela turma.</p><div className="vote-list">{session.players.map((player, index) => { const selected = session.selectedVote === index; return <motion.button whileTap={{ scale: .96 }} className={`vote-row ${selected ? "vote-selected" : ""}`} type="button" key={index} onClick={() => onSelect(index)} aria-pressed={selected}><CharacterAvatar id={session.avatars[index]} size="sm" /><span className="vote-player"><small>JOGADOR {index + 1}</small><strong>{player}</strong>{selected && <em>MAIS VOTADO</em>}</span><span className="vote-radio">{selected && <Check size={18} strokeWidth={4} />}</span></motion.button>; })}</div><button className="button button-primary full-button" disabled={session.selectedVote === null} onClick={onFinish}><Vote size={20} /> Confirmar escolhido <ArrowRight size={20} /></button></GameFrame>;
}

function Result({ session, category, onScore, onFinish }: { session: Session; category?: string; onScore: () => void; onFinish: () => void }) {
  const eliminatedName = session.eliminated === null ? "Ninguém foi eliminado" : session.players[session.eliminated];
  const eliminatedImpostor = session.eliminated !== null && session.impostors.includes(session.eliminated);
  const finalGuessVictory = eliminatedImpostor && session.finalGuessCorrect === true;
  const commonTeamWon = eliminatedImpostor && !finalGuessVictory;
  const resultAvatar = session.eliminated === null ? "mimi" : session.avatars[session.eliminated];
  return <GameFrame session={session} category={category} title="Resultado!"><div className="confetti-burst" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div><motion.div className={`result-hero playful-card ${commonTeamWon ? "result-good" : ""}`} initial={{ scale: .75, rotate: -5, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 240, damping: 17 }}><CharacterAvatar id={resultAvatar} size="hero" /><span className={`result-status ${commonTeamWon ? "status-mint" : "status-coral"}`}>{commonTeamWon ? <Check size={17} /> : <EyeOff size={17} />} {commonTeamWon ? "DESCOBERTO!" : finalGuessVictory ? "VIROU O JOGO!" : "ESCAPOU!"}</span><p>{eliminatedName}</p><strong>{finalGuessVictory ? "Adivinhou a palavra secreta" : eliminatedImpostor ? "Era um Impersonator" : "Era da turma"}</strong></motion.div><div className="answer-card"><span>A palavra era</span><strong>{session.entry.word}</strong><small><Lightbulb size={14} /> Dica: {session.entry.hint}</small></div><p className="result-message">{commonTeamWon ? "A turma mandou bem e encontrou o impostor!" : finalGuessVictory ? "O Impersonator acertou e virou o jogo." : "O Impersonator conseguiu se misturar."}</p><div className="result-actions"><button className="button button-primary" onClick={onScore}><Trophy size={20} /> Ver placar <ArrowRight size={20} /></button><button className="text-button" onClick={onFinish}>Encerrar partida</button></div></GameFrame>;
}

function Scoreboard({ session, onClose }: { session: Session; onClose: () => void }) {
  const ranking = session.players.map((name, index) => ({ name, score: session.scores[index], index })).sort((a, b) => b.score.points - a.score.points);
  return <main className="page-shell game-shell scoreboard-shell"><header className="game-header"><span className="round-pill">PARTIDA FINALIZADA</span><span className="game-category">Placar final</span></header><section className="scoreboard-hero"><span className="heading-icon heading-icon-yellow"><Trophy size={28} /></span><h1>Placar da turma</h1><p>Quem enganou melhor?</p></section><ol className="score-list">{ranking.map((item, rank) => <motion.li className={`score-row ${rank === 0 ? "score-leader" : ""}`} initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: rank * .07 }} key={item.index}><span className="score-rank">{rank === 0 ? <Crown size={22} fill="currentColor" /> : rank + 1}</span><CharacterAvatar id={session.avatars[item.index]} size="sm" /><span><strong>{item.name}</strong><small>{item.score.commonWins} vitória turma · {item.score.impostorWins} Impersonator</small></span><b>{item.score.points}<small>PTS</small></b></motion.li>)}</ol><button className="button button-primary full-button" onClick={onClose}>Nova partida <ArrowRight size={20} /></button></main>;
}
