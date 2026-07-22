import Link from "next/link";
import { Logo } from "@/components/logo";
import { GameSettings } from "@/components/game-settings";
import { ArrowLeft } from "lucide-react";

export default function ConfigureGamePage() { return <main className="page-shell setup-shell"><header className="topbar"><Link className="back-link" href="/categorias" aria-label="Voltar para categorias"><ArrowLeft size={22} strokeWidth={3} /></Link><Logo /><span className="topbar-spacer" /></header><GameSettings /></main>; }
