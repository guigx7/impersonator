import type { Framing } from "@/store/stage";

export type Spot = { x: number; z: number; turn: number };

const GAP = 1.75;
const ROW = 1.9;

/** Quantos cabem na fileira da frente. Em telas altas a turma se junta em mais fileiras. */
function frontRow(count: number, tall: boolean) {
  if (tall) return count <= 3 ? count : count <= 5 ? 3 : count <= 11 ? 4 : 5;
  if (count <= 5) return count;
  if (count <= 7) return 4;
  return count <= 9 ? 5 : count <= 11 ? 6 : 7;
}

function rowsOf(count: number, tall: boolean) {
  const front = frontRow(count, tall);
  const rows: number[] = [];
  for (let left = count; left > 0; left -= rows[rows.length - 1]) {
    rows.push(Math.min(left, rows.length % 2 === 0 ? front : front - 1));
  }
  return rows;
}

/** Foto de turma: fileiras intercaladas, para cada rosto aparecer entre dois da frente. */
export function crowd(count: number, tall = false): Spot[] {
  let previousShift = 0;
  return rowsOf(count, tall).flatMap((inRow, row, rows) => {
    const aligned = row > 0 && inRow % 2 === rows[row - 1] % 2;
    const shift = aligned ? (previousShift === 0 ? GAP / 2 : 0) : previousShift;
    previousShift = shift;
    return Array.from({ length: inRow }, (_, column) => {
      const x = (column - (inRow - 1) / 2) * GAP + shift;
      return { x, z: -row * ROW, turn: -x * 0.05 };
    });
  });
}

/** Roda de conversa: todo mundo de rosto para fora, como um carrossel. */
export function circle(count: number): Spot[] {
  const radius = circleRadius(count);
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    const x = Math.sin(angle) * radius;
    const z = Math.cos(angle) * radius;
    return { x, z, turn: angle };
  });
}

export function circleRadius(count: number) {
  return Math.max(1.7, (count * 1.7) / (Math.PI * 2));
}

export function crowdFraming(count: number, tall = false): Framing {
  const rows = Math.max(1, rowsOf(count, tall).length);
  const tilt = rows === 1 ? 0.12 : 0.34;
  const rise = (rows - 1) * ROW * Math.sin(tilt);
  return {
    width: Math.max(frontRow(count, tall), 3) * GAP + 0.5,
    height: 2.7 + rise,
    lookY: 1.1 + rise / 2,
    tilt,
  };
}

export function circleFraming(count: number): Framing {
  const radius = circleRadius(count);
  return { width: radius * 2 + 2, height: radius * 1 + 2.8, lookY: 0.95, tilt: 0.42, orbit: true };
}
