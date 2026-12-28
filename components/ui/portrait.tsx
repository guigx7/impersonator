import Image from "next/image";
import { getCharacter } from "@/lib/characters";

/** Retrato do boneco 3D. É sempre decorativo: o nome do jogador vem ao lado. */
export function Portrait({ id, size = 48 }: { id: string; size?: number }) {
  const character = getCharacter(id);
  return (
    <Image
      className="portrait"
      src={`/characters/${character.id}.webp`}
      alt=""
      width={size}
      height={size}
      draggable={false}
      unoptimized
    />
  );
}
