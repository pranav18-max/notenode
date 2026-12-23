import { useEffect, useRef } from "react";
import { useFx } from "../lib/fx";

/** Counts smoothly to `value` (and again whenever it changes). Starts when scrolled into view. Writes the DOM directly, so no re-renders. */
export function RollingNumber({ value, duration = 900, className = "" }: { value: number; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const { enabled } = useFx();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const settle = () => { el.textContent = String(value); shown.current = value; };
    if (!enabled) { settle(); return; }
    const run = () => {
      const from = shown.current, start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        shown.current = Math.round(from + (value - from) * eased);
        el.textContent = String(shown.current);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    el.textContent = String(shown.current);
    if (typeof IntersectionObserver === "undefined") { run(); return () => cancelAnimationFrame(raf); }
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { run(); io.disconnect(); } });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value, enabled, duration]);

  return <span ref={ref} className={`tnum ${className}`.trim()} aria-label={String(value)} />;
}
