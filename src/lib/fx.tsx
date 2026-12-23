import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

interface FxValue {
  /** true when kinetic effects should run (always on unless OS asks for reduced motion) */
  enabled: boolean;
  /** the operating system asks for reduced motion */
  reduced: boolean;
  /** retained as a no-op for API compatibility; toggle UI was permanently removed */
  toggle: () => void;
}
const FxContext = createContext<FxValue>({ enabled: true, reduced: false, toggle: () => {} });
export const useFx = () => useContext(FxContext);

const systemReduced = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function FxProvider({ children }: { children: ReactNode }) {
  const [reduced, setReduced] = useState(systemReduced);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const enabled = !reduced;
  useEffect(() => {
    document.documentElement.dataset.fx = enabled ? "on" : "off";
  }, [enabled]);

  const value = useMemo<FxValue>(() => ({ enabled, reduced, toggle: () => {} }), [enabled, reduced]);
  return <FxContext.Provider value={value}>{children}</FxContext.Provider>;
}
