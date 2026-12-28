import type { Framing } from "@/store/stage";

export type Spot = { x: number; z: number; turn: number };

const GAP = 1.75;

/** Foto de turma: fileiras intercaladas, com os primeiros na frente. */
export function crowd(count: number, perRow = count <= 5 ? Math.max(count, 1) : count <= 10 ? 5 : 7): Spot[] {
  const spots: Spot[] = [];
  for (let start = 0, row = 0; start < count; start += perRow, row += 1) {
    const inRow = Math.min(perRow, count - start);
    const shift = row % 2 === 1 && inRow === perRow ? GAP / 2 : 0;
    for (let column = 0; column < inRow; column += 1) {
      const x = (column - (inRow - 1) / 2) * GAP + shift;
      spots.push({ x, z: -row * 1.7, turn: -x * 0.05 });
    }
  }
  return spots;
}

/** Roda de conversa: todo mundo olhando para o centro. */
export function circle(count: number): Spot[] {
  const radius = circleRadius(count);
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    const x = Math.sin(angle) * radius;
    const z = Math.cos(angle) * radius;
    return { x, z, turn: angle + Math.PI };
  });
}

export function circleRadius(count: number) {
  return Math.max(1.7, (count * 1.7) / (Math.PI * 2));
}

export function crowdFraming(count: number): Framing {
  const perRow = count <= 5 ? Math.max(count, 3) : count <= 10 ? 5 : 7;
  const rows = Math.max(1, Math.ceil(count / (count <= 5 ? 5 : perRow)));
  return {
    width: perRow * GAP + (rows > 1 ? GAP : 0.6),
    height: 2.7 + (rows - 1) * 0.85,
    lookY: 1.05 + (rows - 1) * 0.3,
    tilt: 0.14 + (rows - 1) * 0.12,
  };
}

export function circleFraming(count: number): Framing {
  const radius = circleRadius(count);
  return { width: radius * 2 + 2, height: radius * 1.2 + 2.9, lookY: 0.9, tilt: 0.5, orbit: true };
}
