"use client";

import { animate, motion, PanInfo, useMotionValue, useTransform } from "motion/react";
import { Check, ChevronUp, Eye, EyeOff } from "lucide-react";
import { CharacterAvatar } from "@/components/character-avatar";
import { useState } from "react";

type SwipeRevealProps = {
  playerName: string;
  avatarId?: string;
  category?: string;
  isImpostor: boolean;
  word: string;
  hint: string;
  onPrepare?: () => void;
  onConfirm: () => void;
};

const OPEN_Y = -370;

export function SwipeReveal({ playerName, avatarId, category, isImpostor, word, hint, onPrepare, onConfirm }: SwipeRevealProps) {
  const y = useMotionValue(0);
  const contentOpacity = useTransform(y, [0, -150, OPEN_Y], [0, .35, 1]);
  const [opened, setOpened] = useState(false);

  function openSheet() {
    setOpened(true);
    animate(y, OPEN_Y, { type: "spring", stiffness: 300, damping: 30 });
  }

  function closeSheet() {
    setOpened(false);
    animate(y, 0, { type: "spring", stiffness: 340, damping: 32 });
  }

  function finishReveal() {
    onPrepare?.();
    setOpened(false);
    const closing = animate(y, 0, { duration: .28, ease: "easeInOut" });
    closing.then(() => onConfirm());
  }

  function handleDragEnd(_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (info.offset.y < -125 || info.velocity.y < -520) openSheet();
    else closeSheet();
  }

  return (
    <section className="swipe-reveal-stage">
      <motion.div className="reveal-player" initial={{ y: 22, opacity: 0, scale: .92 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 280, damping: 19 }}>
        <CharacterAvatar id={avatarId} size="hero" />
        <span className="player-turn-pill">SUA VEZ</span>
        <h1>{playerName}</h1>
        <p>Garanta que ninguém esteja olhando.</p>
      </motion.div>

      <motion.div className="reveal-sheet" style={{ y }} drag="y" dragConstraints={{ top: OPEN_Y, bottom: 0 }} dragElastic={.04} onDragEnd={handleDragEnd}>
        <button className="reveal-handle" type="button" onClick={opened ? closeSheet : openSheet} aria-expanded={opened}>
          <motion.span animate={{ y: opened ? 0 : [0, -5, 0] }} transition={{ duration: 1.25, repeat: opened ? 0 : Infinity }}><ChevronUp size={24} strokeWidth={3.5} /></motion.span>
          <strong>{opened ? "Toque para esconder" : "Arraste para cima"}</strong>
          <small>{opened ? <EyeOff size={15} /> : <Eye size={15} />} {opened ? "Seu segredo está aberto" : "Revele seu papel"}</small>
        </button>

        <motion.div className="reveal-secret" style={{ opacity: contentOpacity }}>
          <div className="secret-confetti" aria-hidden="true"><span>✦</span><span>●</span><span>◆</span></div>
          <h2>{isImpostor ? "Misture-se à turma!" : "Você sabe a palavra!"}</h2>
          <p className="secret-category">Tema: <strong>{category}</strong></p>
          <div className="secret-answer">
            <span>{isImpostor ? "SUA DICA" : "PALAVRA SECRETA"}</span>
            <strong>{isImpostor ? hint : word}</strong>
          </div>
          <p className="secret-tip">{isImpostor ? "Use a dica e as pistas para improvisar." : "Pense em uma pista boa, mas não tão óbvia."}</p>
          <button className="button button-dark reveal-done" type="button" onClick={finishReveal}><Check size={21} strokeWidth={3.5} /> Entendi meu papel</button>
        </motion.div>
      </motion.div>
    </section>
  );
}
