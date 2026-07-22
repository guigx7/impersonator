"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Clock3, Crown, EyeOff, FastForward, Lightbulb, Pause, Play, RefreshCw, Trophy, Users, Vote, X } from "lucide-react";
import { motion } from "motion/react";
import { CharacterAvatar } from "@/components/character-avatar";
import { SwipeReveal } from "@/components/swipe-reveal";
import { normalizeCharacterIds } from "@/lib/characters";
import { drawAvailableWord } from "@/lib/words";
import { getCategory, SecretEntry } from "@/lib/word-bank";
import { shuffle } from "@/lib/random";

const GAME_KEY = "impersonator:game:v1";
const PLAYERS_KEY = "impersonator:players:v1";
const AVATARS_KEY = "impersonator:player-avatars:v1";
const CATEGORIES_KEY = "impersonator:categories:v1";
const SETTINGS_KEY = "impersonator:settings:v1";

type Phase = "reveal" | "clueOrder" | "discussion" | "voting" | "tieBreak" | "impostorGuess" | "result" | "scoreboard";
type Settings = { impostors: number; rounds: number | "unlimited"; timer: number; randomOrder: boolean; finalGuess: boolean };
type Score = { points: number; commonWins: number; impostorWins: number; timesImpostor: number };
type Session = { phase: Phase; players: string[]; avatars: string[]; categoryIds: string[]; settings: Settings; round: number; usedWordIds: string[]; entry: SecretEntry; impostors: number[]; revealIndex: number; clueOrder: number[]; clueIndex: number; timer: number; timerRunning: boolean; votes: Record<number, number>; selectedVote: number | null; tiedPlayers: number[]; eliminated: number | null; finalGuessCorrect: boolean | null; scores: Score[]; error?: string };

function storage<T>(key: string, fallback: T): T { try { const parsed: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null"); return parsed === null ? fallback : parsed as T; } catch { return fallback; } }
function emptyScores(count: number): Score[] { return Array.from({ length: count }, () => ({ points: 0, commonWins: 0, impostorWins: 0, timesImpostor: 0 })); }
function createRound(base: Omit<Session, "phase" | "entry" | "impostors" | "revealIndex" | "clueOrder" | "clueIndex" | "timer" | "timerRunning" | "votes" | "selectedVote" | "tiedPlayers" | "eliminated" | "finalGuessCorrect">): Session | null {
  const drawn = drawAvailableWord(base.categoryIds as never[], base.usedWordIds);
  if (drawn.status === "exhausted") return null;
  const entry = drawn.entry;
  const impostors = shuffle(Array.from({ length: base.players.length }, (_, index) => index)).slice(0, base.settings.impostors).sort((a, b) => a - b);
  const clueOrder = base.settings.randomOrder ? shuffle(Array.from({ length: base.players.length }, (_, index) => index)) : Array.from({ length: base.players.length }, (_, index) => index);
  return { ...base, phase: "reveal", entry, impostors, revealIndex: 0, clueOrder, clueIndex: 0, timer: base.settings.timer, timerRunning: false, votes: {}, selectedVote: null, tiedPlayers: [], eliminated: null, finalGuessCorrect: null, usedWordIds: [...base.usedWordIds, entry.id] };
}

function getInitialSession() {
  const players = storage<string[]>(PLAYERS_KEY, []);
  const avatars = normalizeCharacterIds(players.length, storage<unknown>(AVATARS_KEY, []));
  const categoryIds = storage<string[]>(CATEGORIES_KEY, []);
  const settings = storage<Settings>(SETTINGS_KEY, { impostors: 1, rounds: 3, timer: 60, randomOrder: true, finalGuess: true });
  if (players.length < 3 || categoryIds.length === 0) return null;
  return createRound({ players, avatars, categoryIds, settings, round: 1, usedWordIds: [], scores: emptyScores(players.length) });
}

export function GameSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const restore = window.setTimeout(() => { const saved = storage<Session | null>(GAME_KEY, null); const restored = saved?.entry && saved.players?.length >= 3 ? { ...saved, avatars: normalizeCharacterIds(saved.players.length, saved.avatars ?? storage<unknown>(AVATARS_KEY, [])) } : getInitialSession(); setSession(restored); setLoaded(true); }, 0);
    return () => window.clearTimeout(restore);
  }, []);

  useEffect(() => { if (loaded && session) window.localStorage.setItem(GAME_KEY, JSON.stringify(session)); }, [loaded, session]);

  const discussionActive = session?.phase === "discussion";
  const discussionRunning = session?.timerRunning ?? false;
  const discussionTimer = session?.timer ?? 0;
  useEffect(() => {
    if (!discussionActive || !discussionRunning || discussionTimer <= 0) return;
    const timer = window.setInterval(() => setSession((current) => current ? { ...current, timer: Math.max(0, current.timer - 1), timerRunning: current.timer > 1 } : current), 1000);
    return () => window.clearInterval(timer);
  }, [discussionActive, discussionRunning, discussionTimer]);

  const currentPlayer = session?.phase === "reveal" ? session.players[session.revealIndex] : undefined;
  const currentCluePlayer = session?.phase === "clueOrder" ? session.players[session.clueOrder[session.clueIndex]] : undefined;
  const category = session ? getCategory(session.entry.categoryId as never) : undefined;
  const isCurrentImpostor = session ? session.impostors.includes(session.revealIndex) : false;
  const roundLimitReached = session?.settings.rounds !== "unlimited" && session ? session.round >= session.settings.rounds : false;

  function update(next: Partial<Session>) { setSession((current) => current ? { ...current, ...next } : current); }

  function confirmReveal() {
    if (!session) return;
    if (session.revealIndex < session.players.length - 1) update({ phase: "reveal", revealIndex: session.revealIndex + 1 });
    else update({ phase: "clueOrder", clueIndex: 0 });
  }

  function advanceClue() { if (!session) return; if (session.clueIndex >= session.clueOrder.length - 1) update({ phase: session.settings.timer > 0 ? "discussion" : "voting", timerRunning: false }); else update({ clueIndex: session.clueIndex + 1 }); }
  function resetTimer() { if (session) update({ timer: session.settings.timer, timerRunning: false }); }
  function beginDiscussion() { if (session) setSession({ ...session, timerRunning: true }); }

  function setVote(playerIndex: number, amount: number) { if (session) setSession({ ...session, votes: { ...session.votes, [playerIndex]: Math.max(0, (session.votes[playerIndex] ?? 0) + amount) }, selectedVote: null }); }
  function finishVoting() {
    if (!session) return;
    const entries = Object.entries(session.votes).map(([player, votes]) => [Number(player), votes] as const).filter(([, votes]) => votes > 0);
    if (entries.length === 0) { update({ eliminated: null, phase: "result", timerRunning: false }); return; }
    const highest = Math.max(...entries.map(([, votes]) => votes));
    const tied = entries.filter(([, votes]) => votes === highest).map(([player]) => player);
    if (tied.length > 1) update({ tiedPlayers: tied, phase: "tieBreak", timerRunning: false }); else resolveElimination(tied[0]);
  }
  function resolveElimination(playerIndex: number | null) { if (!session) return; const isImpostor = playerIndex !== null && session.impostors.includes(playerIndex); if (isImpostor && session.settings.finalGuess) update({ eliminated: playerIndex, phase: "impostorGuess", timerRunning: false }); else updateScores(playerIndex, false); }
  function updateScores(eliminated: number | null, finalGuessCorrect: boolean) {
    if (!session) return;
    const eliminatedImpostor = eliminated !== null && session.impostors.includes(eliminated);
    const scores = session.scores.map((score, index) => {
      if (eliminatedImpostor) return index === eliminated && finalGuessCorrect ? { ...score, points: score.points + 1, impostorWins: score.impostorWins + 1 } : { ...score, points: score.points + 1, commonWins: score.commonWins + 1 };
      if (!eliminatedImpostor && session.impostors.includes(index)) return { ...score, points: score.points + 2, impostorWins: score.impostorWins + 1 };
      return score;
    });
    update({ eliminated, finalGuessCorrect, scores, phase: "result", timerRunning: false });
  }
  function nextRound() {
    if (!session) return;
    if (roundLimitReached) { update({ phase: "scoreboard" }); return; }
    const next = createRound({ players: session.players, avatars: session.avatars, categoryIds: session.categoryIds, settings: session.settings, round: session.round + 1, usedWordIds: session.usedWordIds, scores: session.scores });
    if (!next) { setError("As palavras das categorias escolhidas foram esgotadas. Reinicie o histórico para continuar."); return; }
    setError(""); setSession(next);
  }

  if (!loaded) return <div className="game-loading"><motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}><RefreshCw size={32} /></motion.div><strong>Embaralhando a rodada…</strong></div>;
  if (!session) return <div className="game-loading"><CharacterAvatar id="mimi" size="lg" decorative /><p>Não foi possível restaurar esta partida.</p><Link className="button button-primary" href="/jogar">Montar a turma</Link></div>;

  if (session.phase === "reveal") return <main className="page-shell game-shell reveal-page"><header className="game-header"><span className="round-pill">RODADA {session.round}{session.settings.rounds !== "unlimited" ? ` / ${session.settings.rounds}` : ""}</span><span className="game-category">{category?.name}</span></header><SwipeReveal playerName={currentPlayer ?? "Jogador"} avatarId={session.avatars[session.revealIndex]} category={category?.name} isImpostor={isCurrentImpostor} word={session.entry.word} hint={session.entry.hint} onConfirm={confirmReveal} /></main>;
  if (session.phase === "clueOrder") { const playerIndex = session.clueOrder[session.clueIndex]; return <GameFrame session={session} category={category?.name} title="Hora das pistas!"><motion.div className="clue-card playful-card" key={playerIndex} initial={{ scale: .88, y: 25, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 280, damping: 20 }}><span className="clue-progress">PISTA {session.clueIndex + 1} DE {session.players.length}</span><CharacterAvatar id={session.avatars[playerIndex]} size="hero" /><h2>{currentCluePlayer}, é sua vez!</h2><p><Lightbulb size={18} /> Diga uma palavra relacionada sem entregar a resposta.</p><button className="button button-primary" onClick={advanceClue}>{session.clueIndex === session.players.length - 1 ? "Começar discussão" : "Próximo jogador"} <ArrowRight size={20} strokeWidth={3} /></button><button className="text-button" onClick={advanceClue}><FastForward size={16} /> Pular jogador</button></motion.div></GameFrame>; }
  if (session.phase === "discussion") return <Discussion session={session} category={category?.name} onStart={beginDiscussion} onPause={() => update({ timerRunning: false })} onReset={resetTimer} onVote={() => update({ phase: "voting", timerRunning: false })} />;
  if (session.phase === "voting" || session.phase === "tieBreak") return <Voting session={session} category={category?.name} onVote={setVote} onFinish={session.phase === "tieBreak" ? () => resolveElimination(session.selectedVote) : finishVoting} onNoElimination={() => update({ eliminated: null, phase: "result", timerRunning: false })} onSelect={(index) => setSession({ ...session, selectedVote: index })} />;
  if (session.phase === "impostorGuess") { const eliminated = session.eliminated ?? 0; return <GameFrame session={session} category={category?.name} title="Última chance!"><motion.div className="guess-card playful-card" initial={{ rotate: -2, scale: .9, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }}><CharacterAvatar id={session.avatars[eliminated]} size="hero" /><span className="role-sticker role-impostor"><EyeOff size={15} /> IMPERSONATOR</span><h2>{session.players[eliminated]} pode virar o jogo!</h2><p>Fale a resposta em voz alta. A turma registra o resultado.</p><div className="guess-actions"><button className="button button-coral" onClick={() => updateScores(session.eliminated, false)}><X size={20} /> Errou</button><button className="button button-mint" onClick={() => updateScores(session.eliminated, true)}><Check size={20} /> Acertou</button></div></motion.div></GameFrame>; }
  if (session.phase === "scoreboard") return <Scoreboard session={session} onClose={() => { window.localStorage.removeItem(GAME_KEY); window.location.href = "/"; }} />;
  return <Result session={session} category={category?.name} onNext={nextRound} onScore={() => update({ phase: "scoreboard" })} onFinish={() => { window.localStorage.removeItem(GAME_KEY); window.location.href = "/"; }} error={error} />;
}

function GameFrame({ session, category, title, children }: { session: Session; category?: string; title: string; children: React.ReactNode }) {
  return <main className="page-shell game-shell"><header className="game-header"><span className="round-pill">RODADA {session.round}{session.settings.rounds !== "unlimited" ? ` / ${session.settings.rounds}` : ""}</span><span className="game-category">{category}</span></header><section className="game-heading"><h1>{title}</h1></section>{children}</main>;
}

function Discussion({ session, category, onStart, onPause, onReset, onVote }: { session: Session; category?: string; onStart: () => void; onPause: () => void; onReset: () => void; onVote: () => void }) {
  const urgent = session.timer > 0 && session.timer <= 10;
  return <GameFrame session={session} category={category} title="Hora do debate!"><motion.div className={`timer-card playful-card ${urgent ? "timer-urgent" : ""}`} aria-live="polite" animate={urgent ? { scale: [1, 1.025, 1] } : {}} transition={{ repeat: urgent ? Infinity : 0, duration: .8 }}><span><Clock3 size={18} /> {session.timer > 0 ? "TEMPO RESTANTE" : "SEM CRONÔMETRO"}</span><strong>{session.timer > 0 ? `${String(Math.floor(session.timer / 60)).padStart(2, "0")}:${String(session.timer % 60).padStart(2, "0")}` : "∞"}</strong><div className="timer-actions">{session.settings.timer > 0 && <>{session.timerRunning ? <button className="button button-coral" onClick={onPause}><Pause size={19} fill="currentColor" /> Pausar</button> : <button className="button button-mint" onClick={onStart}><Play size={19} fill="currentColor" /> Iniciar</button>}<button className="text-button" onClick={onReset}><RefreshCw size={15} /> Reiniciar</button></>}</div></motion.div><div className="discussion-copy"><Users size={25} /><p>Conversem sobre as pistas.<br /><strong>Quem está improvisando?</strong></p></div><button className="button button-primary full-button" onClick={onVote}><Vote size={20} /> Ir para votação <ArrowRight size={20} strokeWidth={3} /></button></GameFrame>;
}

function Voting({ session, category, onVote, onFinish, onNoElimination, onSelect }: { session: Session; category?: string; onVote: (index: number, amount: number) => void; onFinish: () => void; onNoElimination: () => void; onSelect: (index: number) => void }) {
  const isTie = session.phase === "tieBreak";
  const candidates = isTie ? session.tiedPlayers : session.players.map((_, index) => index);
  return <GameFrame session={session} category={category} title={isTie ? "Deu empate!" : "Quem é o suspeito?"}><p className="voting-instruction">{isTie ? "A turma precisa escolher entre os mais votados." : "Toque em um personagem para adicionar um voto."}</p><div className="vote-list">{candidates.map((index) => <motion.button whileTap={{ scale: .96 }} className={`vote-row ${session.selectedVote === index ? "vote-selected" : ""}`} type="button" key={index} onClick={() => isTie ? onSelect(index) : onVote(index, 1)}><CharacterAvatar id={session.avatars[index]} size="sm" /><span className="vote-player"><small>JOGADOR {index + 1}</small><strong>{session.players[index]}</strong></span>{!isTie ? <b className="vote-count">{session.votes[index] ?? 0}</b> : <span className="vote-radio">{session.selectedVote === index && <Check size={17} />}</span>}</motion.button>)}</div><button className="button button-primary full-button" disabled={isTie && session.selectedVote === null} onClick={onFinish}><Vote size={20} /> {isTie ? "Confirmar desempate" : "Encerrar votação"} <ArrowRight size={20} /></button><button className="text-button no-elimination" onClick={onNoElimination}>Encerrar sem eliminação</button></GameFrame>;
}

function Result({ session, category, onNext, onScore, onFinish, error }: { session: Session; category?: string; onNext: () => void; onScore: () => void; onFinish: () => void; error: string }) {
  const eliminatedName = session.eliminated === null ? "Ninguém foi eliminado" : session.players[session.eliminated];
  const eliminatedImpostor = session.eliminated !== null && session.impostors.includes(session.eliminated);
  const resultAvatar = session.eliminated === null ? "mimi" : session.avatars[session.eliminated];
  return <GameFrame session={session} category={category} title="Resultado!"><div className="confetti-burst" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div><motion.div className={`result-hero playful-card ${eliminatedImpostor ? "result-good" : ""}`} initial={{ scale: .75, rotate: -5, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 240, damping: 17 }}><CharacterAvatar id={resultAvatar} size="hero" /><span className={`result-status ${eliminatedImpostor ? "status-mint" : "status-coral"}`}>{eliminatedImpostor ? <Check size={17} /> : <EyeOff size={17} />} {eliminatedImpostor ? "DESCOBERTO!" : "ESCAPOU!"}</span><p>{eliminatedName}</p><strong>{eliminatedImpostor ? "Era um Impersonator" : session.eliminated === null ? "A rodada terminou sem eliminação" : "Era da turma"}</strong></motion.div><div className="answer-card"><span>A palavra era</span><strong>{session.entry.word}</strong><small><Lightbulb size={14} /> Dica: {session.entry.hint}</small></div><p className="result-message">{eliminatedImpostor ? "A turma mandou bem e encontrou o impostor!" : "O Impersonator conseguiu se misturar."}</p>{error && <p className="form-error" role="alert">! {error}</p>}<div className="result-actions"><button className="button button-primary" onClick={onNext}>{session.settings.rounds === "unlimited" || session.round < session.settings.rounds ? "Próxima rodada" : "Ver placar"} <ArrowRight size={20} /></button><button className="button button-yellow" onClick={onScore}><Trophy size={20} /> Ver placar</button><button className="text-button" onClick={onFinish}>Encerrar partida</button></div></GameFrame>;
}

function Scoreboard({ session, onClose }: { session: Session; onClose: () => void }) {
  const ranking = session.players.map((name, index) => ({ name, score: session.scores[index], index })).sort((a, b) => b.score.points - a.score.points);
  return <main className="page-shell game-shell scoreboard-shell"><header className="game-header"><span className="round-pill">FIM DA PARTIDA</span><span className="game-category">{session.round} rodadas</span></header><section className="scoreboard-hero"><span className="heading-icon heading-icon-yellow"><Trophy size={28} /></span><h1>Placar da turma</h1><p>Quem enganou melhor?</p></section><ol className="score-list">{ranking.map((item, rank) => <motion.li className={`score-row ${rank === 0 ? "score-leader" : ""}`} initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: rank * .07 }} key={item.index}><span className="score-rank">{rank === 0 ? <Crown size={22} fill="currentColor" /> : rank + 1}</span><CharacterAvatar id={session.avatars[item.index]} size="sm" /><span><strong>{item.name}</strong><small>{item.score.commonWins} vitórias turma · {item.score.impostorWins} Impersonator</small></span><b>{item.score.points}<small>PTS</small></b></motion.li>)}</ol><button className="button button-primary full-button" onClick={onClose}>Jogar de novo <ArrowRight size={20} /></button></main>;
}
