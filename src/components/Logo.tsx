/** The site mark used in the header and footer */
export function Logo() {
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-violet" aria-hidden="true">
      <svg viewBox="0 0 24 24" className="h-5 w-5 text-graph-900" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="3" />
        <circle cx="4" cy="8" r="2" />
        <circle cx="20" cy="8" r="2" />
        <circle cx="4" cy="16" r="2" />
        <circle cx="20" cy="16" r="2" />
        <line x1="6" y1="8" x2="9" y2="10" />
        <line x1="18" y1="8" x2="15" y2="10" />
        <line x1="6" y1="16" x2="9" y2="14" />
        <line x1="18" y1="16" x2="15" y2="14" />
      </svg>
    </span>
  );
}
