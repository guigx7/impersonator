import Link from "next/link";
import { Logo } from "@/components/logo";
import { PlayerSetup } from "@/components/player-setup";
import { ArrowLeft } from "lucide-react";

export default function StartGamePage() {
  return <main className="page-shell setup-shell"><header className="topbar"><Link className="back-link" href="/" aria-label="Voltar para o início"><ArrowLeft size={22} strokeWidth={3} /></Link><Logo /><span className="topbar-spacer" /></header><PlayerSetup /></main>;
}
