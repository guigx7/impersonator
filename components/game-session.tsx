"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { drawAvailableWord } from "@/lib/words";
import { getCategory, SecretEntry } from "@/lib/word-bank";
import { shuffle } from "@/lib/random";

const GAME_KEY = "impersonator:game:v1";
const PLAYERS_KEY = "impersonator:players:v1";
const CATEGORIES_KEY = "impersonator:categories:v1";
const SETTINGS_KEY = "impersonator:settings:v1";

type Phase = "passDevice" | "reveal" | "clueOrder" | "discussion" | "voting" | "tieBreak" | "impostorGuess" | "result" | "scoreboard";
type Settings = { impostors: number; rounds: number | "unlimited"; timer: number; randomOrder: boolean; finalGuess: boolean };
type Score = { points: number; commonWins: number; impostorWins: number; timesImpostor: number };
type Session = { phase: Phase; players: string[]; categoryIds: string[]; settings: Settings; round: number; usedWordIds: string[]; entry: SecretEntry; impostors: number[]; revealIndex: number; clueOrder: number[]; clueIndex: number; timer: number; timerRunning: boolean; votes: Record<number, number>; selectedVote: number | null; tiedPlayers: number[]; eliminated: number | null; finalGuessCorrect: boolean | null; scores: Score[]; error?: string };

function storage<T>(key: string, fallback: T): T { try { const parsed: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null"); return parsed === null ? fallback : parsed as T; } catch { return fallback; } }
function emptyScores(count: number): Score[] { return Array.from({ length: count }, () => ({ points: 0, commonWins: 0, impostorWins: 0, timesImpostor: 0 })); }
function createRound(base: Omit<Session, "phase" | "entry" | "impostors" | "revealIndex" | "clueOrder" | "clueIndex" | "timer" | "timerRunning" | "votes" | "selectedVote" | "tiedPlayers" | "eliminated" | "finalGuessCorrect">): Session | null {
  const drawn = drawAvailableWord(base.categoryIds as never[], base.usedWordIds);
  if (drawn.status === "exhausted") return null;
  const entry = drawn.entry;
  const impostors = shuffle(Array.from({ length: base.players.length }, (_, index) => index)).slice(0, base.settings.impostors).sort((a, b) => a - b);
  const clueOrder = base.settings.randomOrder ? shuffle(Array.from({ length: base.players.length }, (_, index) => index)) : Array.from({ length: base.players.length }, (_, index) => index);
  return { ...base, phase: "passDevice", entry, impostors, revealIndex: 0, clueOrder, clueIndex: 0, timer: base.settings.timer, timerRunning: false, votes: {}, selectedVote: null, tiedPlayers: [], eliminated: null, finalGuessCorrect: null, usedWordIds: [...base.usedWordIds, entry.id] };
}

function getInitialSession() {
  const players = storage<string[]>(PLAYERS_KEY, []);
  const categoryIds = storage<string[]>(CATEGORIES_KEY, []);
  const settings = storage<Settings>(SETTINGS_KEY, { impostors: 1, rounds: 3, timer: 60, randomOrder: true, finalGuess: true });
  if (players.length < 3 || categoryIds.length === 0) return null;
  return createRound({ players, categoryIds, settings, round: 1, usedWordIds: [], scores: emptyScores(players.length) });
}

export function GameSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [privateVisible, setPrivateVisible] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const restore = window.setTimeout(() => { const saved = storage<Session | null>(GAME_KEY, null); setSession(saved?.entry && saved.players?.length >= 3 ? saved : getInitialSession()); setLoaded(true); }, 0);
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

  const currentPlayer = session?.phase === "passDevice" || session?.phase === "reveal" ? session.players[session.revealIndex] : undefined;
  const currentCluePlayer = session?.phase === "clueOrder" ? session.players[session.clueOrder[session.clueIndex]] : undefined;
  const category = session ? getCategory(session.entry.categoryId as never) : undefined;
  const isCurrentImpostor = session ? session.impostors.includes(session.revealIndex) : false;
  const roundLimitReached = session?.settings.rounds !== "unlimited" && session ? session.round >= session.settings.rounds : false;

  function update(next: Partial<Session>) { setPrivateVisible(false); setSession((current) => current ? { ...current, ...next } : current); }

  function confirmReveal() {
    if (!session) return;
    if (session.revealIndex < session.players.length - 1) update({ phase: "passDevice", revealIndex: session.revealIndex + 1 });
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
    const next = createRound({ players: session.players, categoryIds: session.categoryIds, settings: session.settings, round: session.round + 1, usedWordIds: session.usedWordIds, scores: session.scores });
    if (!next) { setError("As palavras das categorias escolhidas foram esgotadas. Reinicie o histórico para continuar."); return; }
    setError(""); setSession(next);
  }

  if (!loaded) return <div className="game-loading">Preparando a rodada…</div>;
  if (!session) return <div className="game-loading"><p>Não foi possível restaurar esta partida.</p><Link className="button button-primary" href="/jogar">Configurar jogadores</Link></div>;

  if (session.phase === "passDevice") return <GameFrame session={session} category={category?.name} title={`Passe o celular para ${currentPlayer}`}><div className="pass-card"><span className="pass-icon" aria-hidden="true">◌</span><p>Todos os outros devem desviar o olhar.</p><button className="button button-primary" onClick={() => update({ phase: "reveal" })}>Estou com o celular <span>→</span></button></div></GameFrame>;
  if (session.phase === "reveal") return <GameFrame session={session} category={category?.name} title={currentPlayer ?? "Jogador"}><div className={`secret-card ${privateVisible ? "secret-open" : ""}`}>{privateVisible ? <><p className="eyebrow">SEU PAPEL</p><h2>{isCurrentImpostor ? "Você é o Impersonator" : "Você é jogador comum"}</h2>{isCurrentImpostor ? <><span className="role-badge role-impostor">IMPOSTOR</span><p className="secret-label">Sua dica</p><strong className="secret-word">{session.entry.hint}</strong><p>Use a dica e observe as pistas para se misturar.</p></> : <><span className="role-badge role-common">COMUM</span><p className="secret-label">A palavra secreta</p><strong className="secret-word">{session.entry.word}</strong><p>Pense em uma pista relacionada, mas não óbvia.</p></>}<button className="button button-secondary" onClick={() => setPrivateVisible(false)}>Esconder novamente</button></> : <><span className="lock-icon" aria-hidden="true">⌾</span><h2>Toque para revelar</h2><p>Ninguém mais deve olhar para a tela.</p><button className="button button-primary" onClick={() => setPrivateVisible(true)}>Revelar meu papel</button></>}</div><button className="button button-secondary reveal-confirm" disabled={!privateVisible} onClick={confirmReveal}>Entendi meu papel <span>→</span></button></GameFrame>;
  if (session.phase === "clueOrder") return <GameFrame session={session} category={category?.name} title="Hora das pistas"><div className="clue-card"><span className="clue-progress">{session.clueIndex + 1} de {session.players.length}</span><h2>{currentCluePlayer}, é sua vez</h2><p>Diga uma palavra relacionada sem tornar a resposta evidente.</p><button className="button button-primary" onClick={advanceClue}>{session.clueIndex === session.players.length - 1 ? "Começar discussão" : "Próximo jogador"} <span>→</span></button><button className="text-button" onClick={advanceClue}>Pular jogador</button></div></GameFrame>;
  if (session.phase === "discussion") return <Discussion session={session} category={category?.name} onStart={beginDiscussion} onPause={() => update({ timerRunning: false })} onReset={resetTimer} onVote={() => update({ phase: "voting", timerRunning: false })} />;
  if (session.phase === "voting" || session.phase === "tieBreak") return <Voting session={session} category={category?.name} onVote={setVote} onFinish={session.phase === "tieBreak" ? () => resolveElimination(session.selectedVote) : finishVoting} onNoElimination={() => update({ eliminated: null, phase: "result", timerRunning: false })} onSelect={(index) => setSession({ ...session, selectedVote: index })} />;
  if (session.phase === "impostorGuess") return <GameFrame session={session} category={category?.name} title="Última chance"><div className="guess-card"><span className="role-badge role-impostor">IMPOSTOR ELIMINADO</span><h2>{session.players[session.eliminated ?? 0]} pode tentar adivinhar.</h2><p>O jogador responde verbalmente. O grupo registra o resultado.</p><div className="guess-actions"><button className="button button-secondary" onClick={() => updateScores(session.eliminated, false)}>Errou</button><button className="button button-primary" onClick={() => updateScores(session.eliminated, true)}>Acertou</button></div></div></GameFrame>;
  if (session.phase === "scoreboard") return <Scoreboard session={session} onClose={() => { window.localStorage.removeItem(GAME_KEY); window.location.href = "/"; }} />;
  return <Result session={session} category={category?.name} onNext={nextRound} onScore={() => update({ phase: "scoreboard" })} onFinish={() => { window.localStorage.removeItem(GAME_KEY); window.location.href = "/"; }} error={error} />;
}

function GameFrame({ session, category, title, children }: { session: Session; category?: string; title: string; children: React.ReactNode }) { return <main className="page-shell game-shell"><header className="game-header"><span className="eyebrow">RODADA {session.round}{session.settings.rounds !== "unlimited" ? ` / ${session.settings.rounds}` : ""}</span><span className="game-category">{category}</span></header><section className="game-heading"><h1>{title}</h1></section>{children}</main>; }
function Discussion({ session, category, onStart, onPause, onReset, onVote }: { session: Session; category?: string; onStart: () => void; onPause: () => void; onReset: () => void; onVote: () => void }) { const urgent = session.timer > 0 && session.timer <= 10; return <GameFrame session={session} category={category} title="Discussam"><div className={`timer-card ${urgent ? "timer-urgent" : ""}`} aria-live="polite"><span>{session.timer > 0 ? "TEMPO RESTANTE" : "SEM CRONÔMETRO"}</span><strong>{session.timer > 0 ? `${String(Math.floor(session.timer / 60)).padStart(2, "0")}:${String(session.timer % 60).padStart(2, "0")}` : "∞"}</strong><div className="timer-actions">{session.settings.timer > 0 && <>{session.timerRunning ? <button className="button button-secondary" onClick={onPause}>Pausar</button> : <button className="button button-primary" onClick={onStart}>Iniciar</button>}<button className="text-button" onClick={onReset}>Reiniciar</button></>}</div></div><div className="discussion-copy"><p>Conversem sobre as pistas. Quem parece estar se escondendo?</p></div><button className="button button-primary full-button" onClick={onVote}>Ir para votação <span>→</span></button></GameFrame>; }
function Voting({ session, category, onVote, onFinish, onNoElimination, onSelect }: { session: Session; category?: string; onVote: (index: number, amount: number) => void; onFinish: () => void; onNoElimination: () => void; onSelect: (index: number) => void }) { const isTie = session.phase === "tieBreak"; const candidates = isTie ? session.tiedPlayers : session.players.map((_, index) => index); return <GameFrame session={session} category={category} title={isTie ? "Desempate" : "Quem é o suspeito?"}><p className="voting-instruction">{isTie ? "A votação empatou. Escolham entre os mais votados." : "Registre os votos do grupo sem revelar os papéis."}</p><div className="vote-list">{candidates.map((index) => <button className={`vote-row ${session.selectedVote === index ? "vote-selected" : ""}`} type="button" key={index} onClick={() => isTie ? onSelect(index) : onVote(index, 1)}><span>{session.players[index]}</span>{!isTie && <strong>{session.votes[index] ?? 0}</strong>}{isTie && <span aria-hidden="true">○</span>}</button>)}</div><button className="button button-primary full-button" disabled={isTie && session.selectedVote === null} onClick={onFinish}>{isTie ? "Confirmar desempate" : "Encerrar votação"} <span>→</span></button><button className="text-button no-elimination" onClick={onNoElimination}>Encerrar sem eliminação</button></GameFrame>; }
function Result({ session, category, onNext, onScore, onFinish, error }: { session: Session; category?: string; onNext: () => void; onScore: () => void; onFinish: () => void; error: string }) { const eliminatedName = session.eliminated === null ? "Ninguém foi eliminado" : session.players[session.eliminated]; const eliminatedImpostor = session.eliminated !== null && session.impostors.includes(session.eliminated); return <GameFrame session={session} category={category} title="Resultado"><div className={`result-hero ${eliminatedImpostor ? "result-good" : ""}`}><span aria-hidden="true">{eliminatedImpostor ? "✓" : "!"}</span><p>{eliminatedName}</p><strong>{eliminatedImpostor ? "Era um Impersonator" : session.eliminated === null ? "A rodada terminou sem eliminação" : "Era jogador comum"}</strong></div><div className="answer-card"><span>A palavra era</span><strong>{session.entry.word}</strong><small>Dica do impostor: {session.entry.hint}</small></div><p className="result-message">{eliminatedImpostor ? "A equipe comum encontrou o impostor." : "O impostor conseguiu se misturar."}</p>{error && <p className="form-error" role="alert">⚠ {error}</p>}<div className="result-actions"><button className="button button-primary" onClick={onNext}>{session.settings.rounds === "unlimited" || session.round < session.settings.rounds ? "Próxima rodada" : "Ver placar"} <span>→</span></button><button className="button button-secondary" onClick={onScore}>Ver placar</button><button className="text-button" onClick={onFinish}>Encerrar partida</button></div></GameFrame>; }
function Scoreboard({ session, onClose }: { session: Session; onClose: () => void }) { const ranking = session.players.map((name, index) => ({ name, score: session.scores[index], index })).sort((a, b) => b.score.points - a.score.points); return <main className="page-shell game-shell"><header className="game-header"><span className="eyebrow">FIM DA PARTIDA</span><span className="game-category">{session.round} rodadas</span></header><section className="game-heading"><h1>Placar</h1><p>Quem levou a melhor?</p></section><ol className="score-list">{ranking.map((item, rank) => <li className={`score-row ${rank === 0 ? "score-leader" : ""}`} key={item.index}><span className="score-rank">{rank + 1}</span><span><strong>{item.name}</strong><small>{item.score.commonWins} vitórias comuns · {item.score.impostorWins} vitórias impostor</small></span><b>{item.score.points}</b></li>)}</ol><button className="button button-primary full-button" onClick={onClose}>Encerrar partida <span>→</span></button></main>; }
