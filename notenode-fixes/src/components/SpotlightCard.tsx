import { useCallback, type ElementType, type HTMLAttributes, type PointerEvent as RPointerEvent } from "react";
import { useFx } from "../lib/fx";

/** Writes --mx/--my (and optional tilt --rx/--ry) straight onto the node. No React state, so zero re-renders on mouse move. */
export function useSpotlight(tilt = false) {
  const { enabled } = useFx();
  const onPointerMove = useCallback((e: RPointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
    if (tilt && enabled) {
      el.style.setProperty("--rx", `${((y / r.height - 0.5) * -6).toFixed(2)}deg`); // max ±3deg
      el.style.setProperty("--ry", `${((x / r.width - 0.5) * 6).toFixed(2)}deg`);
    }
  }, [tilt, enabled]);
  const onPointerLeave = useCallback((e: RPointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  }, []);
  return { onPointerMove, onPointerLeave };
}

type Props = Omit<HTMLAttributes<HTMLElement>, "onPointerMove" | "onPointerLeave"> & {
  as?: ElementType;
  tilt?: boolean;
  pad?: boolean;
} & Record<string, unknown>;

/** Matte Bento surface with cursor-tracking glow, illuminated 1px border beam, lift, optional 3D tilt and press feedback. */
export function SpotlightCard({ as, tilt = false, pad = true, className = "", children, ...rest }: Props) {
  const Tag = (as ?? "div") as ElementType;
  const sp = useSpotlight(tilt);
  return (
    <Tag {...rest} className={`spot${pad ? " spot-pad" : ""} ${className}`.trim()} onPointerMove={sp.onPointerMove} onPointerLeave={sp.onPointerLeave}>
      {children}
    </Tag>
  );
}

/** Pill-shaped tab / filter button with the same glow and beam. Set `active` for the selected one. */
export function SpotlightTab({ active = false, className = "", children, ...rest }: HTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <SpotlightCard as="button" pad={false} type="button" role="tab" aria-selected={active} className={`spot-tab${active ? " on" : ""} ${className}`} {...rest}>
      {children}
    </SpotlightCard>
  );
}

/** Sidebar / filter row with a vertical lime indicator bar when active. */
export function SpotlightRow({ active = false, className = "", children, ...rest }: HTMLAttributes<HTMLElement> & { active?: boolean; as?: ElementType } & Record<string, unknown>) {
  return (
    <SpotlightCard pad={false} className={`spot-row${active ? " on" : ""} ${className}`} aria-current={active ? "true" : undefined} {...rest}>
      {active && <span className="bar-active" aria-hidden="true" />}
      {children}
    </SpotlightCard>
  );
}
