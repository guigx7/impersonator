"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { motion } from "motion/react";
import { useStage, type Scene } from "@/store/stage";

/** Publica a cena 3D da tela. Memorize o objeto para não reconstruir o palco à toa. */
export function useScene(scene: Scene) {
  const setScene = useStage((state) => state.setScene);
  useEffect(() => setScene(scene), [scene, setScene]);
}

/** Espaço vazio que a câmera usa como moldura. */
export function StageSlot({ children, className = "" }: { children?: ReactNode; className?: string }) {
  const setSlot = useStage((state) => state.setSlot);
  return <div className={`slot ${className}`} ref={setSlot}>{children}</div>;
}

export function Logo() {
  return <Image className="logo" src="/logo.png" alt="Impersonator" width={176} height={44} priority />;
}

export function TopBar({ back, backLabel = "Voltar", children }: { back?: string; backLabel?: string; children?: ReactNode }) {
  return (
    <header className="topbar">
      {back ? <Link className="round-button" href={back} aria-label={backLabel}><ArrowLeft size={22} strokeWidth={2.8} /></Link> : <Logo />}
      {children}
    </header>
  );
}

/** Folha branca que sobe do rodapé no celular e fica à direita em telas largas. */
export function Sheet({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <motion.section
      className="sheet"
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 32 }}
    >
      <div className="sheet-body">{children}</div>
      {footer ? <div className="sheet-footer">{footer}</div> : null}
    </motion.section>
  );
}

export function SetupSteps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <ol className="setup-steps" aria-label={`Etapa ${current} de 3`}>
      {[["Turma", "/jogar"], ["Temas", "/categorias"], ["Regras", "/configurar-partida"]].map(([name, href], index) => (
        <li key={href} aria-current={index + 1 === current ? "step" : undefined}>
          {index + 1 < current ? <Link href={href}>{name}</Link> : <span>{name}</span>}
        </li>
      ))}
    </ol>
  );
}
