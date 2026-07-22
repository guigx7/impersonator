import Link from "next/link";
import { Logo } from "@/components/logo";
import { CategorySetup } from "@/components/category-setup";

export default function CategoriesPage() { return <main className="page-shell setup-shell"><header className="topbar"><Link className="back-link" href="/jogar" aria-label="Voltar para jogadores">←</Link><Logo /><span className="topbar-spacer" /></header><CategorySetup /></main>; }
