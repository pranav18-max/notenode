import { useEffect } from "react";

/** Mount once. Defines the SVG refraction filter and turns it on only where the browser can use it (Chromium). Others keep the blur-only glass. */
export function LiquidDefs() {
  useEffect(() => {
    try {
      if (CSS.supports("backdrop-filter", "url(#liquid-refract) blur(2px)")) document.documentElement.dataset.refract = "on";
    } catch { /* unsupported: stay on the CSS fallback */ }
  }, []);
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <filter id="liquid-refract" x="-5%" y="-20%" width="110%" height="140%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves={2} seed={7} result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale={9} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}
