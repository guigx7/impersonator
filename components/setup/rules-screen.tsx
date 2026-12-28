"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { Choices, Stepper, Switch } from "@/components/ui/controls";
import { SetupSteps, Sheet, StageSlot, TopBar, useScene } from "@/components/ui/screen";
import { crowd, crowdFraming } from "@/lib/formation";
import { DURATIONS, maxImpostors, MIN_PLAYERS, normalizeSettings, suggestedImpostors, type VotingMode } from "@/lib/game";
import { sfx } from "@/lib/sfx";
import type { Scene } from "@/store/stage";
import { useTable } from "@/store/table";

export function RulesScreen() {
  const router = useRouter();
  const { hydrated, players, categoryIds, settings: saved, setSettings, startGame } = useTable();
  const settings = normalizeSettings(saved, players.length);
  const ready = players.length >= MIN_PLAYERS && categoryIds.length > 0;
  const max = maxImpostors(players.length);

  useScene(useMemo<Scene>(() => {
    const spots = crowd(players.length);
    return {
      tone: "sky",
      framing: crowdFraming(players.length),
      // Só ilustra a quantidade: o sorteio de verdade acontece ao começar.
      actors: players.map((player, index) => ({
        ...spots[index],
        id: player.avatar,
        disguised: index < settings.impostors,
        mood: index < settings.impostors ? "sneak" : "idle",
        onPoke: () => sfx.tap(),
      })),
    };
  }, [players, settings.impostors]));

  return (
    <main className="screen split">
      <TopBar back="/categorias"><SetupSteps current={3} /><span className="topbar-spacer" /></TopBar>
      <StageSlot />
      <Sheet footer={ready || !hydrated ? (
        <button className="button button-main" type="button" onClick={() => { if (startGame()) { sfx.flip(); router.push("/partida"); } }}>Distribuir as cartas</button>
      ) : (
        <Link className="button button-main" href={players.length < MIN_PLAYERS ? "/jogar" : "/categorias"}>
          {players.length < MIN_PLAYERS ? "Montar a turma primeiro" : "Escolher um tema primeiro"}
        </Link>
      )}>
        <h1>Como vai ser?</h1>
        <div className="setting-line">
          <span><strong>Impersonators</strong><small>{max === 1 ? "Mais gente libera mais de um" : `Para ${players.length} pessoas, sugerimos ${suggestedImpostors(players.length)}`}</small></span>
          <Stepper label="Impersonators" min={1} max={max} value={settings.impostors} onChange={(impostors) => setSettings({ impostors })} />
        </div>
        <Choices
          name="duration"
          legend="Minutos de conversa"
          value={settings.gameDurationMinutes}
          options={DURATIONS.map((value) => ({ value, label: String(value) }))}
          onChange={(gameDurationMinutes) => setSettings({ gameDurationMinutes })}
        />
        <Choices<VotingMode>
          name="voting"
          legend="Votação"
          value={settings.votingMode}
          options={[
            { value: "group", label: "Em voz alta", detail: "A turma combina e aponta uma pessoa" },
            { value: "secret", label: "Secreta", detail: "O celular passa e cada um vota escondido" },
          ]}
          onChange={(votingMode) => setSettings({ votingMode })}
        />
        <div className="group">
          <Switch title="Última chance" detail="Pego, o Impersonator tenta adivinhar a palavra" checked={settings.finalGuess} onChange={(finalGuess) => setSettings({ finalGuess })} />
          <Switch title="Revelar no resultado" detail="Mostra quem estava disfarçado no fim da rodada" checked={settings.revealImpostors} onChange={(revealImpostors) => setSettings({ revealImpostors })} />
        </div>
      </Sheet>
    </main>
  );
}
