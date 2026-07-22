export function Logo() {
  return (
    <div className="brand" aria-label="Impersonator">
      <svg className="brand-mark" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M24 4 42 11v11c0 11.2-7.2 18.4-18 22C13.2 40.4 6 33.2 6 22V11L24 4Z" />
        <path className="brand-cut" d="M15 20.5c2.2-4.1 5.2-6.2 9-6.2s6.8 2.1 9 6.2c-2.2 4.1-5.2 6.2-9 6.2s-6.8-2.1-9-6.2Z" />
        <circle cx="19.5" cy="20.5" r="2" />
        <circle cx="28.5" cy="20.5" r="2" />
      </svg>
      <span>IMPERSONATOR</span>
    </div>
  );
}
