import { useEffect, useRef } from "react";
import { useFx } from "../lib/fx";

/** Fixed, click-through canvas of fine emerald/lime sine ribbons. 30fps cap, pauses when the tab is hidden, bends gently with cursor height.
 *  With Kinetic FX off (or reduced motion) it paints one still frame. */
export function AmbientWaveBg({ lines = 10 }: { lines?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { enabled } = useFx();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let w = 0, h = 0, raf = 0, last = 0, t = 0, targetY = 0.5, curY = 0.5;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < lines; i++) {
        const k = i / Math.max(1, lines - 1);
        const amp = h * (0.07 + 0.05 * k) * (0.85 + (curY - 0.5) * 0.9);
        const base = h * (0.3 + 0.34 * k);
        const freq = 1.4 + k * 1.1;
        const phase = t * (0.25 + k * 0.12) + i * 0.9;
        ctx.beginPath();
        for (let x = 0; x <= w + 12; x += 12) {
          const nx = x / w;
          const y = base + Math.sin(nx * Math.PI * freq + phase) * amp + Math.sin(nx * Math.PI * 2.3 * freq - phase * 0.7) * amp * 0.4;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = i % 3 === 0 ? "rgba(184,255,0,0.08)" : "rgba(16,185,129,0.14)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr)); canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 33) return;
      t += Math.min(0.1, (now - last) / 1000); last = now;
      curY += (targetY - curY) * 0.06;
      draw();
    };
    const onMove = (e: PointerEvent) => { targetY = e.clientY / window.innerHeight; };
    const onVis = () => { cancelAnimationFrame(raf); if (!document.hidden && enabled) raf = requestAnimationFrame(loop); };

    resize();
    window.addEventListener("resize", resize);
    if (enabled) {
      raf = requestAnimationFrame(loop);
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("visibilitychange", onVis);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [enabled, lines]);

  return <canvas ref={ref} className="wave-bg" aria-hidden="true" />;
}
