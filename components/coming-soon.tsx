import Link from "next/link";
import { Logo } from "@/components/logo";

export function ComingSoon({ title, description }: { title: string; description: string }) {
  return <main className="page-shell empty-shell"><header className="topbar"><Logo /></header><section className="empty-state"><div className="hero-emblem" aria-hidden="true"><span>✦</span></div><p className="eyebrow">PRÓXIMA ETAPA</p><h1>{title}</h1><p>{description}</p><Link className="button button-primary" href="/">Voltar ao início <span aria-hidden="true">←</span></Link></section></main>;
}
