"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Dices, Pencil, Plus, RefreshCw, Trash2, UserPlus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { CharacterAvatar } from "@/components/character-avatar";
import { getCharacter, normalizeCharacterIds, randomCharacterId } from "@/lib/characters";

const STORAGE_KEY = "impersonator:players:v1";
const AVATARS_KEY = "impersonator:player-avatars:v1";
const MAX_PLAYERS = 20;
const MAX_NAME_LENGTH = 24;

function cleanName(name: string) {
  return name.trim().replace(/\s+/g, " ");
}

function comparisonName(name: string) {
  return cleanName(name).toLocaleLowerCase("pt-BR");
}

export function PlayerSetup() {
  const [players, setPlayers] = useState<string[]>([]);
  const [avatars, setAvatars] = useState<string[]>([]);
  const [candidateAvatar, setCandidateAvatar] = useState("zuzu");
  const [name, setName] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const restorePlayers = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed: unknown = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            const restoredPlayers = parsed.filter((item): item is string => typeof item === "string").slice(0, MAX_PLAYERS);
            setPlayers(restoredPlayers);
            const savedAvatars = JSON.parse(window.localStorage.getItem(AVATARS_KEY) ?? "[]") as unknown;
            const restoredAvatars = normalizeCharacterIds(restoredPlayers.length, savedAvatars);
            setAvatars(restoredAvatars);
            setCandidateAvatar(randomCharacterId(restoredAvatars));
          }
        } else setCandidateAvatar(randomCharacterId());
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(restorePlayers);
  }, []);

  useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(players));
      window.localStorage.setItem(AVATARS_KEY, JSON.stringify(avatars));
    }
  }, [avatars, hydrated, players]);

  const canContinue = players.length >= 3;
  const countLabel = `${players.length}/${MAX_PLAYERS}`;

  function validatePlayer(candidate: string, currentIndex: number | null) {
    const normalized = cleanName(candidate);
    if (!normalized) return "Digite um nome para continuar.";
    if (normalized.length > MAX_NAME_LENGTH) return `Use no máximo ${MAX_NAME_LENGTH} caracteres.`;
    const duplicate = players.some((player, index) => index !== currentIndex && comparisonName(player) === comparisonName(normalized));
    if (duplicate) return "Esse nome já está na lista.";
    return "";
  }

  function submitPlayer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validatePlayer(name, editingIndex);
    if (validationError) {
      setError(validationError);
      return;
    }
    const normalized = cleanName(name);
    const isAdding = editingIndex === null;
    setPlayers((current) => {
      if (isAdding) return current.length >= MAX_PLAYERS ? current : [...current, normalized];
      return current.map((player, index) => index === editingIndex ? normalized : player);
    });
    if (isAdding && players.length < MAX_PLAYERS) {
      setAvatars((current) => [...current, candidateAvatar]);
      setCandidateAvatar(randomCharacterId([...avatars, candidateAvatar]));
    }
    setName("");
    setEditingIndex(null);
    setError("");
  }

  function editPlayer(index: number) {
    setEditingIndex(index);
    setName(players[index]);
    setError("");
    document.getElementById("player-name")?.focus();
  }

  function removePlayer(index: number) {
    setPlayers((current) => current.filter((_, playerIndex) => playerIndex !== index));
    setAvatars((current) => current.filter((_, playerIndex) => playerIndex !== index));
    if (editingIndex === index) cancelEdit();
  }

  function movePlayer(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= players.length) return;
    setPlayers((current) => {
      const next = [...current];
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return next;
    });
    setAvatars((current) => {
      const next = [...current];
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return next;
    });
  }

  function addQuickName() {
    let number = 1;
    while (players.some((player) => comparisonName(player) === `jogador ${number}`)) number += 1;
    setName(`Jogador ${number}`);
    setError("");
    document.getElementById("player-name")?.focus();
  }

  function cancelEdit() {
    setEditingIndex(null);
    setName("");
    setError("");
  }

  function clearPlayers() {
    if (players.length === 0 || window.confirm("Limpar todos os jogadores?")) {
      setPlayers([]);
      setAvatars([]);
      cancelEdit();
    }
  }

  function swapCharacter(index: number) {
    setAvatars((current) => current.map((avatar, avatarIndex) => avatarIndex === index ? randomCharacterId(current.filter((_, otherIndex) => otherIndex !== index)) : avatar));
  }

  return (
    <div className="setup-content">
      <div className="progress-row"><span className="step-pill">PASSO 1</span><span>1 de 3</span></div>
      <div className="setup-heading"><span className="heading-icon heading-icon-pink"><UserPlus size={24} strokeWidth={3} /></span><h1>Monte sua turma!</h1><p>Adicione de 3 a 20 jogadores. Cada pessoa ganha um personagem.</p></div>
      <form className="player-form" onSubmit={submitPlayer} noValidate>
        <div className="candidate-character"><CharacterAvatar id={candidateAvatar} size="md" /><span><small>PERSONAGEM SORTEADO</small><strong>{getCharacter(candidateAvatar).name}</strong></span><button type="button" onClick={() => setCandidateAvatar(randomCharacterId([...avatars, candidateAvatar]))} aria-label="Sortear outro personagem"><Dices size={20} /><span>Trocar</span></button></div>
        <label htmlFor="player-name">Nome do jogador</label>
        <div className="input-row"><input id="player-name" value={name} onChange={(event) => { setName(event.target.value); if (error) setError(""); }} maxLength={MAX_NAME_LENGTH} placeholder="Digite um nome" autoComplete="off" aria-describedby={error ? "player-error" : undefined} /><button className="icon-button" type="submit" aria-label={editingIndex === null ? "Adicionar jogador" : "Salvar nome"}>{editingIndex === null ? <Plus size={24} strokeWidth={3.5} /> : "✓"}</button></div>
        <div className="form-tools"><button className="text-button" type="button" onClick={addQuickName} disabled={players.length >= MAX_PLAYERS}><Dices size={16} /> Gerar nome rápido</button>{editingIndex !== null && <button className="text-button" type="button" onClick={cancelEdit}>Cancelar edição</button>}</div>
        <AnimatePresence>{error && <motion.p className="form-error" id="player-error" role="alert" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>! {error}</motion.p>}</AnimatePresence>
      </form>
      <div className="players-header"><h2>Sua turma <span>{countLabel}</span></h2>{players.length > 0 && <button className="text-button danger-text" type="button" onClick={clearPlayers}><Trash2 size={15} /> Limpar</button>}</div>
      {players.length === 0 ? <motion.div className="empty-players" initial={{ scale: .96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}><CharacterAvatar id="pingo" size="lg" decorative /><p>Tem alguém aí?<br /><strong>Adicione o primeiro jogador!</strong></p></motion.div> : <motion.ol className="players-list" layout>{players.map((player, index) => <motion.li className="player-card" layout initial={{ opacity: 0, scale: .9, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: .9 }} key={`${player}-${index}`}><button className="avatar-swap" type="button" onClick={() => swapCharacter(index)} aria-label={`Trocar personagem de ${player}`}><CharacterAvatar id={avatars[index]} size="sm" /><span className="avatar-refresh"><RefreshCw size={12} /></span></button><span className="player-name"><small>JOGADOR {index + 1}</small>{player}</span><div className="player-actions"><button className="mini-button" type="button" onClick={() => movePlayer(index, -1)} disabled={index === 0} aria-label={`Mover ${player} para cima`}><ArrowUp size={17} /></button><button className="mini-button" type="button" onClick={() => movePlayer(index, 1)} disabled={index === players.length - 1} aria-label={`Mover ${player} para baixo`}><ArrowDown size={17} /></button><button className="mini-button" type="button" onClick={() => editPlayer(index)} aria-label={`Editar ${player}`}><Pencil size={16} /></button><button className="mini-button delete-button" type="button" onClick={() => removePlayer(index)} aria-label={`Remover ${player}`}><Trash2 size={16} /></button></div></motion.li>)}</motion.ol>}
      <div className="setup-footer"><Link className="button button-secondary" href="/"><ArrowLeft size={20} /> Voltar</Link><Link className={`button button-primary ${!canContinue ? "button-disabled" : ""}`} aria-disabled={!canContinue} href={canContinue ? "/categorias" : "/jogar"}>Continuar <ArrowRight size={20} strokeWidth={3} /></Link></div>
    </div>
  );
}
