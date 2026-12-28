"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { GripVertical, Plus, RefreshCw, X } from "lucide-react";
import { AnimatePresence, motion, Reorder, useDragControls } from "motion/react";
import { Dialog } from "@/components/ui/controls";
import { Portrait } from "@/components/ui/portrait";
import { SetupSteps, Sheet, StageSlot, TopBar, useScene } from "@/components/ui/screen";
import { crowd, crowdFraming } from "@/lib/formation";
import { MAX_PLAYERS, MIN_PLAYERS } from "@/lib/game";
import { sfx } from "@/lib/sfx";
import type { Scene } from "@/store/stage";
import { useTable, type Player } from "@/store/table";

const clean = (name: string) => name.trim().replace(/\s+/g, " ");
const same = (a: string, b: string) => clean(a).toLocaleLowerCase("pt-BR") === clean(b).toLocaleLowerCase("pt-BR");

export function PlayersScreen() {
  const router = useRouter();
  const { players, addPlayer, setPlayers, swapAvatar } = useTable();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [clearing, setClearing] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const full = players.length >= MAX_PLAYERS;
  const missing = MIN_PLAYERS - players.length;

  useScene(useMemo<Scene>(() => {
    if (players.length === 0) {
      // Palco vazio: o mascote do logo chama a turma até o primeiro nome entrar.
      return {
        tone: "mango",
        framing: { width: 3.4, height: 3, lookY: 1.15, tilt: 0.12 },
        actors: [{ id: "nino", x: 0, z: 0, disguised: true, mood: "sneak", onPoke: () => sfx.pop() }],
      };
    }
    const spots = crowd(players.length);
    return {
      tone: "mango",
      framing: crowdFraming(players.length),
      actors: players.map((player, index) => ({
        ...spots[index],
        id: player.avatar,
        onPoke: () => sfx.pop(),
      })),
    };
  }, [players]));

  function submit(event: FormEvent) {
    event.preventDefault();
    let next = clean(name);
    if (!next) {
      // Campo vazio: entra com um nome provisório que dá para trocar na lista.
      let number = players.length + 1;
      while (players.some((player) => same(player.name, `Jogador ${number}`))) number += 1;
      next = `Jogador ${number}`;
    }
    if (players.some((player) => same(player.name, next))) {
      setError(`Já tem ${next} na turma. Use um apelido.`);
      return;
    }
    addPlayer(next);
    sfx.pop();
    setName("");
    setError("");
    input.current?.focus();
  }

  function rename(player: Player, value: string) {
    const next = clean(value);
    if (!next || next === player.name) return false;
    if (players.some((other) => other.id !== player.id && same(other.name, next))) {
      setError(`Já tem ${next} na turma. Use um apelido.`);
      return false;
    }
    setError("");
    setPlayers(players.map((other) => other.id === player.id ? { ...other, name: next } : other));
    return true;
  }

  function move(index: number, step: -1 | 1) {
    const target = index + step;
    if (target < 0 || target >= players.length) return;
    const next = [...players];
    [next[index], next[target]] = [next[target], next[index]];
    setPlayers(next);
  }

  return (
    <main className="screen split">
      <TopBar back="/" backLabel="Voltar ao início"><SetupSteps current={1} /><span className="topbar-spacer" /></TopBar>
      <StageSlot />
      <Sheet footer={
        <button className="button button-main" type="button" disabled={missing > 0} onClick={() => { sfx.pop(); router.push("/categorias"); }}>
          {missing > 0 ? `Falta${missing > 1 ? "m" : ""} ${missing} ${missing > 1 ? "jogadores" : "jogador"}` : "Escolher temas"}
        </button>
      }>
        <div className="heading-row">
          <h1>Quem vai jogar?</h1>
          {players.length > 0 ? <button className="link-button" type="button" onClick={() => setClearing(true)}>Limpar</button> : null}
        </div>
        <form className="add-form" onSubmit={submit}>
          <input
            ref={input}
            value={name}
            onChange={(event) => { setName(event.target.value); setError(""); }}
            maxLength={24}
            disabled={full}
            placeholder={full ? "Turma completa, 20 pessoas" : "Nome do jogador"}
            aria-label="Nome do jogador"
            aria-invalid={Boolean(error)}
            aria-describedby="player-error"
            autoComplete="off"
            enterKeyHint="done"
          />
          <button type="submit" disabled={full} aria-label="Adicionar jogador"><Plus size={26} strokeWidth={3} /></button>
        </form>
        <p id="player-error" className="form-error" role="alert">{error}</p>
        {players.length === 0 ? (
          <p className="empty-note">Escreva um nome e toque em +. Cada pessoa ganha um boneco no palco.</p>
        ) : (
          <>
            <Reorder.Group axis="y" values={players} onReorder={setPlayers} className="player-list" as="ol">
              <AnimatePresence initial={false}>
                {players.map((player, index) => (
                  <PlayerRow
                    key={player.id}
                    player={player}
                    canSwap={!full}
                    onSwap={() => { swapAvatar(player.id); sfx.pop(); }}
                    onRename={(value) => rename(player, value)}
                    onMove={(step) => move(index, step)}
                    onRemove={() => { setPlayers(players.filter((other) => other.id !== player.id)); sfx.drop(); }}
                  />
                ))}
              </AnimatePresence>
            </Reorder.Group>
            <p className="empty-note">O celular passa nesta ordem. Arraste para combinar com a roda.</p>
          </>
        )}
      </Sheet>
      <Dialog open={clearing} onClose={() => setClearing(false)} title="Tirar todo mundo da turma?">
        <div className="button-row">
          <button className="button button-soft" type="button" onClick={() => setClearing(false)}>Manter</button>
          <button className="button button-danger" type="button" onClick={() => { setPlayers([]); setClearing(false); sfx.drop(); }}>Limpar turma</button>
        </div>
      </Dialog>
    </main>
  );
}

function PlayerRow({ player, canSwap, onSwap, onRename, onMove, onRemove }: {
  player: Player;
  canSwap: boolean;
  onSwap: () => void;
  onRename: (value: string) => boolean;
  onMove: (step: -1 | 1) => void;
  onRemove: () => void;
}) {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={player}
      as="li"
      className="player-row"
      dragListener={false}
      dragControls={controls}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileDrag={{ scale: 1.03 }}
    >
      <button className="swap-button" type="button" disabled={!canSwap} onClick={onSwap} aria-label={`Trocar o boneco de ${player.name}`}>
        <motion.span key={player.avatar} initial={{ rotate: -25, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }}><Portrait id={player.avatar} size={52} /></motion.span>
        {canSwap ? <RefreshCw size={13} strokeWidth={3} /> : null}
      </button>
      <input
        key={player.name}
        defaultValue={player.name}
        maxLength={24}
        aria-label={`Nome de ${player.name}`}
        autoComplete="off"
        onBlur={(event) => { if (!onRename(event.target.value)) event.target.value = player.name; }}
        onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
      />
      <button className="quiet-button" type="button" onClick={onRemove} aria-label={`Remover ${player.name}`}><X size={20} strokeWidth={2.6} /></button>
      <button
        className="quiet-button grip"
        type="button"
        aria-label={`Mover ${player.name}. Use as setas para cima e para baixo.`}
        onPointerDown={(event) => controls.start(event)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
          event.preventDefault();
          onMove(event.key === "ArrowUp" ? -1 : 1);
        }}
      ><GripVertical size={20} strokeWidth={2.6} /></button>
    </Reorder.Item>
  );
}
