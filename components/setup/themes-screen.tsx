"use client";

import { useRouter } from "next/navigation";
import { useCallback, useMemo } from "react";
import { Check } from "lucide-react";
import { SetupSteps, Sheet, StageSlot, TopBar, useScene } from "@/components/ui/screen";
import { sfx } from "@/lib/sfx";
import { categories, type CategoryId } from "@/lib/word-bank";
import type { Scene } from "@/store/stage";
import { useTable } from "@/store/table";

export function ThemesScreen() {
  const router = useRouter();
  const { categoryIds, setCategories } = useTable();

  const toggle = useCallback((id: CategoryId) => {
    const { categoryIds: current } = useTable.getState();
    const removing = current.includes(id);
    setCategories(removing ? current.filter((other) => other !== id) : [...current, id]);
    if (removing) sfx.drop();
    else sfx.pop();
  }, [setCategories]);

  useScene(useMemo<Scene>(() => ({
    tone: "pink",
    framing: { width: 5.6, height: 3.7, lookY: 1.15, tilt: 0.16 },
    actors: [],
    props: { selected: categoryIds, onToggle: toggle },
  }), [categoryIds, toggle]));

  const words = categories.filter((category) => categoryIds.includes(category.id)).reduce((sum, category) => sum + category.entries.length, 0);
  const all = categoryIds.length === categories.length;

  return (
    <main className="screen split">
      <TopBar back="/jogar"><SetupSteps current={2} /><span className="topbar-spacer" /></TopBar>
      <StageSlot />
      <Sheet footer={
        <button className="button button-main" type="button" disabled={categoryIds.length === 0} onClick={() => { sfx.pop(); router.push("/configurar-partida"); }}>
          {categoryIds.length === 0 ? "Escolha pelo menos um tema" : "Definir regras"}
        </button>
      }>
        <div className="heading-row">
          <h1>Sobre o que vai ser?</h1>
          <button className="link-button" type="button" onClick={() => { setCategories(all ? [] : categories.map((category) => category.id)); sfx.tap(); }}>{all ? "Nenhum" : "Todos"}</button>
        </div>
        <div className="theme-list">
          {categories.map((category) => {
            const selected = categoryIds.includes(category.id);
            return (
              <button key={category.id} type="button" className="theme-row" aria-pressed={selected} onClick={() => toggle(category.id)}>
                <span><strong>{category.name}</strong><small>{category.description}</small></span>
                <i aria-hidden="true">{selected ? <Check size={18} strokeWidth={4} /> : null}</i>
              </button>
            );
          })}
        </div>
        <p className="empty-note" aria-live="polite">{words} palavras no baralho.</p>
      </Sheet>
    </main>
  );
}
