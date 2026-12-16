import { Route, Routes } from "react-router-dom";
import { Logo } from "./components/Logo";
import { brand, copy, levels, curriculum } from "./data/siteContent";

/** PART A CHECK PAGE: proves the config, fonts and tokens work. Replaced by real pages in Part C. */
function SetupCheck() {
  const h = copy.landing.headline;
  const swatches: [string, string][] = [
    ["--bg", "#0A0A0B"], ["--surface", "#121214"], ["--surface-2", "#1A1A1D"], ["--line", "#2A2A2E"],
    ["--text", "#F4F4F1"], ["--muted", "#8C8C94"], ["--gold", "#E8B84A"], ["--flag", "#FF5C4D"], ["--ok", "#5FD39A"],
  ];
  return (
    <div className="container" style={{ paddingTop: 24, paddingBottom: 80 }}>
      <header className="glass" style={{ borderRadius: 999, padding: "10px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Logo />
        <span className="label">Part A · setup check</span>
      </header>

      <section style={{ padding: "80px 0 40px" }}>
        <span className="label">{copy.landing.chip}</span>
        <h1 style={{ margin: "16px 0" }}>{h.before}<em>{h.emphasis}</em>{h.after}</h1>
        <p className="muted reading">{copy.landing.body}</p>
        <div style={{ display: "flex", gap: 12, marginTop: 28 }}>
          <button className="btn btn-primary">{copy.landing.primaryCta} <span className="arrow">→</span></button>
          <button className="btn">{copy.landing.secondaryCta}</button>
        </div>
      </section>

      <h3 style={{ margin: "32px 0 12px" }}>Level ladder</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 12 }}>
        {levels.map((l) => (
          <div className="card" key={l.level}>
            <div className="label">L{l.level} · {l.minXp} XP</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 24 }}>{l.name}</div>
          </div>
        ))}
      </div>

      <h3 style={{ margin: "32px 0 12px" }}>Courses loaded</h3>
      <p className="muted">
        {curriculum.semesters.map((s) => `${s.label}: ${s.courses.length}`).join(" · ")} · {brand.footerLine}
      </p>

      <h3 style={{ margin: "32px 0 12px" }}>Colours</h3>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {swatches.map(([name, hex]) => (
          <div key={name} style={{ width: 110 }}>
            <div style={{ height: 44, borderRadius: 8, background: hex, border: "1px solid var(--line)" }} />
            <div className="label" style={{ marginTop: 6 }}>{name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="*" element={<SetupCheck />} />
    </Routes>
  );
}
