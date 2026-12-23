import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useFx } from "../lib/fx";

interface Props { pill: ReactNode; visual: ReactNode; metrics: ReactNode; stamp: ReactNode; className?: string }
const z = (px: number) => ({ "--z": `${px}px` } as CSSProperties);

/** A card that separates along the Z axis into 4 floating layers on hover (and a little as it scrolls into view), then snaps flat. */
export function ExplodedCard({ pill, visual, metrics, stamp, className = "" }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const hover = useRef(false);
  const { enabled } = useFx();

  useEffect(() => {
    const el = root.current, node = inner.current;
    if (!el || !node || !enabled) return;
    let onScreen = false;
    const apply = () => {
      if (hover.current) { node.style.setProperty("--e", "1"); return; }
      const r = el.getBoundingClientRect();
      const mid = (r.top + r.height / 2) / window.innerHeight;           // 0 top .. 1 bottom
      const p = Math.max(0, 1 - Math.abs(mid - 0.5) * 2.2);               // peak when centred
      node.style.setProperty("--e", (p * 0.5).toFixed(3));
    };
    const io = new IntersectionObserver(([en]) => {
      onScreen = en.isIntersecting;
      if (onScreen) { window.addEventListener("scroll", apply, { passive: true }); apply(); }
      else window.removeEventListener("scroll", apply);
    });
    io.observe(el);
    return () => { io.disconnect(); window.removeEventListener("scroll", apply); };
  }, [enabled]);

  const move = (e: React.PointerEvent<HTMLElement>) => {
    if (!enabled || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    const node = inner.current; if (!node) return;
    node.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(2)}deg`);
    node.style.setProperty("--rx", `${(((e.clientY - r.top) / r.height - 0.5) * -12).toFixed(2)}deg`);
  };
  const enter = () => { hover.current = true; inner.current?.style.setProperty("--e", "1"); };
  const leave = () => {
    hover.current = false;
    const n = inner.current; if (!n) return;
    n.style.setProperty("--e", "0"); n.style.setProperty("--rx", "0deg"); n.style.setProperty("--ry", "0deg");
  };

  return (
    <div ref={root} className={`xc ${className}`} onPointerEnter={enter} onPointerMove={move} onPointerLeave={leave}>
      <div ref={inner} className="xc-inner">
        <div className="xc-layer" style={z(70)}>{pill}</div>
        <div className="xc-layer" style={z(30)}>{visual}</div>
        <div className="xc-layer" style={z(55)}>{metrics}</div>
        <div className="xc-layer xc-stamp" style={z(95)}>{stamp}</div>
      </div>
    </div>
  );
}
