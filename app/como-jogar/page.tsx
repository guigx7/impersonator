import Link from "next/link";
import { Logo } from "@/components/logo";
import { CharacterAvatar } from "@/components/character-avatar";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, Eye, Settings2, Sparkles, Tags, UserPlus, Vote } from "lucide-react";

const steps = [
  [UserPlus, "Cadastre a turma", "Cada jogador ganha um personagem colorido."],
  [Tags, "Escolha os temas", "Misture categorias para criar partidas imprevisíveis."],
  [Settings2, "Prepare a partida", "Defina os Impersonators e a duração do jogo."],
  [Eye, "Revele em segredo", "Arraste a folha para cima e descubra seu papel."],
  [Clock3, "Joguem no tempo", "Conversem e deem pistas livremente até o alarme tocar."],
  [Vote, "Escolha o mais votado", "A turma vota pessoalmente e registra um único suspeito."],
  [CheckCircle2, "Veja o resultado", "Descubra quem enganou a turma e marque os pontos."],
] as const;

export default function HowToPlayPage() {
  return (
    <main className="page-shell guide-shell">
      <header className="topbar guide-topbar"><Link className="back-link" href="/" aria-label="Voltar para o início"><ArrowLeft size={22} strokeWidth={3} /></Link><Logo /><span className="topbar-spacer" /></header>
      <section className="guide-intro"><div className="guide-character"><CharacterAvatar id="lola" size="lg" decorative /><span><Sparkles size={18} /></span></div><p className="eyebrow sticker-label">SEM COMPLICAÇÃO</p><h1>Como jogar</h1><p>Um celular, uma palavra secreta e uma turma cheia de suspeitos.</p></section>
      <ol className="steps-list">{steps.map(([Icon, title, text], index) => <li className={`step-card step-color-${index % 4}`} key={title}><span className="step-number"><Icon size={22} strokeWidth={2.7} /></span><div><small>PASSO {index + 1}</small><h2>{title}</h2><p>{text}</p></div></li>)}</ol>
      <Link className="button button-primary guide-back" href="/">Entendi! <ArrowRight size={20} strokeWidth={3} /></Link>
    </main>
  );
}
