"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Settings } from "lucide-react";
import { useTall } from "@/components/stage/stage-root";
import { Logo, StageSlot, useScene } from "@/components/ui/screen";
import { crowd, crowdFraming } from "@/lib/formation";
import { sfx } from "@/lib/sfx";
import type { Scene } from "@/store/stage";
import { useTable } from "@/store/table";

const LINEUP = ["zuzu", "pingo", "nino", "lola", "tutu"];

export function HomeScreen() {
  const session = useTable((state) => state.session);
  const tall = useTall();
  const [suspect, setSuspect] = useState(2);

  // O disfarce passa de mão em mão: sempre tem um impostor na fila.
  useEffect(() => {
    const timer = window.setTimeout(() => setSuspect((current) => (current + 1 + Math.floor(Math.random() * 4)) % 5), 4200);
    return () => window.clearTimeout(timer);
  }, [suspect]);

  const scene = useMemo<Scene>(() => ({
    tone: "mint",
    framing: tall ? crowdFraming(5, true) : { width: 9.2, height: 3, lookY: 1.15, tilt: 0.1 },
    actors: crowd(5, tall).map((spot, index) => ({
      ...spot,
      z: tall ? spot.z : [0, 0.5, 0.9, 0.5, 0][index],
      id: LINEUP[index],
      disguised: index === suspect,
      mood: index === suspect ? "sneak" : "idle",
      onPoke: () => {
        if (index !== suspect) return sfx.tap();
        sfx.pop();
        setSuspect((index + 1 + Math.floor(Math.random() * 4)) % 5);
      },
    })),
  }), [suspect, tall]);
  useScene(scene);

  return (
    <main className="screen home">
      <header className="topbar">
        <Logo />
        <Link className="round-button" href="/configuracoes" aria-label="Preferências"><Settings size={22} strokeWidth={2.6} /></Link>
      </header>
      <StageSlot />
      <div className="home-copy">
        <h1>Todo mundo sabe. Menos alguém.</h1>
        <div className="home-actions">
          {session ? <Link className="button button-main" href="/partida" onClick={sfx.pop}>Continuar partida</Link> : null}
          <Link className={`button ${session ? "button-soft" : "button-main"}`} href="/jogar" onClick={sfx.pop}>{session ? "Nova partida" : "Jogar agora"}</Link>
          <Link className="button button-soft" href="/como-jogar" onClick={sfx.tap}>Como jogar</Link>
          <p>De 3 a 20 pessoas, um celular só.</p>
        </div>
      </div>
    </main>
  );
}
