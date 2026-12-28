"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MessageCircleQuestion, Pause, Play } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Dialog } from "@/components/ui/controls";
import { Portrait } from "@/components/ui/portrait";
import { StageSlot, useScene } from "@/components/ui/screen";
import { circle, circleFraming } from "@/lib/formation";
import { addTime, endClock, pauseClock, remainingSeconds, resumeClock, startVoting, type Session } from "@/lib/game";
import { prompts } from "@/lib/prompts";
import { shuffle } from "@/lib/random";
import { sfx } from "@/lib/sfx";
import type { Scene, Tone } from "@/store/stage";
import { useTable } from "@/store/table";

const pad = (value: number) => String(value).padStart(2, "0");

/** Impede a tela de apagar no meio da conversa. */
function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let active = true;
    const request = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const next = await navigator.wakeLock?.request("screen");
        if (active) lock = next ?? null;
        else void next?.release();
      } catch {
        // Bateria fraca ou navegador sem suporte: a tela segue o padrão do aparelho.
      }
    };
    void request();
    document.addEventListener("visibilitychange", request);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", request);
      void lock?.release();
    };
  }, []);
}

export function Playing({ session, onForgot }: { session: Session; onForgot: (player: number) => void }) {
  const setSession = useTable((state) => state.setSession);
  const [remaining, setRemaining] = useState(() => remainingSeconds(session, Date.now()));
  const [deck] = useState(() => shuffle(prompts));
  const [prompt, setPrompt] = useState(-1);
  const [asking, setAsking] = useState(false);
  const lastTick = useRef(remaining);
  const paused = session.endsAt === null;
  useWakeLock();

  useEffect(() => {
    const update = () => {
      const seconds = remainingSeconds(session, Date.now());
      setRemaining(seconds);
      if (seconds === 0) setSession(endClock);
      else if (seconds !== lastTick.current && seconds <= 10 && !paused) sfx.tick();
      lastTick.current = seconds;
    };
    update();
    const timer = window.setInterval(update, 200);
    return () => window.clearInterval(timer);
  }, [paused, session, setSession]);

  const total = session.settings.gameDurationMinutes * 60;
  const tone: Tone = remaining <= 30 ? "alarm" : remaining <= total / 2 ? "mango" : "mint";
  const { avatars, starter } = session;
  useScene(useMemo<Scene>(() => {
    const spots = circle(avatars.length);
    return {
      tone,
      framing: circleFraming(avatars.length),
      actors: avatars.map((id, index) => ({ ...spots[index], id, mood: paused ? "idle" : "chat", onPoke: sfx.tap })),
    };
  }, [avatars, paused, tone]));

  const digits = `${pad(Math.floor(remaining / 60))}:${pad(remaining % 60)}`;
  return (
    <>
      <div className="upper">
        <time className="clock" data-urgent={remaining <= 10 || undefined} data-paused={paused || undefined} dateTime={`PT${remaining}S`} aria-label={`${Math.floor(remaining / 60)} minutos e ${remaining % 60} segundos`}>
          {[...digits].map((digit, index) => <span key={index} data-colon={digit === ":" || undefined}>{digit}</span>)}
        </time>
        <p>{paused ? "Tempo parado" : `${session.players[starter]} dá a primeira pista`}</p>
      </div>
      <StageSlot />
      <div className="lower">
        <button className="prompt" type="button" onClick={() => { sfx.tap(); setPrompt((current) => (current + 1) % deck.length); }}>
          <MessageCircleQuestion size={26} strokeWidth={2.4} />
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={prompt} initial={{ rotateX: 80, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} exit={{ rotateX: -80, opacity: 0 }} transition={{ duration: 0.14 }}>
              {prompt < 0 ? "A conversa travou? Toque para puxar assunto." : deck[prompt]}
            </motion.span>
          </AnimatePresence>
        </button>
        <div className="button-row">
          <button className="button button-soft" type="button" onClick={() => { sfx.tap(); setSession((current) => paused ? resumeClock(current, Date.now()) : pauseClock(current, Date.now())); }}>
            {paused ? <Play size={20} fill="currentColor" /> : <Pause size={20} fill="currentColor" />}{paused ? "Voltar" : "Pausar"}
          </button>
          <button className="button button-soft" type="button" onClick={() => { sfx.pop(); setSession((current) => addTime(current, 60)); }}>+1 minuto</button>
        </div>
        <button className="button button-main" type="button" onClick={() => { sfx.pop(); setSession(startVoting); }}>Votar agora</button>
        <button className="link-button" type="button" onClick={() => setAsking(true)}>Esqueci minha carta</button>
      </div>
      <Dialog open={asking} onClose={() => setAsking(false)} title="De quem é a carta?">
        <div className="people">
          {session.players.map((name, index) => (
            <button key={index} type="button" className="person" onClick={() => onForgot(index)}><Portrait id={avatars[index]} size={56} /><span>{name}</span></button>
          ))}
        </div>
        <button className="button button-soft" type="button" onClick={() => setAsking(false)}>Cancelar</button>
      </Dialog>
    </>
  );
}

export function TimeUp({ session }: { session: Session }) {
  const setSession = useTable((state) => state.setSession);
  const { avatars } = session;
  useEffect(() => {
    sfx.alarm();
    return sfx.stopAlarm;
  }, []);
  useScene(useMemo<Scene>(() => {
    const spots = circle(avatars.length);
    return {
      tone: "alarm",
      framing: { ...circleFraming(avatars.length), orbit: false },
      actors: avatars.map((id, index) => ({ ...spots[index], id, mood: "cheer", turn: 0 })),
    };
  }, [avatars]));

  return (
    <>
      <div className="upper" role="alert">
        <motion.h1 className="shout" initial={{ scale: 0.4, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 420, damping: 13 }}>Acabou o tempo!</motion.h1>
        <p>Ninguém fala mais nada. Hora de votar.</p>
      </div>
      <StageSlot />
      <div className="lower">
        <button className="button button-main" type="button" onClick={() => { sfx.pop(); setSession(startVoting); }}>Ir para a votação</button>
      </div>
    </>
  );
}
