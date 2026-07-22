"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const SETTINGS_KEY = "impersonator:settings:v1";
const PLAYERS_KEY = "impersonator:players:v1";
const CATEGORIES_KEY = "impersonator:categories:v1";

type Settings = { impostors: number; rounds: number | "unlimited"; timer: number; randomOrder: boolean; finalGuess: boolean };

function suggestedImpostors(count: number) { return count >= 14 ? 3 : count >= 8 ? 2 : 1; }

export function GameSettings() {
  const [players] = useState(() => { if (typeof window === "undefined") return 0; try { const value = JSON.parse(window.localStorage.getItem(PLAYERS_KEY) ?? "[]"); return Array.isArray(value) ? value.length : 0; } catch { return 0; } });
  const [hasCategories] = useState(() => { if (typeof window === "undefined") return false; try { const value = JSON.parse(window.localStorage.getItem(CATEGORIES_KEY) ?? "[]"); return Array.isArray(value) && value.length > 0; } catch { return false; } });
  const [settings, setSettings] = useState<Settings>(() => { if (typeof window === "undefined") return { impostors: 1, rounds: 3, timer: 60, randomOrder: true, finalGuess: true }; try { return { impostors: suggestedImpostors(players), rounds: 3, timer: 60, randomOrder: true, finalGuess: true, ...JSON.parse(window.localStorage.getItem(SETTINGS_KEY) ?? "{}") }; } catch { return { impostors: suggestedImpostors(players), rounds: 3, timer: 60, randomOrder: true, finalGuess: true }; } });
  const [error, setError] = useState("");
  const maxImpostors = Math.max(1, players - 2);
  const valid = players >= 3 && hasCategories && settings.impostors >= 1 && settings.impostors <= maxImpostors;
  const roundLabel = useMemo(() => settings.rounds === "unlimited" ? "Sem limite" : `${settings.rounds} rodada${settings.rounds === 1 ? "" : "s"}`, [settings.rounds]);

  function startGame() { if (!valid) { setError(players < 3 ? "Cadastre pelo menos três jogadores." : !hasCategories ? "Escolha pelo menos uma categoria." : "Mantenha pelo menos dois jogadores comuns."); return; } window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); window.location.href = "/partida"; }

  return <div className="setup-content settings-content"><div className="progress-row"><span>PREPARAÇÃO</span><span>3 de 3</span></div><div className="setup-heading"><h1>Configure a partida</h1><p>{players} jogadores · defina o ritmo dessa sessão.</p></div><section className="settings-card"><div className="setting-row"><div><strong>Impostores</strong><span>Recomendado para este grupo: {suggestedImpostors(players)}</span></div><div className="stepper"><button type="button" onClick={() => setSettings((current) => ({ ...current, impostors: Math.max(1, current.impostors - 1) }))} aria-label="Diminuir impostores">−</button><strong>{settings.impostors}</strong><button type="button" onClick={() => setSettings((current) => ({ ...current, impostors: Math.min(maxImpostors, current.impostors + 1) }))} aria-label="Aumentar impostores">+</button></div></div><div className="setting-row"><div><strong>Rodadas</strong><span>{roundLabel}</span></div><select value={String(settings.rounds)} onChange={(event) => setSettings((current) => ({ ...current, rounds: event.target.value === "unlimited" ? "unlimited" : Number(event.target.value) }))} aria-label="Quantidade de rodadas"><option value="1">1 rodada</option><option value="3">3 rodadas</option><option value="5">5 rodadas</option><option value="10">10 rodadas</option><option value="unlimited">Sem limite</option></select></div><div className="setting-row"><div><strong>Tempo de discussão</strong><span>{settings.timer === 0 ? "Sem cronômetro" : `${settings.timer} segundos`}</span></div><select value={settings.timer} onChange={(event) => setSettings((current) => ({ ...current, timer: Number(event.target.value) }))} aria-label="Tempo de discussão"><option value="0">Sem cronômetro</option><option value="30">30 segundos</option><option value="60">60 segundos</option><option value="90">90 segundos</option><option value="120">120 segundos</option></select></div></section><section className="settings-card toggles-card"><label><span><strong>Ordem aleatória</strong><small>Misturar a ordem das pistas</small></span><input type="checkbox" checked={settings.randomOrder} onChange={(event) => setSettings((current) => ({ ...current, randomOrder: event.target.checked }))} /></label><label><span><strong>Tentativa final</strong><small>O impostor eliminado pode adivinhar</small></span><input type="checkbox" checked={settings.finalGuess} onChange={(event) => setSettings((current) => ({ ...current, finalGuess: event.target.checked }))} /></label></section>{error && <p className="form-error" role="alert">⚠ {error}</p>}<div className="setup-footer"><Link className="button button-secondary" href="/categorias">Voltar</Link><button className="button button-primary" type="button" onClick={startGame}>Começar <span aria-hidden="true">→</span></button></div></div>;
}
