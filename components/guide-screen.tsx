"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTall } from "@/components/stage/stage-root";
import { StageSlot, TopBar, useScene } from "@/components/ui/screen";
import { circle, circleFraming, crowd, crowdFraming } from "@/lib/formation";
import { sfx } from "@/lib/sfx";
import { live, type Actor, type Scene } from "@/store/stage";

const CAST = ["mimi", "joca", "zeco", "babi", "bilu"];
const lineup = (tall: boolean, change: (index: number) => Partial<Actor>): Actor[] =>
  crowd(5, tall).map((spot, index) => ({ ...spot, id: CAST[index], ...change(index) }));

const stepsFor = (tall: boolean): { title: string; text: string; scene: Scene }[] => [
  {
    title: "Uma palavra para a turma",
    text: "Quase todo mundo recebe a mesma palavra secreta.",
    scene: { tone: "mango", framing: crowdFraming(5, tall), actors: lineup(tall, () => ({ mood: "cheer" })) },
  },
  {
    title: "Uma dica para o Impersonator",
    text: "Quem está disfarçado não sabe a palavra. Recebe só uma dica e precisa se misturar.",
    scene: { tone: "pink", framing: crowdFraming(5, tall), actors: lineup(tall, (index) => index === (tall ? 1 : 2) ? { disguised: true, mood: "sneak", z: 0.8 } : {}) },
  },
  {
    title: "Segure a carta para espiar",
    text: "O celular passa de mão em mão. A carta só mostra o segredo enquanto você segura.",
    scene: {
      tone: "lilac",
      framing: { width: 3.4, height: 5, lookY: 1.78, tilt: 0.04 },
      actors: [{ id: "zeco", x: 0, z: 0, y: 1.6 }],
      card: { key: "guide", theme: "Tema: Animais", title: "Você sabe a palavra", label: "A palavra é", answer: "Capivara", note: "Dê uma pista boa, mas não óbvia demais." },
    },
  },
  {
    title: "Conversem até o tempo acabar",
    text: "Cada um solta pistas sobre a palavra. Vaga demais levanta suspeita, óbvia demais entrega o jogo.",
    scene: { tone: "mint", framing: circleFraming(5), actors: circle(5).map((spot, index) => ({ ...spot, id: CAST[index], mood: "chat" })) },
  },
  {
    title: "Apontem o suspeito",
    text: "Votem juntos ou em segredo. Se pegarem o Impersonator, ele ainda pode adivinhar a palavra e roubar a vitória.",
    scene: { tone: "night", framing: { width: 4.4, height: 3.6, lookY: 1.3, tilt: 0.12 }, spotlight: true, actors: [{ id: "babi", x: 0, z: 0, mood: "spin" }] },
  },
  {
    title: "Somem pontos e repitam",
    text: "Turma venceu: 1 ponto para cada. Impersonator venceu: 2 pontos. No voto secreto, acertar o suspeito vale mais 1.",
    scene: {
      tone: "mango",
      framing: { width: 6.6, height: 4, lookY: 1.6, tilt: 0.1 },
      podium: [1.1, 0.7, 0.45],
      confetti: "guide",
      actors: [
        { id: "joca", x: 0, z: 0, y: 1.1, mood: "cheer" },
        { id: "mimi", x: -1.9, z: 0, y: 0.7 },
        { id: "bilu", x: 1.9, z: 0, y: 0.45 },
      ],
    },
  },
];

export function GuideScreen() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const tall = useTall();
  const steps = useMemo(() => stepsFor(tall), [tall]);
  const step = steps[index];
  useScene(step.scene);

  const hasCard = Boolean(step.scene.card);
  useEffect(() => {
    if (!hasCard) return;
    live.peek = 0;
    const show = window.setTimeout(() => { live.peekTarget = 1; }, 1100);
    return () => {
      window.clearTimeout(show);
      live.peekTarget = 0;
    };
  }, [hasCard]);

  const last = index === steps.length - 1;
  return (
    <main className="screen solo">
      <TopBar back="/" backLabel="Voltar ao início">
        <div className="dots" role="img" aria-label={`Passo ${index + 1} de ${steps.length}`}>
          {steps.map((item, dot) => <i key={item.title} data-on={dot <= index || undefined} />)}
        </div>
        <span className="topbar-spacer" />
      </TopBar>
      <StageSlot />
      <div className="lower" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div className="guide-copy" key={index} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} transition={{ duration: 0.18 }}>
            <h1>{step.title}</h1>
            <p>{step.text}</p>
          </motion.div>
        </AnimatePresence>
        <div className="button-row">
          <button className="button button-soft" type="button" disabled={index === 0} onClick={() => { sfx.tap(); setIndex(index - 1); }}>Anterior</button>
          <button className="button button-main" type="button" onClick={() => { sfx.pop(); if (last) router.push("/jogar"); else setIndex(index + 1); }}>{last ? "Montar a turma" : "Próximo"}</button>
        </div>
      </div>
    </main>
  );
}
