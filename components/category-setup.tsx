"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { categories, CategoryId } from "@/lib/word-bank";

const STORAGE_KEY = "impersonator:categories:v1";

export function CategorySetup() {
  const [selected, setSelected] = useState<CategoryId[]>(["animals", "food", "characters", "celebrities", "places"]);
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const restoreCategories = window.setTimeout(() => {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      try {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) setSelected(parsed.filter((id): id is CategoryId => categories.some((category) => category.id === id)));
      } catch { window.localStorage.removeItem(STORAGE_KEY); }
    }, 0);
    return () => window.clearTimeout(restoreCategories);
  }, []);

  function toggleCategory(id: CategoryId) {
    const category = categories.find((item) => item.id === id);
    if (category?.adult && !adultConfirmed) {
      if (!window.confirm("A categoria Apimentado é indicada para maiores de 18 anos e não contém conteúdo explícito. Deseja habilitá-la?")) return;
      setAdultConfirmed(true);
    }
    setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
    setError("");
  }

  function continueToSettings() {
    if (selected.length === 0) { setError("Escolha pelo menos uma categoria."); return; }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(selected));
    window.location.href = "/configurar-partida";
  }

  return <div className="setup-content category-content"><div className="progress-row"><span>PREPARAÇÃO</span><span>2 de 3</span></div><div className="setup-heading"><h1>Quais são os temas?</h1><p>Escolha uma ou mais categorias para misturar as palavras da rodada.</p></div><div className="category-grid">{categories.map((category) => { const isSelected = selected.includes(category.id); return <button className={`category-card ${isSelected ? "category-selected" : ""}`} type="button" key={category.id} onClick={() => toggleCategory(category.id)} aria-pressed={isSelected}><span className="category-icon" aria-hidden="true">{category.icon}</span><span className="category-card-copy"><strong>{category.name} {category.adult && <small>+18</small>}</strong><span>{category.description}</span><em>{category.entries.length} palavras</em></span><span className="category-check" aria-hidden="true">{isSelected ? "✓" : ""}</span></button>; })}</div><div className="selection-tools"><button className="text-button" type="button" onClick={() => setSelected(categories.filter((category) => !category.adult || adultConfirmed).map((category) => category.id))}>Selecionar todas</button><button className="text-button" type="button" onClick={() => setSelected([])}>Limpar seleção</button></div>{error && <p className="form-error" role="alert">⚠ {error}</p>}<div className="setup-footer"><Link className="button button-secondary" href="/jogar">Voltar</Link><button className="button button-primary" type="button" onClick={continueToSettings}>Continuar <span aria-hidden="true">→</span></button></div></div>;
}
