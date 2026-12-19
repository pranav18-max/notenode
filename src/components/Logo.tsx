import { brand } from "../data/siteContent";

/** Inline SVG "N" mark (four nodes joined by an N) plus wordmark. No image requests. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#B8FF00" />
      <path d="M9 23V9l14 14V9" fill="none" stroke="#050706" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <g fill="#050706">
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
      <span className="ln" style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 20, lineHeight: 1, letterSpacing: "-0.03em" }}>
        <span style={{ color: "var(--muted)" }}>Note</span>Node
        <span className="sr-only"> {brand.tagline}</span>
      </span>
    </span>
  );
}
