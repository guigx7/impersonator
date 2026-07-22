import { AppLink } from "@/components/app-link";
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
      <nav className="home-actions" aria-label="Menu principal">
        <AppLink href="/jogar" variant="primary">Começar partida <span aria-hidden="true">→</span></AppLink>
        <AppLink href="/como-jogar">Como jogar <span aria-hidden="true">?</span></AppLink>
        <AppLink href="/configuracoes" variant="ghost">Configurações <span aria-hidden="true">⚙</span></AppLink>
      </nav>
      <p className="phone-note"><span aria-hidden="true">✦</span> Passe o celular. Cada papel é secreto.</p>
    </main>
  );
}
