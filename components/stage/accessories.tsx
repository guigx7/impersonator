import { RoundedBox } from "@react-three/drei";
import type { CharacterAccessory } from "@/lib/characters";
import { gloss, INK, matte, shapes, vinyl } from "@/components/stage/materials";

export function Accessory({ type, color }: { type: CharacterAccessory; color: string }) {
  const paint = vinyl(color);
  switch (type) {
    case "cap":
      return (
        <group position={[0, 1.55, 0]} rotation={[-0.12, 0, 0]}>
          <mesh geometry={shapes.dome} material={paint} scale={[0.6, 0.46, 0.6]} castShadow />
          <mesh geometry={shapes.cylinder} material={paint} position={[0, 0.03, 0.48]} scale={[0.42, 0.05, 0.42]} castShadow />
          <mesh geometry={shapes.ball} material={paint} position={[0, 0.46, 0]} scale={0.07} />
        </group>
      );
    case "glasses":
      return (
        <group position={[0, 1.12, 0.74]}>
          {[-0.2, 0.2].map((x) => <mesh key={x} geometry={shapes.ring} material={paint} position={[x, 0, 0]} scale={[0.155, 0.155, 0.2]} />)}
          <mesh geometry={shapes.ball} material={paint} scale={[0.07, 0.025, 0.03]} />
        </group>
      );
    case "crown":
      return (
        <group position={[0, 1.78, 0]} rotation={[0.06, 0, -0.1]}>
          <mesh geometry={shapes.cylinder} material={paint} scale={[0.36, 0.17, 0.36]} castShadow />
          {Array.from({ length: 5 }, (_, index) => {
            const angle = (index / 5) * Math.PI * 2;
            return (
              <group key={index} position={[Math.sin(angle) * 0.29, 0.18, Math.cos(angle) * 0.29]}>
                <mesh geometry={shapes.cone} material={paint} scale={[0.12, 0.28, 0.12]} castShadow />
                <mesh geometry={shapes.ball} material={paint} position={[0, 0.17, 0]} scale={0.055} />
              </group>
            );
          })}
        </group>
      );
    case "leaf":
      return (
        <group position={[0, 1.86, 0]}>
          <mesh geometry={shapes.leaf} material={paint} position={[0.16, 0.24, 0]} rotation={[0.2, 0.2, -0.7]} scale={0.72} castShadow />
          <mesh geometry={shapes.leaf} material={paint} position={[-0.14, 0.16, 0]} rotation={[-0.1, -0.3, 0.7]} scale={0.48} castShadow />
        </group>
      );
    case "horns":
      return (
        <>
          {[-1, 1].map((side) => (
            <mesh key={side} geometry={shapes.cone} material={paint} position={[side * 0.42, 1.76, 0]} rotation={[0, 0, side * -0.45]} scale={[0.15, 0.46, 0.15]} castShadow />
          ))}
        </>
      );
    case "headphones":
      return (
        <group position={[0, 1.2, 0]}>
          <mesh geometry={shapes.halfRing} material={matte(INK)} scale={[0.72, 0.78, 0.8]} />
          {[-1, 1].map((side) => (
            <mesh key={side} geometry={shapes.ball} material={paint} position={[side * 0.71, -0.05, 0]} scale={[0.15, 0.26, 0.26]} castShadow />
          ))}
        </group>
      );
    case "bandana":
      return (
        <group position={[0, 1.5, 0]} rotation={[-0.14, 0, 0]}>
          <mesh geometry={shapes.cylinder} material={paint} scale={[0.6, 0.17, 0.6]} castShadow />
          <mesh geometry={shapes.ball} material={paint} position={[0.58, -0.02, 0.1]} scale={0.11} />
          <mesh geometry={shapes.cone} material={paint} position={[0.72, -0.16, 0.08]} rotation={[0, 0, 0.6]} scale={[0.1, 0.3, 0.05]} />
        </group>
      );
    case "star":
      return <mesh geometry={shapes.star} material={paint} position={[0, 2.1, 0]} rotation={[0, 0, 0.14]} scale={0.3} castShadow />;
    case "antenna":
      return (
        <group position={[0, 1.86, 0]} rotation={[0, 0, -0.1]}>
          <mesh geometry={shapes.cylinder} material={matte(INK)} position={[0, 0.17, 0]} scale={[0.028, 0.38, 0.028]} />
          <mesh geometry={shapes.ball} material={paint} position={[0, 0.43, 0]} scale={0.13} castShadow />
        </group>
      );
    case "bow":
      return (
        <group position={[0.22, 1.82, 0.14]} rotation={[0, 0.1, -0.35]}>
          {[-1, 1].map((side) => (
            <mesh key={side} geometry={shapes.cone} material={paint} position={[side * 0.17, 0, 0]} rotation={[0, 0, side * Math.PI / 2]} scale={[0.19, 0.3, 0.1]} castShadow />
          ))}
          <mesh geometry={shapes.ball} material={paint} scale={[0.09, 0.1, 0.1]} />
        </group>
      );
  }
}

/** O disfarce do logo: quem está com ele é o Impersonator. */
export function Disguise() {
  const frame = gloss("#4a1f91");
  const lens = gloss(INK);
  return (
    <group position={[0, 1.13, 0.76]}>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.27, 0.05, 0]} rotation={[0, side * 0.16, side * -0.05]}>
          <RoundedBox args={[0.47, 0.36, 0.1]} radius={0.05} smoothness={3} material={frame} castShadow />
          <RoundedBox args={[0.35, 0.25, 0.06]} radius={0.03} smoothness={3} position={[0, -0.01, 0.04]} material={lens} />
          <mesh geometry={shapes.ball} material={gloss("#ffffff")} position={[-0.07, 0.045, 0.07]} rotation={[0, 0, -0.6]} scale={[0.035, 0.06, 0.012]} />
        </group>
      ))}
      <mesh geometry={shapes.ball} material={vinyl("#f4719a")} position={[0, -0.14, 0.09]} scale={[0.14, 0.2, 0.15]} castShadow />
      <mesh geometry={shapes.moustache} material={vinyl(INK)} position={[0, -0.33, 0.07]} scale={0.62} />
    </group>
  );
}
