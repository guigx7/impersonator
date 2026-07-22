"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { categories, CategoryId } from "@/lib/word-bank";
import { ArrowLeft, ArrowRight, Beef, Check, Clapperboard, Flame, Globe2, PawPrint, Sparkles, Star } from "lucide-react";
import { motion } from "motion/react";

const STORAGE_KEY = "impersonator:categories:v1";
const categoryIcons = { animals: PawPrint, food: Beef, characters: Clapperboard, celebrities: Star, places: Globe2, spicy: Flame };
const categoryColors = { animals: "mint", food: "yellow", characters: "purple", celebrities: "pink", places: "blue", spicy: "coral" };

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

  return <div className="setup-content category-content"><div className="progress-row"><span className="step-pill">PASSO 2</span><span>2 de 3</span></div><div className="setup-heading"><span className="heading-icon heading-icon-yellow"><Sparkles size={24} strokeWidth={3} /></span><h1>Escolha os temas!</h1><p>Misture categorias para deixar cada rodada imprevisível.</p></div><motion.div className="category-grid" initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: .05 } } }}>{categories.map((category) => { const isSelected = selected.includes(category.id); const Icon = categoryIcons[category.id]; return <motion.button variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }} whileTap={{ scale: .96 }} className={`category-card category-${categoryColors[category.id]} ${isSelected ? "category-selected" : ""}`} type="button" key={category.id} onClick={() => toggleCategory(category.id)} aria-pressed={isSelected}><span className="category-icon" aria-hidden="true"><Icon size={26} strokeWidth={2.8} /></span><span className="category-card-copy"><strong>{category.name} {category.adult && <small>+18</small>}</strong><span>{category.description}</span><em>{category.entries.length} palavras</em></span><span className="category-check" aria-hidden="true">{isSelected && <Check size={17} strokeWidth={4} />}</span></motion.button>; })}</motion.div><div className="selection-tools"><button className="text-button" type="button" onClick={() => setSelected(categories.filter((category) => !category.adult || adultConfirmed).map((category) => category.id))}>Selecionar todas</button><button className="text-button danger-text" type="button" onClick={() => setSelected([])}>Limpar seleção</button></div>{error && <p className="form-error" role="alert">! {error}</p>}<div className="setup-footer"><Link className="button button-secondary" href="/jogar"><ArrowLeft size={20} /> Voltar</Link><button className="button button-primary" type="button" onClick={continueToSettings}>Continuar <ArrowRight size={20} strokeWidth={3} /></button></div></div>;
}
