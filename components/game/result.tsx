"use client";

import { useEffect, useMemo } from "react";
import { motion } from "motion/react";
import { Portrait } from "@/components/ui/portrait";
import { Sheet, StageSlot, useScene } from "@/components/ui/screen";
import { crowd, crowdFraming } from "@/lib/formation";
import { caughtImpostor, nextRound, outcomeOf, ranking, tally, type Session } from "@/lib/game";
import { sfx } from "@/lib/sfx";
import type { Scene } from "@/store/stage";
import { useTable } from "@/store/table";

export function Result({ session }: { session: Session }) {
  const setSession = useTable((state) => state.setSession);
  const outcome = outcomeOf(session);
  const turmaWon = outcome === "caught";
  const accused = session.eliminated;
  const accusedName = accused === null ? "" : session.players[accused];
  const showAll = session.settings.revealImpostors;

  useEffect(() => {
    if (turmaWon) sfx.caught();
    else sfx.escaped();
  }, [turmaWon]);

  useScene(useMemo<Scene>(() => {
    const exposed = session.players.map((_, index) => index).filter((index) =>
      session.impostors.includes(index) && (showAll || (index === accused && caughtImpostor(session))));
    // Os disfarçados vão para a frente; a turma reage atrás.
    const others = session.players.map((_, index) => index).filter((index) => !exposed.includes(index));
    const back = crowd(others.length);
    const front = crowd(exposed.length);
    const framing = crowdFraming(Math.max(others.length, 3));
    return {
      tone: turmaWon ? "mint" : "pink",
      framing: { ...framing, height: framing.height + 0.7, lookY: framing.lookY - 0.1, tilt: framing.tilt + 0.06 },
      confetti: `${session.round}-${outcome}`,
      actors: [
        ...exposed.map((player, index) => ({
          ...front[index], z: 2.1, id: session.avatars[player], disguised: true,
          mood: turmaWon ? "sad" as const : "cheer" as const, onPoke: sfx.tap,
        })),
        ...others.map((player, index) => ({
          ...back[index], id: session.avatars[player],
          mood: turmaWon ? "cheer" as const : "sad" as const, onPoke: sfx.tap,
        })),
      ],
    };
  }, [accused, outcome, session, showAll, turmaWon]));

  const title = turmaWon ? "A turma pegou!" : outcome === "stolen" ? "Roubou a vitória!" : "Escapou!";
  const story = turmaWon
    ? `${accusedName} usava o disfarce${session.finalGuessCorrect === false ? " e não soube a palavra" : ""}.`
    : outcome === "stolen"
      ? `Pegaram ${accusedName}, mas a palavra saiu certinha.`
      : `${accusedName} era inocente. O disfarce funcionou.`;
  const votes = session.votes.length === session.players.length ? tally(session) : null;

  return (
    <>
      <StageSlot />
      <Sheet footer={<button className="button button-main" type="button" onClick={() => { sfx.pop(); setSession((current) => ({ ...current, phase: "scoreboard" })); }}>Ver placar</button>}>
        <motion.h1 className="shout" initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 380, damping: 14 }}>{title}</motion.h1>
        <p>{story}</p>
        <div className="answer"><span>A palavra era</span><strong>{session.entry.word}</strong><span>e a dica, {session.entry.hint}</span></div>
        {showAll ? (
          <div className="fact"><span>{"Quem usava o disfarce"}</span>
            <ul>{session.impostors.map((index) => <li key={index}><Portrait id={session.avatars[index]} size={36} />{session.players[index]}</li>)}</ul>
          </div>
        ) : null}
        {votes ? (
          <div className="fact"><span>Votos</span>
            <ul>{votes.map((count, index) => ({ count, index })).filter(({ count }) => count > 0).sort((a, b) => b.count - a.count).map(({ count, index }) => (
              <li key={index}><Portrait id={session.avatars[index]} size={36} />{session.players[index]} <b>{count}</b></li>
            ))}</ul>
          </div>
        ) : null}
      </Sheet>
    </>
  );
}

const STEPS = [1.15, 0.75, 0.45];

export function Scoreboard({ session, onExit }: { session: Session; onExit: () => void }) {
  const setSession = useTable((state) => state.setSession);
  const players = useMemo(() => ranking(session), [session]);

  useScene(useMemo<Scene>(() => {
    const top = players.slice(0, 3);
    // Empatados sobem no mesmo degrau.
    const heights = top.map((player) => STEPS[player.place - 1]);
    return {
      tone: "mango",
      framing: { width: 6.4, height: 4, lookY: 1.6, tilt: 0.1 },
      podium: heights,
      confetti: `placar-${session.round}`,
      actors: top.map((player, index) => ({
        id: player.avatar, x: [0, -1.9, 1.9][index], z: 0, y: heights[index], mood: player.place === 1 ? "cheer" : "idle", onPoke: sfx.tap,
      })),
    };
  }, [players, session.round]));

  return (
    <>
      <StageSlot />
      <Sheet footer={
        <div className="button-row">
          <button className="button button-soft" type="button" onClick={onExit}>Encerrar</button>
          <button className="button button-main" type="button" onClick={() => { sfx.flip(); setSession(nextRound); }}>Próxima rodada</button>
        </div>
      }>
        <h1>{session.round === 1 ? "Placar da rodada 1" : `Placar após ${session.round} rodadas`}</h1>
        <ol className="scores">
          {players.map((player) => (
            <motion.li key={player.index} layout initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(player.place, 8) * 0.05 }}>
              <span className="place">{player.place}º</span>
              <Portrait id={player.avatar} size={46} />
              <span className="score-name"><strong>{player.name}</strong><small>{player.score.timesImpostor === 0 ? "Ainda não se disfarçou" : `Disfarçou ${player.score.timesImpostor}x, venceu ${player.score.impostorWins}`}</small></span>
              {player.gained > 0 ? <em>+{player.gained}</em> : null}
              <b>{player.score.points}</b>
            </motion.li>
          ))}
        </ol>
      </Sheet>
    </>
  );
}
