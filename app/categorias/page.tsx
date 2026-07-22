import Link from "next/link";
import { Logo } from "@/components/logo";
import { CategorySetup } from "@/components/category-setup";
import { ArrowLeft } from "lucide-react";

export default function CategoriesPage() { return <main className="page-shell setup-shell"><header className="topbar"><Link className="back-link" href="/jogar" aria-label="Voltar para jogadores"><ArrowLeft size={22} strokeWidth={3} /></Link><Logo /><span className="topbar-spacer" /></header><CategorySetup /></main>; }
