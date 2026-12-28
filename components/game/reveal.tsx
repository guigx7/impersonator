"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { Eye } from "lucide-react";
import { motion } from "motion/react";
import { StageSlot, useScene } from "@/components/ui/screen";
import type { Session } from "@/lib/game";
import { sfx } from "@/lib/sfx";
import { getCategory } from "@/lib/word-bank";
import { live, useStage, type Scene, type SecretCard, type Tone } from "@/store/stage";

const TONES: Tone[] = ["lilac", "mango", "sky", "pink"];

function secretFor(session: Session, player: number): SecretCard {
  const isImpostor = session.impostors.includes(player);
  return {
    key: `${session.round}-${player}`,
    theme: `Tema: ${getCategory(session.entry.categoryId)?.name ?? ""}`,
    title: isImpostor ? "Você é o Impersonator" : "Você sabe a palavra",
    label: isImpostor ? "Sua dica é" : "A palavra é",
    answer: isImpostor ? session.entry.hint : session.entry.word,
    note: isImpostor ? "Finja que sabe e pegue as pistas no ar." : "Dê uma pista boa, mas não óbvia demais.",
  };
}

/**
 * A carta só mostra o segredo enquanto alguém segura. O fundo muda a cada
 * jogador, nunca por papel, para não entregar nada a quem olha de longe.
 */
export function Reveal({ session, player, heading, done, onDone }: {
  session: Session;
  player: number;
  heading: string;
  done: string;
  onDone: () => void;
}) {
  const available = useStage((state) => state.available);
  const [holding, setHolding] = useState(false);
  const [seen, setSeen] = useState(false);
  const origin = useRef({ x: 0, y: 0 });
  const reading = useRef(0);
  const card = useMemo(() => secretFor(session, player), [session, player]);
  const avatar = session.avatars[player];

  useScene(useMemo<Scene>(() => ({
    tone: TONES[player % TONES.length],
    framing: { width: 3.4, height: 5, lookY: 1.78, tilt: 0.04 },
    actors: [{ id: avatar, x: 0, z: 0, y: 1.62 }],
    card,
  }), [avatar, card, player]));

  function hold(next: boolean) {
    if (live.peekTarget !== Number(next)) sfx.flip();
    live.peekTarget = next ? 1 : 0;
    if (!next) live.tiltX = live.tiltY = 0;
    setHolding(next);
    window.clearTimeout(reading.current);
    // Um toque sem querer não conta: a carta precisa ter virado.
    if (next) reading.current = window.setTimeout(() => setSeen(true), 400);
  }

  useEffect(() => {
    live.peek = live.peekTarget = live.tiltX = live.tiltY = 0;
    // Trocar de app ou de janela esconde a carta na hora.
    const hide = () => {
      window.clearTimeout(reading.current);
      live.peekTarget = 0;
      setHolding(false);
    };
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", hide);
    return () => {
      hide();
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  const holdProps = {
    type: "button" as const,
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      origin.current = { x: event.clientX, y: event.clientY };
      hold(true);
    },
    onPointerMove: (event: PointerEvent<HTMLButtonElement>) => {
      if (!live.peekTarget) return;
      live.tiltX = Math.max(-1, Math.min(1, (event.clientX - origin.current.x) / 140));
      live.tiltY = Math.max(-1, Math.min(1, (event.clientY - origin.current.y) / 140));
    },
    onPointerUp: () => hold(false),
    onPointerCancel: () => hold(false),
    onContextMenu: (event: { preventDefault: () => void }) => event.preventDefault(),
  };

  return (
    <>
      <div className="upper"><h1>{heading}</h1></div>
      <StageSlot>
        <button {...holdProps} className="card-hold" tabIndex={-1} aria-hidden="true">
          {!available ? (
            <span className="flat-card">{holding ? <><small>{card.theme}</small><b>{card.title}</b><strong>{card.answer}</strong><small>{card.note}</small></> : <Eye size={56} />}</span>
          ) : null}
        </button>
      </StageSlot>
      <div className="lower">
        <button
          {...holdProps}
          className={`button hold-button ${seen ? "button-soft" : "button-main"}`}
          data-holding={holding || undefined}
          // Teclado e leitor de tela alternam em vez de segurar.
          onClick={(event) => { if (event.detail === 0) hold(!holding); }}
        ><Eye size={22} strokeWidth={2.6} />{holding ? "Solte para esconder" : seen ? "Espiar de novo" : "Segure para espiar"}</button>
        <motion.div initial={false} animate={{ opacity: seen ? 1 : 0, y: seen ? 0 : 12 }} inert={!seen}>
          <button className="button button-main" type="button" disabled={!seen || holding} onClick={() => { hold(false); onDone(); }}>{done}</button>
        </motion.div>
        <p className="sr-only" aria-live="assertive">{holding ? `${card.theme}. ${card.title}. ${card.label} ${card.answer}.` : ""}</p>
      </div>
    </>
  );
}
