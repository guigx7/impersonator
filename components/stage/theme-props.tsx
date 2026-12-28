"use client";

import { useRef, type ReactNode } from "react";
import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { gloss, INK, shapes, vinyl } from "@/components/stage/materials";
import type { CategoryId } from "@/lib/word-bank";

function Paw() {
  const fur = vinyl("#8a5ce6");
  const pad = vinyl("#ffb3c8");
  return (
    <group rotation={[-0.15, 0, 0]}>
      <mesh geometry={shapes.ball} material={fur} scale={[0.62, 0.55, 0.3]} castShadow />
      <mesh geometry={shapes.ball} material={pad} position={[0, -0.06, 0.2]} scale={[0.34, 0.27, 0.15]} />
      {[[-0.5, 0.46], [-0.18, 0.7], [0.18, 0.7], [0.5, 0.46]].map(([x, y]) => (
        <group key={x} position={[x, y, 0]}>
          <mesh geometry={shapes.ball} material={fur} scale={[0.2, 0.25, 0.2]} castShadow />
          <mesh geometry={shapes.ball} material={pad} position={[0, 0, 0.12]} scale={[0.11, 0.14, 0.1]} />
        </group>
      ))}
    </group>
  );
}

function Burger() {
  return (
    <group rotation={[0.2, 0, 0]} position={[0, -0.05, 0]}>
      <mesh geometry={shapes.cylinder} material={vinyl("#f5a742")} position={[0, -0.32, 0]} scale={[0.66, 0.22, 0.66]} castShadow />
      <mesh geometry={shapes.cylinder} material={vinyl("#7a3b2e")} position={[0, -0.12, 0]} scale={[0.72, 0.2, 0.72]} castShadow />
      <mesh geometry={shapes.cylinder} material={vinyl("#ffd84a")} position={[0, 0.02, 0]} scale={[0.75, 0.06, 0.75]} />
      <mesh geometry={shapes.cylinder} material={vinyl("#4fcf7a")} position={[0, 0.09, 0]} scale={[0.79, 0.08, 0.79]} />
      <mesh geometry={shapes.dome} material={vinyl("#f5a742")} position={[0, 0.13, 0]} scale={[0.72, 0.55, 0.72]} castShadow />
      {[[0, 0.62, 0.22], [-0.3, 0.52, 0.28], [0.32, 0.53, 0.24], [0.12, 0.42, 0.53], [-0.12, 0.45, 0.5]].map(([x, y, z]) => (
        <mesh key={`${x}${z}`} geometry={shapes.ball} material={vinyl("#fff6dd")} position={[x, y, z]} scale={[0.05, 0.03, 0.035]} />
      ))}
    </group>
  );
}

function Clapper() {
  const dark = gloss(INK);
  const light = vinyl("#ffffff");
  return (
    <group rotation={[0, -0.25, 0]}>
      <RoundedBox args={[1.35, 0.85, 0.16]} radius={0.07} position={[0, -0.2, 0]} material={dark} castShadow />
      <mesh geometry={shapes.moustache} material={vinyl("#ffc02e")} position={[0, -0.22, 0.12]} scale={0.7} />
      <group position={[-0.62, 0.28, 0]} rotation={[0, 0, 0.3]}>
        <RoundedBox args={[1.35, 0.24, 0.16]} radius={0.05} position={[0.66, 0.05, 0]} material={dark} castShadow />
        {[0.2, 0.58, 0.96].map((x) => (
          <RoundedBox key={x} args={[0.17, 0.25, 0.17]} radius={0.02} position={[x, 0.05, 0.004]} material={light} />
        ))}
      </group>
    </group>
  );
}

function Star() {
  return <mesh geometry={shapes.star} material={gloss("#ffc02e")} scale={0.68} castShadow />;
}

function Globe() {
  const land = vinyl("#5fd48b");
  return (
    <group>
      <mesh geometry={shapes.ball} material={vinyl("#3f8efc")} scale={0.6} castShadow />
      {[[-0.22, 0.2, 0.44, 0.28], [0.26, -0.12, 0.42, 0.25], [0.12, 0.42, 0.3, 0.18], [-0.3, -0.28, 0.32, 0.18]].map(([x, y, z, size]) => (
        <mesh key={x} geometry={shapes.ball} material={land} position={[x, y, z]} scale={[size, size * 0.8, size * 0.62]} />
      ))}
      <mesh geometry={shapes.ring} material={vinyl("#ffffff")} rotation={[Math.PI / 2 - 0.35, 0.2, 0]} scale={[0.82, 0.82, 0.3]} castShadow />
    </group>
  );
}

const items: { id: CategoryId; x: number; z: number; node: ReactNode }[] = [
  { id: "animals", x: -1.75, z: -0.5, node: <Paw /> },
  { id: "food", x: 0, z: -0.8, node: <Burger /> },
  { id: "characters", x: 1.8, z: -0.5, node: <Clapper /> },
  { id: "celebrities", x: -0.95, z: 0.9, node: <Star /> },
  { id: "places", x: 0.95, z: 0.9, node: <Globe /> },
];

function Prop({ item, selected, calm, onToggle }: { item: typeof items[number]; selected: boolean; calm: boolean; onToggle: () => void }) {
  const group = useRef<THREE.Group>(null);
  const spring = useRef({ value: 0, speed: 0, turn: 0 });
  useFrame(({ clock }, rawDelta) => {
    if (!group.current) return;
    const delta = Math.min(rawDelta, 0.05);
    const state = spring.current;
    state.speed += (((selected ? 1 : 0.62) - state.value) * 170 - state.speed * 13) * delta;
    state.value = Math.max(0.001, state.value + state.speed * delta);
    state.turn = THREE.MathUtils.damp(state.turn, selected ? 0 : Math.PI * 0.85, 7, delta);
    const float = selected && !calm ? Math.sin(clock.elapsedTime * 1.9 + item.x * 2) : 0;
    group.current.scale.setScalar(state.value);
    group.current.position.y = item.z > 0 ? 0.62 * state.value + 0.06 : 1.55 * state.value;
    group.current.position.y += float * 0.07;
    group.current.rotation.y = state.turn + float * 0.16;
  });
  return (
    <group ref={group} position={[item.x, 0, item.z]} scale={0.001} onPointerDown={(event) => { event.stopPropagation(); onToggle(); }}>
      {item.node}
    </group>
  );
}

export function ThemeProps({ selected, calm, onToggle }: { selected: CategoryId[]; calm: boolean; onToggle: (id: CategoryId) => void }) {
  return items.map((item) => (
    <Prop key={item.id} item={item} calm={calm} selected={selected.includes(item.id)} onToggle={() => onToggle(item.id)} />
  ));
}
