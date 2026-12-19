import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { useFx } from "../lib/fx";

const pad = (w: string, n: number) => w.toUpperCase().padEnd(n, " ").split("");

/** Airport-board keyword: each changing letter flips top-then-bottom in 3D with a small stagger. Static first word when effects are off. */
export function SplitFlapWord({ words, interval = 2800, className = "" }: { words: string[]; interval?: number; className?: string }) {
  const { enabled } = useFx();
  const n = useMemo(() => Math.max(1, ...words.map((w) => w.length)), [words]);
  const [s, setS] = useState({ cur: 0, prev: 0, tick: 0 });

  useEffect(() => {
    if (!enabled || words.length < 2) return;
    const id = window.setInterval(() => setS((v) => ({ cur: (v.cur + 1) % words.length, prev: v.cur, tick: v.tick + 1 })), interval);
    return () => window.clearInterval(id);
  }, [enabled, words, interval]);

  const word = words[enabled ? s.cur : 0] ?? "";
  if (!enabled) return <span className={className}>{word.toUpperCase()}</span>;

  const to = pad(words[s.cur] ?? "", n);
  const from = pad(words[s.prev] ?? "", n);
  return (
    <span className={`sf ${className}`} role="text" aria-label={word}>
      {to.map((ch, p) => {
        const animate = s.tick > 0 && from[p] !== ch;
        const style = { "--d": `${p * 45}ms` } as CSSProperties;
        const show = (c: string) => (c === " " ? "\u00A0" : c);
        return (
          <span className="sf-cell" key={`${s.tick}-${p}`} style={style} aria-hidden="true">
            <span className="sf-half sf-top"><b>{show(ch)}</b></span>
            <span className="sf-half sf-bot"><b>{show(animate ? from[p] : ch)}</b></span>
            {animate && (<>
              <span className="sf-half sf-top sf-flip-top"><b>{show(from[p])}</b></span>
              <span className="sf-half sf-bot sf-flip-bot"><b>{show(ch)}</b></span>
            </>)}
          </span>
        );
      })}
    </span>
  );
}
