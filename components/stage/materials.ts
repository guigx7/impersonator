import * as THREE from "three";

export const INK = "#24124d";

const cache = new Map<string, THREE.Material>();

function cached<T extends THREE.Material>(key: string, create: () => T): T {
  const found = cache.get(key);
  if (found) return found as T;
  const material = create();
  cache.set(key, material);
  return material;
}

/** Vinil de brinquedo: cor chapada com uma camada fina de verniz. */
export const vinyl = (color: string) =>
  cached(`vinyl${color}`, () => new THREE.MeshPhysicalMaterial({
    color, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.28, side: THREE.DoubleSide,
  }));

export const gloss = (color: string) =>
  cached(`gloss${color}`, () => new THREE.MeshPhysicalMaterial({ color, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08 }));

export const matte = (color: string) =>
  cached(`matte${color}`, () => new THREE.MeshStandardMaterial({ color, roughness: 0.75, side: THREE.DoubleSide }));

const profile = new THREE.CatmullRomCurve3([
  [0.001, 0], [0.45, 0], [0.66, 0.05], [0.75, 0.2], [0.76, 0.42], [0.725, 0.8], [0.66, 1.18], [0.55, 1.5], [0.38, 1.75], [0.18, 1.88], [0.001, 1.91],
].map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "centripetal");

const silhouette = profile.getPoints(200);

function bodyRadius(y: number) {
  const next = silhouette.findIndex((point, index) => index > 0 && point.x > 0.5 && point.y >= y);
  const above = silhouette[next];
  const below = silhouette[next - 1];
  return THREE.MathUtils.mapLinear(y, below.y, above.y, below.x, above.x);
}

const FACE_Y = 0.98;

/** Placa oval que acompanha a curva do corpo, com a borda arredondada encostando nele. */
function visor(width: number, height: number, thickness: number) {
  const geometry = new THREE.RingGeometry(0.0001, 1, 64, 24);
  const positions = geometry.attributes.position;
  const wrap = bodyRadius(FACE_Y);
  for (let index = 0; index < positions.count; index += 1) {
    const u = positions.getX(index);
    const v = positions.getY(index);
    const edge = Math.min(1, Math.hypot(u, v));
    // Mais anéis perto da borda, onde a placa faz a curva.
    const spread = edge > 0 ? Math.sin(edge * Math.PI / 2) / edge : 1;
    const y = FACE_Y + v * spread * height;
    const angle = (u * spread * width) / wrap;
    const radius = bodyRadius(y) - 0.012 + (thickness + 0.012) * Math.sqrt(Math.max(0, 1 - (edge * spread) ** 6));
    positions.setXYZ(index, Math.sin(angle) * radius, y, Math.cos(angle) * radius);
  }
  geometry.computeVertexNormals();
  return geometry;
}

const starShape = (() => {
  const shape = new THREE.Shape();
  for (let point = 0; point < 10; point += 1) {
    const radius = point % 2 === 0 ? 1 : 0.5;
    const angle = (point / 10) * Math.PI * 2 + Math.PI / 2;
    if (point === 0) shape.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    else shape.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  shape.closePath();
  return shape;
})();

const moustacheShape = (() => {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.12);
  shape.bezierCurveTo(0.12, 0.26, 0.34, 0.2, 0.42, 0.04);
  shape.bezierCurveTo(0.47, -0.04, 0.54, -0.02, 0.6, 0.08);
  shape.bezierCurveTo(0.64, -0.16, 0.5, -0.26, 0.34, -0.24);
  shape.bezierCurveTo(0.18, -0.23, 0.06, -0.14, 0, -0.04);
  shape.bezierCurveTo(-0.06, -0.14, -0.18, -0.23, -0.34, -0.24);
  shape.bezierCurveTo(-0.5, -0.26, -0.64, -0.16, -0.6, 0.08);
  shape.bezierCurveTo(-0.54, -0.02, -0.47, -0.04, -0.42, 0.04);
  shape.bezierCurveTo(-0.34, 0.2, -0.12, 0.26, 0, 0.12);
  return shape;
})();

const leafShape = (() => {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-0.35, 0.2, -0.3, 0.6, 0.1, 0.85);
  shape.bezierCurveTo(0.4, 0.5, 0.35, 0.15, 0, 0);
  return shape;
})();

const puffy = (shape: THREE.Shape, depth: number, bevel: number) => {
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 16 });
  geometry.center();
  return geometry;
};

export const shapes = {
  body: new THREE.LatheGeometry(profile.getPoints(36).map((point) => new THREE.Vector2(Math.max(point.x, 0.0001), point.y)), 40),
  visorFrame: visor(0.55, 0.46, 0.055),
  visor: visor(0.47, 0.385, 0.085),
  ball: new THREE.SphereGeometry(1, 28, 20),
  smile: new THREE.TorusGeometry(0.1, 0.022, 8, 18, Math.PI),
  ring: new THREE.TorusGeometry(1, 0.13, 10, 32),
  halfRing: new THREE.TorusGeometry(1, 0.1, 10, 28, Math.PI),
  cone: new THREE.ConeGeometry(1, 1, 20),
  cylinder: new THREE.CylinderGeometry(1, 1, 1, 28),
  arm: new THREE.CapsuleGeometry(0.12, 0.24, 6, 12),
  dome: new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2),
  star: puffy(starShape, 0.16, 0.12),
  moustache: puffy(moustacheShape, 0.05, 0.035),
  leaf: puffy(leafShape, 0.03, 0.03),
};
