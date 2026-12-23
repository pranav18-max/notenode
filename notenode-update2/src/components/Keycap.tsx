import { useEffect, useRef, type ReactNode } from "react";

/** Physical beveled keycap. Pass `combo` (e.g. "/" or "mod+k" or "Escape") and it presses down when that key is hit. */
export function Keycap({ children, combo }: { children: ReactNode; combo?: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!combo) return;
    const wantMod = combo.toLowerCase().startsWith("mod+");
    const key = combo.toLowerCase().replace(/^mod\+/, "");
    const down = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== key || wantMod !== (e.metaKey || e.ctrlKey)) return;
      ref.current?.classList.add("press");
      window.setTimeout(() => ref.current?.classList.remove("press"), 140);
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [combo]);
  return <kbd ref={ref} className="keycap">{children}</kbd>;
}
