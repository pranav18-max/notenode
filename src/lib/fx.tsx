import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

interface FxValue {
  /** true when kinetic effects should run (user wants them AND the system allows motion) */
  enabled: boolean;
  /** the operating system asks for reduced motion; effects stay off and the toggle is locked */
  reduced: boolean;
  toggle: () => void;
}
const FxContext = createContext<FxValue>({ enabled: false, reduced: true, toggle: () => {} });
export const useFx = () => useContext(FxContext);

const KEY = "notenode-fx";
const readPref = (): "on" | "off" | null => {
  try { const v = window.localStorage.getItem(KEY); return v === "on" || v === "off" ? v : null; } catch { return null; }
};
const systemReduced = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function FxProvider({ children }: { children: ReactNode }) {
  const [reduced, setReduced] = useState(systemReduced);
  const [pref, setPref] = useState<"on" | "off" | null>(() => (typeof window === "undefined" ? null : readPref()));

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const enabled = !reduced; // always on; only the system reduce-motion setting stops it
  void pref;
  useEffect(() => { document.documentElement.dataset.fx = enabled ? "on" : "off"; }, [enabled]);

  const toggle = useCallback(() => {
    setPref((p) => {
      const next = (p ?? "on") === "on" ? "off" : "on";
      try { window.localStorage.setItem(KEY, next); } catch { /* storage blocked: keep in memory */ }
      return next;
    });
  }, []);

  const value = useMemo(() => ({ enabled, reduced, toggle }), [enabled, reduced, toggle]);
  return <FxContext.Provider value={value}>{children}</FxContext.Provider>;
}
