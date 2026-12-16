import { brand } from "../data/siteContent";

/** Inline SVG "N" mark (four nodes joined by an N) plus wordmark. No image requests. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#F4F4F1" />
      <path d="M9 23V9l14 14V9" fill="none" stroke="#0A0A0B" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <g fill="#0A0A0B">
        <circle cx="9" cy="23" r="2.2" /><circle cx="9" cy="9" r="2.2" />
        <circle cx="23" cy="23" r="2.2" /><circle cx="23" cy="9" r="2.2" />
      </g>
    </svg>
  );
}

export function Logo() {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <LogoMark />
      <span style={{ fontFamily: "var(--font-display)", fontSize: 24, lineHeight: 1 }}>
        Note<em>Node</em>
        <span className="sr-only"> {brand.tagline}</span>
      </span>
    </span>
  );
}
