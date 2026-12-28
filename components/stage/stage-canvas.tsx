"use client";

import { useEffect, useRef, useState } from "react";
import { Environment, Lightformer, PerformanceMonitor, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Confetti } from "@/components/stage/confetti";
import { INK, vinyl } from "@/components/stage/materials";
import { SecretCard } from "@/components/stage/secret-card";
import { ThemeProps } from "@/components/stage/theme-props";
import { Toy } from "@/components/stage/toy";
import { useStage, type Actor } from "@/store/stage";

const damp = THREE.MathUtils.damp;
const FOV = 26;

/** Enquadra a cena dentro do espaço que a tela reservou para o palco. */
function CameraRig({ calm }: { calm: boolean }) {
  const view = useRef({ ready: false, x: 0, y: 0, scale: 100, lookY: 1, tilt: 0.14, orbit: 0, slot: null as HTMLElement | null, settled: 0 });

  useFrame(({ camera, size }, rawDelta) => {
    const { slot, scene } = useStage.getState();
    if (!(camera instanceof THREE.PerspectiveCamera) || !slot) return;
    const rect = slot.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    const { framing } = scene;
    const delta = Math.min(rawDelta, 0.05);
    const state = view.current;
    const speed = state.ready ? 5.5 : 1000;
    state.ready = true;

    state.x = damp(state.x, rect.left + rect.width / 2, speed, delta);
    state.y = damp(state.y, rect.top + rect.height / 2, speed, delta);
    state.scale = damp(state.scale, Math.min(rect.width / framing.width, rect.height / framing.height), speed, delta);
    state.lookY = damp(state.lookY, framing.lookY, speed, delta);
    state.tilt = damp(state.tilt, framing.tilt, speed, delta);
    state.orbit = framing.orbit && !calm
      ? state.orbit + delta * 0.11
      : damp(state.orbit, Math.round(state.orbit / (Math.PI * 2)) * Math.PI * 2, 4, delta);

    const distance = size.height / (2 * state.scale * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
    camera.position.set(
      Math.sin(state.orbit) * Math.cos(state.tilt) * distance,
      state.lookY + Math.sin(state.tilt) * distance,
      Math.cos(state.orbit) * Math.cos(state.tilt) * distance,
    );
    camera.lookAt(0, state.lookY, 0);
    camera.near = Math.max(0.1, distance - 16);
    camera.far = distance + 40;
    camera.setViewOffset(size.width, size.height, size.width / 2 - state.x, size.height / 2 - state.y, size.width, size.height);
  });
  return null;
}

/** Mantém em cena quem está saindo até a animação de saída terminar. */
function Cast({ calm }: { calm: boolean }) {
  const actors = useStage((state) => state.scene.actors);
  const [roster, setRoster] = useState<Actor[]>(actors);
  const present = new Set(actors.map((actor) => actor.id));
  const leaving = roster.filter((actor) => !present.has(actor.id));

  useEffect(() => {
    const timer = window.setTimeout(() => setRoster(actors), 450);
    return () => window.clearTimeout(timer);
  }, [actors]);

  return [...actors, ...leaving].map((actor) => (
    <Toy key={actor.id} actor={actor} leaving={!present.has(actor.id)} calm={calm} />
  ));
}

function Spotlight() {
  const beam = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (beam.current) beam.current.rotation.z = Math.sin(clock.elapsedTime * 1.3) * 0.03;
  });
  return (
    <>
      <group ref={beam} position={[0, 7, 0]}>
        <mesh position={[0, -3.5, 0]}>
          <cylinderGeometry args={[0.35, 1.9, 7, 48, 1, true]} />
          <meshBasicMaterial color="#fff3c4" transparent opacity={0.07} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <circleGeometry args={[1.9, 64]} />
        <meshBasicMaterial color="#fff3c4" transparent opacity={0.26} depthWrite={false} />
      </mesh>
    </>
  );
}

function Podium({ heights }: { heights: number[] }) {
  const colors = ["#ffffff", "#f4719a", "#8a5ce6"];
  return heights.map((height, index) => (
    <RoundedBox
      key={index}
      args={[1.75, height, 1.7]}
      radius={0.12}
      position={[[0, -1.9, 1.9][index], height / 2, 0]}
      material={vinyl(colors[index])}
      castShadow
      receiveShadow
    />
  ));
}

function World({ calm }: { calm: boolean }) {
  const { card, props, spotlight, podium, confetti } = useStage((state) => state.scene);
  return (
    <>
      <CameraRig calm={calm} />
      <hemisphereLight args={["#ffffff", "#c9b8ff", 1.1]} />
      <directionalLight
        position={[3.5, 9, 6]}
        intensity={2.1}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-radius={5}
      />
      {/* Estúdio montado em código: nada é baixado para iluminar a cena. */}
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 6, 3]} rotation={[Math.PI / 2, 0, 0]} scale={[9, 4, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-6, 2, 3]} rotation={[0, Math.PI / 2, 0]} scale={[4, 6, 1]} />
        <Lightformer form="rect" intensity={1} position={[6, 2, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[4, 6, 1]} />
        <Lightformer form="rect" intensity={0.7} position={[0, 1, 8]} rotation={[0, Math.PI, 0]} scale={[12, 6, 1]} color="#ffeedd" />
      </Environment>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow visible={!card} raycast={() => null}>
        <planeGeometry args={[80, 80]} />
        <shadowMaterial color={INK} opacity={0.24} />
      </mesh>
      <Cast calm={calm} />
      {card ? <SecretCard key={card.key} content={card} calm={calm} /> : null}
      {props ? <ThemeProps selected={props.selected} calm={calm} onToggle={props.onToggle} /> : null}
      {spotlight ? <Spotlight /> : null}
      {podium ? <Podium heights={podium} /> : null}
      {confetti && !calm ? <Confetti key={confetti} /> : null}
    </>
  );
}

export default function StageCanvas({ calm }: { calm: boolean }) {
  const [dpr, setDpr] = useState(1.75);
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, dpr]}
      camera={{ fov: FOV, position: [0, 1, 14] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NoToneMapping; }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <World calm={calm} />
    </Canvas>
  );
}
