import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { glideRim } from "../lib/rim";

export interface DockItem { id: string; label: string; to?: string }
interface Props { items: DockItem[]; value: string; onChange?: (id: string) => void; ariaLabel: string; size?: "md" | "sm"; mode?: "tabs" | "nav"; className?: string }

/** Floating glass tab dock. The active tab sits inside a glossy lens that glides and stretches to the next tab with spring easing. */
export function LiquidTabDock({ items, value, onChange, ariaLabel, size = "md", mode = "tabs", className = "" }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const tabs = useRef(new Map<string, HTMLElement>());
  const first = useRef(true);
  const [lens, setLens] = useState<{ x: number; w: number } | null>(null);

  const measure = useCallback(() => {
    const b = tabs.current.get(value);
    setLens(b ? { x: b.offsetLeft, w: b.offsetWidth } : null);
  }, [value]);

  useLayoutEffect(measure, [measure, items]);
  useEffect(() => {
    const el = track.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    tabs.current.get(value)?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [value]);

  const onKey = (e: KeyboardEvent) => {
    if (mode === "nav" || !onChange || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
    const i = items.findIndex((x) => x.id === value);
    const n = items[(i + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length];
    onChange(n.id);
    tabs.current.get(n.id)?.focus();
  };

  const ref = (id: string) => (el: HTMLElement | null) => { if (el) tabs.current.set(id, el); else tabs.current.delete(id); };
  return (
    <div className={`dock lglass ${size} ${className}`.trim()} onPointerMove={glideRim}>
      <div className="dock-track" ref={track} role={mode === "tabs" ? "tablist" : undefined} aria-label={ariaLabel} onKeyDown={onKey}>
        {lens && <span className="dock-lens" aria-hidden="true" style={{ transform: `translateX(${lens.x}px)`, width: lens.w + 8 }} />}
        {items.map((it) => mode === "nav" && it.to ? (
          <Link key={it.id} to={it.to} className="dock-tab" aria-current={it.id === value ? "page" : undefined} ref={ref(it.id)}>{it.label}</Link>
        ) : (
          <button key={it.id} type="button" role="tab" className="dock-tab" aria-selected={it.id === value} tabIndex={it.id === value ? 0 : -1}
            ref={ref(it.id)} onClick={() => onChange?.(it.id)}>{it.label}</button>
        ))}
      </div>
    </div>
  );
}
