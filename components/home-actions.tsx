"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function HomeActions() {
  const [hasSavedGame, setHasSavedGame] = useState(false);
  useEffect(() => { const check = window.setTimeout(() => setHasSavedGame(Boolean(window.localStorage.getItem("impersonator:game:v1"))), 0); return () => window.clearTimeout(check); }, []);
  return <nav className="home-actions" aria-label="Menu principal"><Link className="button button-primary" href={hasSavedGame ? "/partida" : "/jogar"}>{hasSavedGame ? "Continuar partida" : "Começar partida"} <span aria-hidden="true">→</span></Link><Link className="button button-secondary" href="/como-jogar">Como jogar <span aria-hidden="true">?</span></Link><Link className="button button-ghost" href="/configuracoes">Configurações <span aria-hidden="true">⚙</span></Link></nav>;
}
