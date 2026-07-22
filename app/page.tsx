import { HomeActions } from "@/components/home-actions";
import { HeroCharacters } from "@/components/hero-characters";
import { Logo } from "@/components/logo";
import { Settings } from "lucide-react";

export default function HomePage() {
  return (
    <main className="page-shell home-shell">
      <header className="topbar"><Logo /><a className="topbar-icon icon-control" href="/configuracoes" aria-label="Configurações"><Settings size={20} strokeWidth={3} /></a></header>
      <section className="hero" aria-labelledby="home-title">
        <HeroCharacters />
        <p className="eyebrow sticker-label">JOGO PARA A GALERA</p>
        <h1 id="home-title">Todo mundo sabe.<br /><em>Menos alguém.</em></h1>
        <p className="hero-copy">Pistas, blefe e boas risadas no mesmo celular.</p>
      </section>
      <HomeActions />
      <p className="phone-note"><span aria-hidden="true">✦</span> Um celular. Muitos suspeitos.</p>
    </main>
  );
}
