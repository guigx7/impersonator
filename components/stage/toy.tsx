"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getCharacter } from "@/lib/characters";
import type { Actor } from "@/store/stage";
import { Accessory, Disguise } from "@/components/stage/accessories";
import { gloss, INK, shapes, vinyl } from "@/components/stage/materials";

const damp = THREE.MathUtils.damp;

function seedOf(id: string) {
  let seed = 0;
  for (const letter of id) seed = (seed * 31 + letter.charCodeAt(0)) % 997;
  return seed / 997;
}

export function Toy({ actor, leaving, calm }: { actor: Actor; leaving: boolean; calm: boolean }) {
  const character = getCharacter(actor.id);
  const root = useRef<THREE.Group>(null);
  const squash = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const disguise = useRef<THREE.Group>(null);
  const motion = useRef({ born: false, size: 0, sizeSpeed: 0, hop: 0, poked: -10, pokeRequested: false, moodAt: 0, mood: "", mask: 0, maskSpeed: 0, stride: 0 });
  const seed = seedOf(actor.id);

  useFrame(({ clock, pointer }, rawDelta) => {
    const node = root.current;
    const body = squash.current;
    if (!node || !body || !leftArm.current || !rightArm.current || !eyes.current || !disguise.current) return;
    const delta = Math.min(rawDelta, 0.05);
    const now = clock.elapsedTime;
    const state = motion.current;
    const mood = actor.mood ?? "idle";

    if (!state.born) {
      state.born = true;
      node.position.set(actor.x, 0, actor.z);
    }
    if (state.pokeRequested) {
      state.pokeRequested = false;
      state.poked = now;
    }
    if (state.mood !== mood) {
      state.mood = mood;
      state.moodAt = now;
    }

    // Tamanho com mola: entra quicando, sai encolhendo.
    const targetSize = leaving ? 0 : actor.scale ?? 1;
    state.sizeSpeed += ((targetSize - state.size) * 190 - state.sizeSpeed * (leaving ? 28 : 15)) * delta;
    state.size = Math.max(0.0001, state.size + state.sizeSpeed * delta);
    node.scale.setScalar(state.size);

    // Caminhada em pulinhos até a nova marca.
    const distance = Math.hypot(actor.x - node.position.x, actor.z - node.position.z);
    node.position.x = damp(node.position.x, actor.x, 5, delta);
    node.position.z = damp(node.position.z, actor.z, 5, delta);
    const walking = Math.min(1, distance * 1.4);
    state.stride += delta * 13 * walking;

    let lift = Math.abs(Math.sin(state.stride)) * 0.38 * walking;
    let stretch = calm ? 0 : Math.sin(now * 2.1 + seed * 9) * 0.014;
    let lean = 0;
    let turn = actor.turn ?? 0;
    let armLeft = 0.35;
    let armRight = 0.35;
    const moodTime = now - state.moodAt;

    if (mood === "cheer") {
      const beat = Math.abs(Math.sin(now * (calm ? 2 : 5.4) + seed * 3));
      lift += beat * (calm ? 0.05 : 0.5);
      stretch += (beat - 0.4) * 0.12;
      armLeft = armRight = 2.5 + Math.sin(now * 11) * 0.25;
    } else if (mood === "sad") {
      stretch -= 0.1;
      turn += calm ? 0 : Math.sin(moodTime * 5) * 0.3 * Math.exp(-moodTime * 0.5);
      armLeft = armRight = 0.08;
    } else if (mood === "sneak") {
      lean = calm ? 0 : Math.sin(now * 2.6) * 0.13;
      armLeft = 1 + Math.sin(now * 5.2) * 0.3;
      armRight = 1 - Math.sin(now * 5.2) * 0.3;
    } else if (mood === "spin" && !calm) {
      turn += Math.sin(moodTime * 9) * 0.22;
      stretch += Math.sin(moodTime * 34) * 0.014;
      armLeft = armRight = 0.9;
    } else if (mood === "chat" && !calm) {
      const talk = Math.max(0, Math.sin(now * 0.75 + seed * 40) - 0.72) * 3.5;
      lift += Math.abs(Math.sin(now * 9)) * 0.13 * talk;
      armLeft += talk * (1 + Math.sin(now * 8) * 0.5);
      stretch += Math.sin(now * 12) * 0.02 * talk;
    }

    // Cutucão: um salto com giro completo.
    const poke = now - state.poked;
    if (poke < 0.7) {
      const progress = poke / 0.7;
      lift += Math.sin(progress * Math.PI) * 0.9;
      stretch += Math.sin(progress * Math.PI * 2) * 0.12;
      if (!calm) turn += (1 - (1 - progress) ** 3) * Math.PI * 2;
      armLeft = armRight = 2.4;
    }

    if (mood === "idle" || mood === "sneak") turn += pointer.x * 0.28;

    state.hop = damp(state.hop, lift, 22, delta);
    node.position.y = damp(node.position.y, actor.y ?? 0, 9, delta);
    body.position.y = state.hop;
    body.scale.set(1 - stretch * 0.6, 1 + stretch, 1 - stretch * 0.6);
    body.rotation.z = damp(body.rotation.z, lean + Math.sin(state.stride) * 0.12 * walking, 12, delta);
    body.rotation.x = damp(body.rotation.x, mood === "sad" ? 0.16 : 0, 6, delta);
    // Depois do giro do cutucão, 2π e 0 são a mesma pose.
    body.rotation.y = poke < 0.7 ? turn : damp(poke < 0.75 ? turn : body.rotation.y, turn, 9, delta);

    leftArm.current.rotation.z = damp(leftArm.current.rotation.z, -armLeft, 14, delta);
    rightArm.current.rotation.z = damp(rightArm.current.rotation.z, armRight, 14, delta);

    const blink = (now + seed * 5) % (3.2 + seed * 2);
    eyes.current.scale.y = blink < 0.13 ? 0.12 : 1;

    const wearing = actor.disguised ? 1 : 0;
    state.maskSpeed += ((wearing - state.mask) * 210 - state.maskSpeed * 17) * delta;
    state.mask += state.maskSpeed * delta;
    const mask = Math.max(0, state.mask);
    disguise.current.visible = mask > 0.02;
    disguise.current.position.y = (1 - Math.min(1, mask)) * 1.2;
    disguise.current.scale.setScalar(Math.max(0.001, mask));
  });

  const curious = character.expression === "curious";
  const ink = gloss(INK);
  const skin = vinyl(character.body);
  const cheek = vinyl("#ffb3c8");

  return (
    <group
      ref={root}
      scale={0.0001}
      onPointerDown={(event) => {
        event.stopPropagation();
        motion.current.pokeRequested = true;
        actor.onPoke?.();
      }}
    >
      <group ref={squash}>
        <mesh geometry={shapes.body} material={skin} castShadow receiveShadow />
        <mesh geometry={shapes.ball} material={ink} position={[0, 0.98, 0.56]} rotation={[-0.17, 0, 0]} scale={[0.53, 0.46, 0.17]} />
        <mesh geometry={shapes.ball} material={vinyl("#fffaf2")} position={[0, 0.98, 0.61]} rotation={[-0.17, 0, 0]} scale={[0.46, 0.39, 0.165]} />
        <group ref={eyes} position={[0, 1.05, 0.745]}>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.17, 0, 0]}>
              <mesh geometry={shapes.ball} material={ink} scale={curious && side > 0 ? [0.075, 0.095, 0.05] : [0.06, 0.08, 0.05]} />
              <mesh geometry={shapes.ball} material={gloss("#ffffff")} position={[0.02, 0.03, 0.045]} scale={0.018} />
            </group>
          ))}
        </group>
        {[-1, 1].map((side) => (
          <mesh key={side} geometry={shapes.ball} material={cheek} position={[side * 0.3, 0.9, 0.725]} rotation={[0, side * 0.4, 0]} scale={[0.065, 0.045, 0.02]} />
        ))}
        <mesh
          geometry={shapes.smile}
          material={ink}
          position={[0, 0.9, 0.785]}
          rotation={[0, 0, Math.PI + (character.expression === "cheeky" ? 0.28 : 0)]}
          scale={actor.mood === "sad" ? [0.75, -0.6, 1] : [1, 0.85, 1]}
        />
        <group ref={leftArm} position={[-0.68, 0.72, 0.06]}>
          <mesh geometry={shapes.arm} material={skin} position={[0, -0.17, 0]} castShadow />
        </group>
        <group ref={rightArm} position={[0.68, 0.72, 0.06]}>
          <mesh geometry={shapes.arm} material={skin} position={[0, -0.17, 0]} castShadow />
        </group>
        {actor.disguised && character.accessory === "glasses" ? null : <Accessory type={character.accessory} color={character.accent} />}
        <group ref={disguise} visible={false}><Disguise /></group>
      </group>
    </group>
  );
}
