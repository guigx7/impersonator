"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { Playing, TimeUp } from "@/components/game/playing";
import { Result, Scoreboard } from "@/components/game/result";
import { Reveal } from "@/components/game/reveal";
import { GroupVote, LastChance, SecretVote, Suspense } from "@/components/game/voting";
import { Dialog } from "@/components/ui/controls";
import { StageSlot, useScene } from "@/components/ui/screen";
import { confirmReveal, type Session } from "@/lib/game";
import { sfx } from "@/lib/sfx";
import type { Scene } from "@/store/stage";
import { useTable } from "@/store/table";

export function GameScreen() {
  const router = useRouter();
  const { hydrated, session, leaveGame } = useTable();
  const [leaving, setLeaving] = useState(false);

  if (!hydrated) return <main className="screen solo" aria-busy="true"><span /><StageSlot /></main>;
  if (!session) return <NoGame />;

  const withSheet = session.phase === "result" || session.phase === "scoreboard";
  return (
    <main className={`screen ${withSheet ? "split" : "solo"}`}>
      <header className="topbar">
        <button className="round-button" type="button" onClick={() => setLeaving(true)} aria-label="Sair da partida"><X size={22} strokeWidth={2.8} /></button>
        <Progress session={session} />
        <span className="topbar-spacer" />
      </header>
      <PhaseView session={session} onExit={() => { leaveGame(); router.push("/"); }} />
      <Dialog open={leaving} onClose={() => setLeaving(false)} title="Sair da partida?">
        <p>Você pode voltar depois por “Continuar partida”. Encerrar apaga o placar.</p>
        <div className="stack">
          <button className="button button-main" type="button" onClick={() => setLeaving(false)}>Continuar jogando</button>
          <button className="button button-soft" type="button" onClick={() => router.push("/")}>Sair e guardar</button>
          <button className="button button-danger" type="button" onClick={() => { leaveGame(); router.push("/"); }}>Encerrar partida</button>
        </div>
      </Dialog>
    </main>
  );
}

function Progress({ session }: { session: Session }) {
  const total = session.players.length;
  const current = session.phase === "reveal" ? session.revealIndex
    : session.phase === "voting" && session.settings.votingMode === "secret" ? session.votes.length
      : null;
  if (current === null) return <span className="round-label">Rodada {session.round}</span>;
  return (
    <div className="dots" role="img" aria-label={`Jogador ${current + 1} de ${total}`}>
      {session.players.map((_, index) => <i key={index} data-on={index <= current || undefined} />)}
    </div>
  );
}

function PhaseView({ session, onExit }: { session: Session; onExit: () => void }) {
  const setSession = useTable((state) => state.setSession);
  const [forgot, setForgot] = useState<number | null>(null);

  switch (session.phase) {
    case "reveal": {
      const next = session.players[session.revealIndex + 1];
      const name = session.players[session.revealIndex];
      return (
        <Reveal
          key={`${session.round}-${session.revealIndex}`}
          session={session}
          player={session.revealIndex}
          heading={session.revealIndex === 0 ? `Começa com ${name}` : `Passe para ${name}`}
          done={next ? `Passar para ${next}` : "Começar a conversa"}
          onDone={() => { sfx.pop(); setSession((current) => confirmReveal(current, Date.now())); }}
        />
      );
    }
    case "playing":
      return forgot === null
        ? <Playing session={session} onForgot={setForgot} />
        : <Reveal key={`forgot-${forgot}`} session={session} player={forgot} heading={`Só para ${session.players[forgot]}`} done="Voltar para a conversa" onDone={() => setForgot(null)} />;
    case "timeUp":
      return <TimeUp session={session} />;
    case "voting":
      return session.settings.votingMode === "secret" ? <SecretVote session={session} /> : <GroupVote key="vote" session={session} />;
    case "tieBreak":
      return <GroupVote key="tie" session={session} />;
    case "suspense":
      return <Suspense session={session} />;
    case "impostorGuess":
      return <LastChance session={session} />;
    case "result":
      return <Result session={session} />;
    case "scoreboard":
      return <Scoreboard session={session} onExit={onExit} />;
  }
}

function NoGame() {
  useScene(useMemo<Scene>(() => ({
    tone: "sky",
    framing: { width: 3.6, height: 3, lookY: 1.1, tilt: 0.12 },
    actors: [{ id: "mimi", x: 0, z: 0, mood: "sad" }],
  }), []));
  return (
    <main className="screen solo">
      <span />
      <StageSlot />
      <div className="lower">
        <h1>Nenhuma partida aberta</h1>
        <p>Monte a turma para distribuir as cartas.</p>
        <Link className="button button-main" href="/jogar">Montar a turma</Link>
      </div>
    </main>
  );
}
