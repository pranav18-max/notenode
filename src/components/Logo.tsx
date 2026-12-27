import { brand } from "../data/siteContent";

/** Inline SVG "N" mark (four nodes joined by an N) plus wordmark. No image requests. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return <img src="/logo.png" width={size} height={size} alt="" style={{ borderRadius: size * 0.28, flex: "none" }} />;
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
