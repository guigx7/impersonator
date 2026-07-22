"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Clock3, Dices, Flag, Lightbulb, Minus, Plus, Settings2, ShieldQuestion } from "lucide-react";
import { motion } from "motion/react";

const SETTINGS_KEY = "impersonator:settings:v1";
const PLAYERS_KEY = "impersonator:players:v1";
const CATEGORIES_KEY = "impersonator:categories:v1";

type Settings = { impostors: number; rounds: number | "unlimited"; timer: number; randomOrder: boolean; finalGuess: boolean };

function suggestedImpostors(count: number) { return count >= 14 ? 3 : count >= 8 ? 2 : 1; }

export function GameSettings() {
  const [players, setPlayers] = useState(0);
  const [hasCategories, setHasCategories] = useState(false);
  const [settings, setSettings] = useState<Settings>({ impostors: 1, rounds: 3, timer: 60, randomOrder: true, finalGuess: true });
  const [error, setError] = useState("");

  useEffect(() => {
    const restoreSettings = window.setTimeout(() => {
      try {
        const playerList: unknown = JSON.parse(window.localStorage.getItem(PLAYERS_KEY) ?? "[]");
        const categoryList: unknown = JSON.parse(window.localStorage.getItem(CATEGORIES_KEY) ?? "[]");
        const playerCount = Array.isArray(playerList) ? playerList.length : 0;
        setPlayers(playerCount);
        setHasCategories(Array.isArray(categoryList) && categoryList.length > 0);
        const saved = JSON.parse(window.localStorage.getItem(SETTINGS_KEY) ?? "{}") as Partial<Settings>;
        setSettings({ impostors: suggestedImpostors(playerCount), rounds: 3, timer: 60, randomOrder: true, finalGuess: true, ...saved });
      } catch {
        setPlayers(0);
        setHasCategories(false);
      }
    }, 0);
    return () => window.clearTimeout(restoreSettings);
  }, []);
  const maxImpostors = Math.max(1, players - 2);
  const valid = players >= 3 && hasCategories && settings.impostors >= 1 && settings.impostors <= maxImpostors;
  const roundLabel = settings.rounds === "unlimited" ? "Sem limite" : `${settings.rounds} rodada${settings.rounds === 1 ? "" : "s"}`;

  function startGame() { if (!valid) { setError(players < 3 ? "Cadastre pelo menos três jogadores." : !hasCategories ? "Escolha pelo menos uma categoria." : "Mantenha pelo menos dois jogadores comuns."); return; } window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); window.location.href = "/partida"; }

  return <div className="setup-content settings-content"><div className="progress-row"><span className="step-pill">PASSO 3</span><span>3 de 3</span></div><div className="setup-heading"><span className="heading-icon heading-icon-purple"><Settings2 size={24} strokeWidth={3} /></span><h1>Prepare a rodada!</h1><p><strong>{players} jogadores</strong> estão prontos. Ajuste o ritmo da diversão.</p></div><motion.section className="settings-card" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}><div className="setting-row"><span className="setting-icon icon-pink"><ShieldQuestion size={22} /></span><div><strong>Impostores</strong><span>Recomendado: {suggestedImpostors(players)}</span></div><div className="stepper"><button type="button" onClick={() => setSettings((current) => ({ ...current, impostors: Math.max(1, current.impostors - 1) }))} aria-label="Diminuir impostores"><Minus size={18} /></button><strong>{settings.impostors}</strong><button type="button" onClick={() => setSettings((current) => ({ ...current, impostors: Math.min(maxImpostors, current.impostors + 1) }))} aria-label="Aumentar impostores"><Plus size={18} /></button></div></div><div className="setting-row"><span className="setting-icon icon-yellow"><Flag size={22} /></span><div><strong>Rodadas</strong><span>{roundLabel}</span></div><select value={String(settings.rounds)} onChange={(event) => setSettings((current) => ({ ...current, rounds: event.target.value === "unlimited" ? "unlimited" : Number(event.target.value) }))} aria-label="Quantidade de rodadas"><option value="1">1 rodada</option><option value="3">3 rodadas</option><option value="5">5 rodadas</option><option value="10">10 rodadas</option><option value="unlimited">Sem limite</option></select></div><div className="setting-row"><span className="setting-icon icon-mint"><Clock3 size={22} /></span><div><strong>Discussão</strong><span>{settings.timer === 0 ? "Sem cronômetro" : `${settings.timer} segundos`}</span></div><select value={settings.timer} onChange={(event) => setSettings((current) => ({ ...current, timer: Number(event.target.value) }))} aria-label="Tempo de discussão"><option value="0">Sem cronômetro</option><option value="30">30 segundos</option><option value="60">60 segundos</option><option value="90">90 segundos</option><option value="120">120 segundos</option></select></div></motion.section><motion.section className="settings-card toggles-card" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .08 }}><label><span className="setting-icon icon-blue"><Dices size={22} /></span><span><strong>Ordem aleatória</strong><small>Misturar a ordem das pistas</small></span><input type="checkbox" checked={settings.randomOrder} onChange={(event) => setSettings((current) => ({ ...current, randomOrder: event.target.checked }))} /></label><label><span className="setting-icon icon-coral"><Lightbulb size={22} /></span><span><strong>Tentativa final</strong><small>O impostor eliminado pode adivinhar</small></span><input type="checkbox" checked={settings.finalGuess} onChange={(event) => setSettings((current) => ({ ...current, finalGuess: event.target.checked }))} /></label></motion.section>{error && <p className="form-error" role="alert">! {error}</p>}<div className="setup-footer"><Link className="button button-secondary" href="/categorias"><ArrowLeft size={20} /> Voltar</Link><button className="button button-primary" type="button" onClick={startGame}>Começar <ArrowRight size={20} strokeWidth={3} /></button></div></div>;
}
