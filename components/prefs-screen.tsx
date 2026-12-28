"use client";

import { useMemo, useState } from "react";
import { Dialog, Switch } from "@/components/ui/controls";
import { Sheet, StageSlot, TopBar, useScene } from "@/components/ui/screen";
import type { Scene } from "@/store/stage";
import { useTable } from "@/store/table";

export function PrefsScreen() {
  const { prefs, setPrefs, eraseEverything } = useTable();
  const [asking, setAsking] = useState(false);

  useScene(useMemo<Scene>(() => ({
    tone: "sky",
    framing: { width: 4.6, height: 2.8, lookY: 1.1, tilt: 0.12 },
    actors: [
      { id: "tutu", x: -0.95, z: 0, turn: 0.15, mood: prefs.sound ? "cheer" : "idle" },
      { id: "zeco", x: 0.95, z: 0, turn: -0.15, mood: prefs.sound ? "cheer" : "idle" },
    ],
  }), [prefs.sound]));

  return (
    <main className="screen split">
      <TopBar back="/" backLabel="Voltar ao início" />
      <StageSlot />
      <Sheet>
        <h1>Preferências</h1>
        <div className="group">
          <Switch title="Sons" detail="Alarme, tambores e efeitos" checked={prefs.sound} onChange={(sound) => setPrefs({ sound })} />
          <Switch title="Vibração" detail="Nos aparelhos que permitem" checked={prefs.haptics} onChange={(haptics) => setPrefs({ haptics })} />
          <Switch title="Menos movimento" detail="Acalma os bonecos e as transições" checked={prefs.calm} onChange={(calm) => setPrefs({ calm })} />
        </div>
        <button className="link-button" type="button" onClick={() => setAsking(true)}>Apagar dados deste aparelho</button>
      </Sheet>
      <Dialog open={asking} onClose={() => setAsking(false)} title="Apagar tudo?">
        <p>A turma, as regras e a partida em andamento somem deste aparelho. Não dá para desfazer.</p>
        <div className="button-row">
          <button className="button button-soft" type="button" onClick={() => setAsking(false)}>Manter</button>
          <button className="button button-danger" type="button" onClick={() => { eraseEverything(); setAsking(false); }}>Apagar tudo</button>
        </div>
      </Dialog>
    </main>
  );
}
