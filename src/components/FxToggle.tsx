import { pageCopy } from "../data/siteContent";
import { useFx } from "../lib/fx";

/** Navbar switch: "Kinetic FX: ON". Locked off when the system asks for reduced motion. */
export function FxToggle() {
  const { enabled, reduced, toggle } = useFx();
  const k = pageCopy.kinetic;
  return (
    <button type="button" className="fxtoggle" onClick={toggle} disabled={reduced} aria-pressed={enabled} title={reduced ? k.fxSystem : k.fxHint}>
      <span className={`fx-dot${enabled ? " on" : ""}`} aria-hidden="true" />
      {enabled ? k.fxOn : k.fxOff}
    </button>
  );
}
