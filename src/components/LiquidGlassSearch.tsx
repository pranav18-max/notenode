import { useState, type FormEvent, type PointerEvent as RPointerEvent, type RefObject } from "react";
import { Link } from "react-router-dom";
import { Keycap } from "./Keycap";

export interface SearchResult { id: string; title: string; meta?: string; to: string }

interface Props {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  placeholder: string;
  label: string;
  inputRef?: RefObject<HTMLInputElement>;
  results?: SearchResult[];
  emptyText?: string;
  big?: boolean;
}

/** Refractive glass search pill. Specular highlight glides across the rim with the cursor; focus lights a lime rim and surfaces instant results. */
export function LiquidGlassSearch({ value, onChange, onSubmit, placeholder, label, inputRef, results, emptyText = "", big = false }: Props) {
  const [focus, setFocus] = useState(false);
  const move = (e: RPointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  };
  const submit = (e: FormEvent) => { e.preventDefault(); onSubmit(); };
  const showPanel = focus && value.trim().length > 0 && results !== undefined;

  return (
    <div className={`lsearch${big ? " big" : ""}`}>
      <form role="search" className={`lglass${focus ? " is-focus" : ""}`} onSubmit={submit} onPointerMove={move}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input ref={inputRef} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={label}
          autoComplete="off" onKeyDown={(e) => { if (e.key === "Escape") (e.target as HTMLInputElement).blur(); }} />
        <Keycap combo="/">/</Keycap>
      </form>
      {showPanel && (
        <div className="lsearch-panel lglass" role="listbox" onMouseDown={(e) => e.preventDefault()}>
          {results.length === 0
            ? <div className="empty">{emptyText}</div>
            : results.map((r) => (
              <Link key={r.id} to={r.to} role="option" aria-selected="false" onClick={() => setFocus(false)}>
                <strong>{r.title}</strong>{r.meta && <span className="meta">{r.meta}</span>}
              </Link>))}
        </div>
      )}
    </div>
  );
}
