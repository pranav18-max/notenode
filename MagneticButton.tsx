import { useEffect, useRef, type ElementType, type HTMLAttributes } from "react";
import { useFx } from "../lib/fx";

type Props = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  variant?: "primary" | "glass" | "ghost";
  /** max pull toward the pointer, in px */
  strength?: number;
} & Record<string, unknown>;

/** Pulls up to `strength` px toward the pointer with spring easing, snaps back on leave, and sweeps a diagonal sheen on hover. */
export function MagneticButton({ as, variant = "primary", strength = 5, className = "", children, ...rest }: Props) {
  const Tag = (as ?? "button") as ElementType;
  const ref = useRef<HTMLElement>(null);
  const { enabled } = useFx();
  const s = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0 });

  useEffect(() => () => cancelAnimationFrame(s.current.raf), []);

  const run = () => {
    const st = s.current;
    cancelAnimationFrame(st.raf);
    const step = () => {
      st.x += (st.tx - st.x) * 0.18; st.y += (st.ty - st.y) * 0.18;
      if (ref.current) ref.current.style.transform = `translate3d(${st.x.toFixed(2)}px, ${st.y.toFixed(2)}px, 0)`;
      if (Math.abs(st.tx - st.x) > 0.05 || Math.abs(st.ty - st.y) > 0.05) st.raf = requestAnimationFrame(step);
      else if (ref.current && st.tx === 0 && st.ty === 0) ref.current.style.transform = "";
    };
    st.raf = requestAnimationFrame(step);
  };
  const move = (e: React.PointerEvent<HTMLElement>) => {
    if (!enabled || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 2)));
    const ny = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height / 2)));
    s.current.tx = nx * strength; s.current.ty = ny * strength;
    run();
  };
  const leave = () => { s.current.tx = 0; s.current.ty = 0; run(); };

  return (
    <Tag ref={ref} {...rest} className={`mbtn mbtn-${variant} ${className}`.trim()} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </Tag>
  );
}
