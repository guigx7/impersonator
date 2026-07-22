"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Play, Settings } from "lucide-react";
import { motion } from "motion/react";

export function HomeActions() {
  const [hasSavedGame, setHasSavedGame] = useState(false);
  useEffect(() => { const check = window.setTimeout(() => setHasSavedGame(Boolean(window.localStorage.getItem("impersonator:game:v1"))), 0); return () => window.clearTimeout(check); }, []);
  return <motion.nav className="home-actions" aria-label="Menu principal" initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.07 } } }}><motion.div variants={{ hidden: { y: 14, opacity: 0 }, visible: { y: 0, opacity: 1 } }}><Link className="button button-primary button-big" href={hasSavedGame ? "/partida" : "/jogar"}><span className="button-label"><Play size={20} fill="currentColor" />{hasSavedGame ? "Continuar partida" : "Começar partida"}</span><ArrowRight size={22} strokeWidth={3} /></Link></motion.div><motion.div className="home-secondary-actions" variants={{ hidden: { y: 14, opacity: 0 }, visible: { y: 0, opacity: 1 } }}><Link className="button button-secondary" href="/como-jogar"><BookOpen size={20} />Como jogar</Link><Link className="button button-yellow button-square" href="/configuracoes" aria-label="Configurações"><Settings size={21} strokeWidth={3} /></Link></motion.div></motion.nav>;
}
