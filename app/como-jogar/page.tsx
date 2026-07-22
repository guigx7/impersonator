import Link from "next/link";
import { Logo } from "@/components/logo";

const steps = [
  ["01", "Cadastre os jogadores", "Reúna de 3 a 20 pessoas e dê um nome para cada uma."],
  ["02", "Escolha as categorias", "Misture temas para deixar as palavras imprevisíveis."],
  ["03", "Configure a partida", "Defina impostores, rodadas e tempo de discussão."],
  ["04", "Passe o celular", "Cada pessoa confere seu papel sem deixar ninguém espiar."],
  ["05", "Veja seu papel em segredo", "A maioria recebe a palavra. O impostor recebe apenas uma dica."],
  ["06", "Dê uma pista verbal", "Fale algo relacionado sem entregar a palavra secreta."],
  ["07", "Discuta com o grupo", "Analise as pistas e procure quem parece estar improvisando."],
  ["08", "Vote no suspeito", "Escolha quem você acredita ser o impostor da rodada."],
  ["09", "Revele o resultado", "Se for descoberto, o impostor ainda pode tentar adivinhar a palavra."],
] as const;

export default function HowToPlayPage() {
  return (
    <main className="page-shell guide-shell">
      <header className="topbar guide-topbar"><Link className="back-link" href="/" aria-label="Voltar para o início">←</Link><Logo /><span className="topbar-spacer" /></header>
      <section className="guide-intro"><p className="eyebrow">O BÁSICO</p><h1>Como jogar</h1><p>Um celular, uma palavra secreta e alguém tentando acompanhar a conversa.</p></section>
      <ol className="steps-list">{steps.map(([number, title, text]) => <li className="step-card" key={number}><span className="step-number">{number}</span><div><h2>{title}</h2><p>{text}</p></div></li>)}</ol>
      <section className="rules-card" aria-labelledby="rules-title"><p className="eyebrow">COMBINADOS</p><h2 id="rules-title">Para manter o mistério</h2><ul><li>Jogadores comuns não falam a palavra, parte dela, a primeira letra ou uma tradução direta.</li><li>Não repita exatamente a pista de outra pessoa.</li><li>O impostor deve improvisar usando sua dica e as pistas do grupo.</li></ul></section>
      <Link className="button button-primary guide-back" href="/">Voltar ao início</Link>
    </main>
  );
}
