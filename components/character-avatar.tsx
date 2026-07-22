import { getCharacter } from "@/lib/characters";

type CharacterAvatarProps = {
  id?: string;
  size?: "xs" | "sm" | "md" | "lg" | "hero";
  className?: string;
  decorative?: boolean;
};

export function CharacterAvatar({ id, size = "md", className = "", decorative = false }: CharacterAvatarProps) {
  const character = getCharacter(id);
  const label = decorative ? undefined : `Personagem ${character.name}`;
  const eyeY = character.expression === "curious" ? 54 : 56;

  return (
    <span className={`character-avatar character-${size} ${className}`} role={decorative ? undefined : "img"} aria-label={label} aria-hidden={decorative || undefined}>
      <svg viewBox="0 0 120 130" focusable="false">
        <ellipse cx="60" cy="119" rx="41" ry="8" fill="#2b2050" opacity=".16" />
        <path d="M24 73c0-30 15-49 36-49s36 19 36 49v34c0 9-7 16-16 16H40c-9 0-16-7-16-16V73Z" fill={character.body} stroke="#2b2050" strokeWidth="5" strokeLinejoin="round" />
        <ellipse cx="60" cy="72" rx="28" ry="25" fill="#fff9e8" stroke="#2b2050" strokeWidth="4" />
        {character.expression === "cool" ? (
          <g fill="#2b2050"><path d="M36 51h20v15H41c-3 0-5-2-5-5V51Z" /><path d="M64 51h20v10c0 3-2 5-5 5H64V51Z" /><path d="M55 56h10v4H55z" /></g>
        ) : (
          <g fill="#2b2050"><circle cx="50" cy={eyeY} r={character.expression === "curious" ? 4 : 3.5} /><circle cx="70" cy={character.expression === "curious" ? eyeY - 3 : eyeY} r={character.expression === "curious" ? 5 : 3.5} /></g>
        )}
        {character.expression === "cheeky" ? <><path d="M51 73c5 5 13 5 18 0" fill="none" stroke="#2b2050" strokeWidth="4" strokeLinecap="round" /><path d="M62 76c2 4 5 4 7 0" fill={character.accent} stroke="#2b2050" strokeWidth="2" /></> : <path d="M51 73c5 6 13 6 18 0" fill="none" stroke="#2b2050" strokeWidth="4" strokeLinecap="round" />}
        <circle cx="42" cy="70" r="4" fill={character.accent} opacity=".65" /><circle cx="78" cy="70" r="4" fill={character.accent} opacity=".65" />
        <Accessory type={character.accessory} color={character.accent} />
      </svg>
    </span>
  );
}

function Accessory({ type, color }: { type: ReturnType<typeof getCharacter>["accessory"]; color: string }) {
  if (type === "cap") return <path d="M31 34c7-16 29-22 45-12l7 7-46 10-6-5Z" fill={color} stroke="#2b2050" strokeWidth="5" strokeLinejoin="round" />;
  if (type === "glasses") return <g fill="none" stroke="#2b2050" strokeWidth="4"><rect x="35" y="49" width="22" height="17" rx="7" /><rect x="63" y="49" width="22" height="17" rx="7" /><path d="M57 55h6" /></g>;
  if (type === "crown") return <path d="m39 29 5-17 14 11 12-13 8 18-39 1Z" fill={color} stroke="#2b2050" strokeWidth="5" strokeLinejoin="round" />;
  if (type === "leaf") return <path d="M57 28C48 13 60 5 76 9c-2 16-8 21-19 19Z" fill={color} stroke="#2b2050" strokeWidth="4" />;
  if (type === "horns") return <g fill={color} stroke="#2b2050" strokeWidth="4"><path d="M37 35C22 30 20 15 27 8c3 11 10 15 18 15" /><path d="M83 35c15-5 17-20 10-27-3 11-10 15-18 15" /></g>;
  if (type === "headphones") return <g fill="none" stroke="#2b2050" strokeWidth="5"><path d="M32 57c-1-27 15-39 28-39s29 12 28 39" /><rect x="27" y="52" width="13" height="23" rx="6" fill={color} /><rect x="80" y="52" width="13" height="23" rx="6" fill={color} /></g>;
  if (type === "bandana") return <g fill={color} stroke="#2b2050" strokeWidth="4"><path d="M29 36c18-12 42-13 61 0l-4 12c-18-8-34-8-53 0l-4-12Z" /><path d="m86 41 14 11-16 4" /></g>;
  if (type === "star") return <path d="m60 5 6 12 14 2-10 10 3 14-13-7-13 7 3-14-10-10 14-2 6-12Z" fill={color} stroke="#2b2050" strokeWidth="4" strokeLinejoin="round" />;
  if (type === "antenna") return <g fill={color} stroke="#2b2050" strokeWidth="4"><path d="M60 27V13" /><circle cx="60" cy="9" r="6" /></g>;
  return <path d="M38 27c-11-12-18 4-7 11 9 5 18-3 29-11-11 8-2 16 8 11 11-7 4-23-7-11l-11 8-12-8Z" fill={color} stroke="#2b2050" strokeWidth="4" strokeLinejoin="round" />;
}
