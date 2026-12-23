import type { PointerEvent as RPointerEvent } from "react";

/** Moves the specular rim highlight of a .lglass element with the cursor. Writes --mx on the node; no React state. */
export const glideRim = (e: RPointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
};
