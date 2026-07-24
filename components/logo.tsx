import Image from "next/image";

export function Logo() {
  return (
    <div className="brand">
      <Image
        className="brand-logo-image"
        src="/logo.png"
        alt="Impersonator"
        width={160}
        height={40}
        priority
      />
    </div>
  );
}
