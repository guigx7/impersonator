"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Portrait } from "@/components/ui/portrait";
import { StageSlot, useScene } from "@/components/ui/screen";
import { useCalm, useTall } from "@/components/stage/stage-root";
import { crowd, crowdFraming } from "@/lib/formation";
import { accuse, castSecretVote, finishGuess, finishSuspense, type Session } from "@/lib/game";
import { sfx } from "@/lib/sfx";
import type { Scene, Tone } from "@/store/stage";
import { useTable } from "@/store/table";

/** Fila de suspeitos: dá para tocar no boneco ou no nome. */
function Lineup({ session, candidates, heading, detail, action, tone, onConfirm }: {
  session: Session;
  candidates: number[];
  heading: string;
  detail: string;
  action: (name: string) => string;
  tone: Tone;
  onConfirm: (player: number) => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const { avatars } = session;
  const tall = useTall();

  useScene(useMemo<Scene>(() => {
    const spots = crowd(candidates.length, tall);
    return {
      tone,
      framing: crowdFraming(candidates.length, tall),
      actors: candidates.map((player, index) => ({
        ...spots[index],
        z: spots[index].z + (player === selected ? 0.9 : 0),
        scale: selected === null ? 1 : player === selected ? 1.15 : 0.86,
        id: avatars[player],
        onPoke: () => { sfx.pop(); setSelected(player); },
      })),
    };
  }, [avatars, candidates, selected, tall, tone]));

  return (
    <>
      <div className="upper"><h1>{heading}</h1><p>{detail}</p></div>
      <StageSlot />
      <div className="lower">
        <div className="people people-scroll" role="group" aria-label="Suspeitos">
          {candidates.map((player) => (
            <button key={player} type="button" className="person" aria-pressed={selected === player} onClick={() => { sfx.pop(); setSelected(player); }}>
              <Portrait id={avatars[player]} size={56} /><span>{session.players[player]}</span>
            </button>
          ))}
        </div>
        <button className="button button-main" type="button" disabled={selected === null} onClick={() => { if (selected !== null) onConfirm(selected); }}>
          {selected === null ? "Escolha um suspeito" : action(session.players[selected])}
        </button>
      </div>
    </>
  );
}

export function GroupVote({ session }: { session: Session }) {
  const setSession = useTable((state) => state.setSession);
  const everyone = useMemo(() => session.players.map((_, index) => index), [session.players]);
  const tied = session.phase === "tieBreak";
  return (
    <Lineup
      session={session}
      candidates={tied ? session.tied : everyone}
      tone={tied ? "pink" : "lilac"}
      heading={tied ? "Deu empate!" : "Quem usa o disfarce?"}
      detail={tied ? "Decidam em voz alta entre os mais votados." : "Combinem em voz alta e apontem uma pessoa."}
      action={(name) => `Acusar ${name}`}
      onConfirm={(player) => setSession((current) => accuse(current, player))}
    />
  );
}

export function SecretVote({ session }: { session: Session }) {
  const voter = session.votes.length;
  // A chave por votante garante que ninguém veja a escolha anterior.
  return <Ballot key={voter} session={session} voter={voter} />;
}

function Ballot({ session, voter }: { session: Session; voter: number }) {
  const setSession = useTable((state) => state.setSession);
  const [ready, setReady] = useState(false);
  const candidates = useMemo(() => session.players.map((_, index) => index).filter((index) => index !== voter), [session.players, voter]);
  const name = session.players[voter];
  if (!ready) return <HandOver name={name} avatar={session.avatars[voter]} turn={voter} onReady={() => { sfx.pop(); setReady(true); }} />;
  return (
    <Lineup
      session={session}
      candidates={candidates}
      tone="lilac"
      heading={`${name}, quem usa o disfarce?`}
      detail="Só você vê este voto."
      action={(target) => `Votar em ${target}`}
      onConfirm={(target) => { sfx.flip(); setSession((current) => castSecretVote(current, target)); }}
    />
  );
}

function HandOver({ name, avatar, turn, onReady }: { name: string; avatar: string; turn: number; onReady: () => void }) {
  useScene(useMemo<Scene>(() => ({
    tone: turn % 2 === 0 ? "sky" : "mango",
    framing: { width: 3.4, height: 3, lookY: 1.15, tilt: 0.1 },
    actors: [{ id: avatar, x: 0, z: 0 }],
  }), [avatar, turn]));
  return (
    <>
      <div className="upper"><h1>Passe para {name}</h1><p>Voto secreto: ninguém espia a tela.</p></div>
      <StageSlot />
      <div className="lower"><button className="button button-main" type="button" onClick={onReady}>Cheguei, quero votar</button></div>
    </>
  );
}

export function Suspense({ session }: { session: Session }) {
  const setSession = useTable((state) => state.setSession);
  const calm = useCalm();
  const accused = session.eliminated ?? 0;
  const avatar = session.avatars[accused];
  const seconds = calm ? 1.6 : 3.4;

  useEffect(() => {
    sfx.drumroll(seconds - 0.2);
    const timer = window.setTimeout(() => setSession(finishSuspense), seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [seconds, setSession]);

  useScene(useMemo<Scene>(() => ({
    tone: "night",
    framing: { width: 3.6, height: 3.4, lookY: 1.25, tilt: 0.12 },
    spotlight: true,
    actors: [{ id: avatar, x: 0, z: 0, mood: "spin" }],
  }), [avatar]));

  return (
    <>
      <div className="upper" role="status">
        <h1 className="shout">{session.players[accused]}</h1>
        <AnimatePresence>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>usava o disfarce esse tempo todo?</motion.p>
        </AnimatePresence>
      </div>
      <StageSlot />
      <div className="lower" />
    </>
  );
}

export function LastChance({ session }: { session: Session }) {
  const setSession = useTable((state) => state.setSession);
  const accused = session.eliminated ?? 0;
  const avatar = session.avatars[accused];
  useEffect(() => sfx.caught(), []);
  useScene(useMemo<Scene>(() => ({
    tone: "pink",
    framing: { width: 2.9, height: 3, lookY: 1.15, tilt: 0.1 },
    actors: [{ id: avatar, x: 0, z: 0, disguised: true, mood: "sneak" }],
  }), [avatar]));
  return (
    <>
      <div className="upper" role="status">
        <h1>{session.players[accused]} era Impersonator!</h1>
        <p>Última chance: diga em voz alta qual era a palavra. Se acertar, rouba a vitória.</p>
      </div>
      <StageSlot />
      <div className="lower">
        <div className="button-row">
          <button className="button button-soft" type="button" onClick={() => setSession((current) => finishGuess(current, false))}>Errou</button>
          <button className="button button-main" type="button" onClick={() => setSession((current) => finishGuess(current, true))}>Acertou</button>
        </div>
      </div>
    </>
  );
}
