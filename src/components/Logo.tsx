import { brand } from "../data/siteContent";

/** Brand logo mark using /logo.png plus NoteNode wordmark. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <img
      src="/logo.png"
      width={size}
      height={size}
      alt=""
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.28),
        objectFit: "cover",
        background: "#050706",
        flex: "none",
      }}
    />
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
