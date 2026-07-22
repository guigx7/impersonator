import { HomeActions } from "@/components/home-actions";
import { Logo } from "@/components/logo";

export default function HomePage() {
  return (
    <main className="page-shell home-shell">
      <header className="topbar"><Logo /><span className="topbar-icon" aria-label="Configurações">⚙</span></header>
      <section className="hero" aria-labelledby="home-title">
        <div className="hero-emblem" aria-hidden="true"><span>?</span></div>
        <p className="eyebrow">JOGO PRESENCIAL · UM CELULAR</p>
        <h1 id="home-title">Todo mundo sabe.<br /><em>Menos alguém.</em></h1>
        <p className="hero-copy">Descubra quem está improvisando antes que descubram você.</p>
      </section>
      <HomeActions />
      <p className="phone-note"><span aria-hidden="true">✦</span> Passe o celular. Cada papel é secreto.</p>
    </main>
  );
}
