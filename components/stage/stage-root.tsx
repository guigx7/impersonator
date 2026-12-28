"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { unlockAudio } from "@/lib/sfx";
import { useStage } from "@/store/stage";
import { useTable } from "@/store/table";

const StageCanvas = dynamic(() => import("@/components/stage/stage-canvas"), { ssr: false });

/** Sem WebGL o jogo continua: as telas têm equivalente em HTML para tudo que é 3D. */
class StageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    useStage.getState().setAvailable(false);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function useMedia(media: string) {
  return useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia(media);
      query.addEventListener("change", notify);
      return () => query.removeEventListener("change", notify);
    },
    () => window.matchMedia(media).matches,
    () => false,
  );
}

export function useCalm() {
  const preferred = useMedia("(prefers-reduced-motion: reduce)");
  const chosen = useTable((state) => state.prefs.calm);
  return preferred || chosen;
}

/** Celular em pé: o palco é mais alto do que largo. */
export function useTall() {
  return useMedia("(max-width: 859px) and (orientation: portrait)");
}

export function StageRoot({ children }: { children: ReactNode }) {
  const calm = useCalm();
  const tone = useStage((state) => state.scene.tone);
  const hydrate = useTable((state) => state.hydrate);

  useEffect(() => {
    hydrate();
    window.addEventListener("pointerdown", unlockAudio);
    return () => window.removeEventListener("pointerdown", unlockAudio);
  }, [hydrate]);

  return (
    <MotionConfig reducedMotion={calm ? "always" : "never"}>
      <div className="world" data-tone={tone} data-calm={calm || undefined}>
        <div className="stage" aria-hidden="true">
          <StageBoundary><StageCanvas calm={calm} /></StageBoundary>
        </div>
        {children}
      </div>
    </MotionConfig>
  );
}
