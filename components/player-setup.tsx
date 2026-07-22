"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "impersonator:players:v1";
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
            setPlayers(parsed.filter((item): item is string => typeof item === "string").slice(0, MAX_PLAYERS));
          }
        }
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(restorePlayers);
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(players));
  }, [hydrated, players]);

  const canContinue = players.length >= 3;
  const countLabel = useMemo(() => `${players.length}/${MAX_PLAYERS}`, [players.length]);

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
    setPlayers((current) => {
      if (editingIndex === null) return current.length >= MAX_PLAYERS ? current : [...current, normalized];
      return current.map((player, index) => index === editingIndex ? normalized : player);
    });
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
      cancelEdit();
    }
  }

  return (
    <div className="setup-content">
      <div className="progress-row"><span>PREPARAÇÃO</span><span>1 de 3</span></div>
      <div className="setup-heading"><h1>Quem está jogando?</h1><p>Cadastre de 3 a 20 pessoas. Passe o celular para adicionar todo mundo.</p></div>
      <form className="player-form" onSubmit={submitPlayer} noValidate>
        <label htmlFor="player-name">Nome do jogador</label>
        <div className="input-row"><input id="player-name" value={name} onChange={(event) => { setName(event.target.value); if (error) setError(""); }} maxLength={MAX_NAME_LENGTH} placeholder="Ex.: Ana" autoComplete="off" aria-describedby={error ? "player-error" : undefined} /><button className="icon-button" type="submit" aria-label={editingIndex === null ? "Adicionar jogador" : "Salvar nome"}>{editingIndex === null ? "+" : "✓"}</button></div>
        <div className="form-tools"><button className="text-button" type="button" onClick={addQuickName} disabled={players.length >= MAX_PLAYERS}>Gerar nome rápido</button>{editingIndex !== null && <button className="text-button" type="button" onClick={cancelEdit}>Cancelar edição</button>}</div>
        {error && <p className="form-error" id="player-error" role="alert">⚠ {error}</p>}
      </form>
      <div className="players-header"><h2>Jogadores <span>{countLabel}</span></h2>{players.length > 0 && <button className="text-button danger-text" type="button" onClick={clearPlayers}>Limpar todos</button>}</div>
      {players.length === 0 ? <div className="empty-players"><span aria-hidden="true">✦</span><p>A lista começa com você.<br />Adicione o primeiro nome acima.</p></div> : <ol className="players-list">{players.map((player, index) => <li className="player-card" key={`${player}-${index}`}><span className="player-index">{String(index + 1).padStart(2, "0")}</span><span className="player-name">{player}</span><div className="player-actions"><button className="mini-button" type="button" onClick={() => movePlayer(index, -1)} disabled={index === 0} aria-label={`Mover ${player} para cima`}>↑</button><button className="mini-button" type="button" onClick={() => movePlayer(index, 1)} disabled={index === players.length - 1} aria-label={`Mover ${player} para baixo`}>↓</button><button className="mini-button" type="button" onClick={() => editPlayer(index)} aria-label={`Editar ${player}`}>✎</button><button className="mini-button delete-button" type="button" onClick={() => removePlayer(index)} aria-label={`Remover ${player}`}>×</button></div></li>)}</ol>}
      <div className="setup-footer"><Link className="button button-secondary" href="/">Voltar</Link><Link className={`button button-primary ${!canContinue ? "button-disabled" : ""}`} aria-disabled={!canContinue} href={canContinue ? "/categorias" : "/jogar"}>Continuar <span aria-hidden="true">→</span></Link></div>
    </div>
  );
}
