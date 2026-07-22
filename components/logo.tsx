export function Logo() {
  return (
    <div className="brand" aria-label="Impersonator">
      <svg className="brand-mark" viewBox="0 0 52 52" aria-hidden="true">
        <path d="M8 19 26 7l18 12v19c0 4-3 7-7 7H15c-4 0-7-3-7-7V19Z" />
        <path className="brand-face" d="M15 25c6-8 16-8 22 0-6 9-16 9-22 0Z" />
        <circle cx="21" cy="25" r="2.5" /><circle cx="31" cy="25" r="2.5" />
        <path className="brand-smile" d="M21 34c3 2 7 2 10 0" />
      </svg>
      <span>Impersonator</span>
    </div>
  );
}
