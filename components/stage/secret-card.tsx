"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { live, type SecretCard as SecretCardContent } from "@/store/stage";

const WIDTH = 2.1;
const HEIGHT = 2.9;
const TEXTURE = { width: 840, height: 1160 };
const INK = "#24124d";

function fontFamily(variable: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || "sans-serif";
}

function canvasTexture(draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = TEXTURE.width;
  canvas.height = TEXTURE.height;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.beginPath();
    ctx.roundRect(0, 0, TEXTURE.width, TEXTURE.height, 92);
    ctx.clip();
    draw(ctx);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Óculos, nariz e bigode, na mesma linguagem do logo. */
function drawDisguise(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, colors: { frame: string; nose: string }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.fillStyle = colors.frame;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.roundRect(side * 0.5 - 0.42, -0.62, 0.84, 0.6, 0.18);
    ctx.fill();
  }
  ctx.fillRect(-0.2, -0.55, 0.4, 0.16);
  ctx.beginPath();
  ctx.moveTo(0, 0.3);
  ctx.bezierCurveTo(0.2, 0.08, 0.5, 0.14, 0.62, 0.38);
  ctx.bezierCurveTo(0.7, 0.5, 0.82, 0.44, 0.9, 0.3);
  ctx.bezierCurveTo(0.95, 0.72, 0.3, 0.92, 0, 0.56);
  ctx.bezierCurveTo(-0.3, 0.92, -0.95, 0.72, -0.9, 0.3);
  ctx.bezierCurveTo(-0.82, 0.44, -0.7, 0.5, -0.62, 0.38);
  ctx.bezierCurveTo(-0.5, 0.14, -0.2, 0.08, 0, 0.3);
  ctx.fill();
  ctx.fillStyle = colors.nose;
  ctx.beginPath();
  ctx.moveTo(0, -0.42);
  ctx.bezierCurveTo(0.16, -0.36, 0.26, 0, 0.27, 0.12);
  ctx.bezierCurveTo(0.27, 0.32, -0.27, 0.32, -0.27, 0.12);
  ctx.bezierCurveTo(-0.26, 0, -0.16, -0.36, 0, -0.42);
  ctx.fill();
  ctx.restore();
}

function drawBack(ctx: CanvasRenderingContext2D) {
  const { width, height } = TEXTURE;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.beginPath();
  ctx.roundRect(38, 38, width - 76, height - 76, 62);
  ctx.fillStyle = "#f4719a";
  ctx.fill();
  ctx.clip();
  for (let row = -1; row < 8; row += 1) {
    for (let column = -1; column < 5; column += 1) {
      drawDisguise(ctx, 90 + column * 220 + (row % 2) * 110, 90 + row * 166, 54, { frame: "#e75a86", nose: "#ff9dbb" });
    }
  }
  ctx.fillStyle = "#ffc02e";
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, 210, 0, Math.PI * 2);
  ctx.fill();
  drawDisguise(ctx, width / 2, height / 2 - 10, 148, { frame: INK, nose: "#f4719a" });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const attempt = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(attempt).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = attempt;
  }
  return [...lines, line];
}

function drawFront(ctx: CanvasRenderingContext2D, content: SecretCardContent, display: string, body: string) {
  const { width, height } = TEXTURE;
  const inner = width - 130;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = INK;

  ctx.font = `600 44px ${body}`;
  ctx.fillText(content.theme, width / 2, 108);
  ctx.font = `400 78px ${display}`;
  wrap(ctx, content.title, inner).forEach((line, index) => ctx.fillText(line, width / 2, 222 + index * 84));

  ctx.beginPath();
  ctx.roundRect(50, 420, width - 100, 440, 60);
  ctx.fillStyle = "#ffc02e";
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = `600 44px ${body}`;
  ctx.fillText(content.label, width / 2, 494);

  let size = 150;
  let lines: string[];
  do {
    ctx.font = `400 ${size}px ${display}`;
    lines = wrap(ctx, content.answer, inner - 40);
    size -= 6;
  } while (size > 50 && (lines.length * size > 290 || lines.some((line) => ctx.measureText(line).width > inner - 40)));
  lines.forEach((line, index) => ctx.fillText(line, width / 2, 685 + (index - (lines.length - 1) / 2) * size * 1.1));

  ctx.font = `500 44px ${body}`;
  wrap(ctx, content.note, inner).forEach((line, index) => ctx.fillText(line, width / 2, 948 + index * 58));
}

/** Curva a carta conforme ela gira, como papel de verdade. */
function bend(geometry: THREE.PlaneGeometry, amount: number, facing: 1 | -1) {
  const positions = geometry.attributes.position;
  for (let index = 0; index < positions.count; index += 1) {
    const y = positions.getY(index) / (HEIGHT / 2);
    positions.setZ(index, facing * amount * (y * y - 0.35));
  }
  positions.needsUpdate = true;
  geometry.computeVertexNormals();
}

export function SecretCard({ content, calm }: { content: SecretCardContent; calm: boolean }) {
  const holder = useRef<THREE.Group>(null);
  const sheet = useRef<THREE.Group>(null);
  const entrance = useRef(0);
  const [front, setFront] = useState<THREE.Texture | null>(null);
  const back = useMemo(() => canvasTexture(drawBack), []);
  const planes = useMemo(() => ({
    front: new THREE.PlaneGeometry(WIDTH, HEIGHT, 1, 20),
    back: new THREE.PlaneGeometry(WIDTH, HEIGHT, 1, 20),
  }), []);

  useEffect(() => {
    let active = true;
    let texture: THREE.Texture | null = null;
    const display = fontFamily("--font-display");
    const body = fontFamily("--font-body");
    void Promise.allSettled([document.fonts.load(`400 80px ${display}`), document.fonts.load(`600 44px ${body}`)]).then(() => {
      if (!active) return;
      texture = canvasTexture((ctx) => drawFront(ctx, content, display, body));
      setFront(texture);
    });
    return () => {
      active = false;
      texture?.dispose();
    };
  }, [content]);

  useEffect(() => () => {
    back.dispose();
    planes.front.dispose();
    planes.back.dispose();
  }, [back, planes]);

  useFrame(({ clock }, rawDelta) => {
    if (!holder.current || !sheet.current) return;
    const delta = Math.min(rawDelta, 0.05);
    entrance.current = THREE.MathUtils.damp(entrance.current, 1, 6, delta);
    live.peek = THREE.MathUtils.damp(live.peek, live.peekTarget, live.peekTarget ? 9 : 16, delta);
    const peek = live.peek;
    const arc = Math.sin(peek * Math.PI);
    const idle = calm ? 0 : Math.sin(clock.elapsedTime * 1.8) * 0.035;

    holder.current.position.set(0, 1.42 + idle + (1 - entrance.current) * -4 + arc * 0.2, 2 + peek * 0.5);
    holder.current.rotation.set(live.tiltY * 0.3 - 0.06 * (1 - peek), live.tiltX * 0.4 + idle, (1 - peek) * -0.05 + (1 - entrance.current) * 0.6);
    sheet.current.rotation.x = -Math.PI * peek;
    bend(planes.back, arc * 0.5, 1);
    bend(planes.front, arc * 0.5, -1);
  });

  return (
    <group ref={holder} position={[0, -4, 2]}>
      <group ref={sheet}>
        <mesh geometry={planes.back} position={[0, 0, 0.008]} castShadow>
          <meshStandardMaterial map={back} alphaTest={0.5} roughness={0.55} />
        </mesh>
        {front ? (
          <mesh geometry={planes.front} position={[0, 0, -0.008]} rotation={[Math.PI, 0, 0]}>
            <meshBasicMaterial map={front} alphaTest={0.5} toneMapped={false} />
          </mesh>
        ) : null}
      </group>
    </group>
  );
}
