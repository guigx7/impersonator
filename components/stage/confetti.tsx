"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const COUNT = 170;
const COLORS = ["#f4719a", "#ffc02e", "#8a5ce6", "#ffffff", "#24124d"];

type Piece = { x: number; y: number; z: number; vx: number; vy: number; vz: number; spin: number; phase: number };

function burst(): Piece[] {
  return Array.from({ length: COUNT }, (_, index) => {
    const side = index % 2 === 0 ? -1 : 1;
    return {
      x: side * 3.2, y: 0.3, z: 0.5,
      vx: -side * (1 + Math.random() * 4.6), vy: 6 + Math.random() * 6, vz: (Math.random() - 0.4) * 3,
      spin: 3 + Math.random() * 8, phase: Math.random() * 6,
    };
  });
}

/** Dois canhões de confete, um de cada lado do palco. */
export function Confetti() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const pieces = useRef<Piece[]>([]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    pieces.current = burst();
    const color = new THREE.Color();
    for (let index = 0; index < COUNT; index += 1) mesh.current?.setColorAt(index, color.set(COLORS[index % COLORS.length]));
    if (mesh.current?.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, []);

  useFrame(({ clock }, rawDelta) => {
    const node = mesh.current;
    if (!node) return;
    const delta = Math.min(rawDelta, 0.05);
    pieces.current.forEach((piece, index) => {
      if (piece.y > 0.03 || piece.vy > 0) {
        piece.vy = Math.max(piece.vy - 11 * delta, -1.7);
        piece.vx *= 1 - 0.9 * delta;
        piece.x += (piece.vx + Math.sin(clock.elapsedTime * 3 + piece.phase) * 0.5) * delta;
        piece.y = Math.max(0.02, piece.y + piece.vy * delta);
        piece.z += piece.vz * delta;
        const angle = clock.elapsedTime * piece.spin + piece.phase;
        dummy.rotation.set(angle, angle * 0.6, piece.phase);
      } else dummy.rotation.set(-Math.PI / 2, 0, piece.phase);
      dummy.position.set(piece.x, piece.y, piece.z);
      dummy.updateMatrix();
      node.setMatrixAt(index, dummy.matrix);
    });
    node.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, COUNT]} frustumCulled={false}>
      <planeGeometry args={[0.13, 0.2]} />
      <meshBasicMaterial side={THREE.DoubleSide} toneMapped={false} />
    </instancedMesh>
  );
}
