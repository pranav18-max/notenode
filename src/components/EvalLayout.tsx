import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";

/** Separate, plain workspace for faculty and evaluators: no XP, streaks or asking. */
export function EvalLayout() {
  const { profile, signOut } = useAuth();
  const nav = useNavigate();
  return (
    <div className="eval">
      <header className="eval-head">
        <strong>NoteNode · Evaluator</strong>
        <nav>
          <NavLink end to="/evaluator-dashboard">Review answers</NavLink>
          <NavLink to="/evaluator-dashboard/quizzes">Quizzes</NavLink>
          <NavLink to="/evaluator-dashboard/materials">Materials</NavLink>
        </nav>
        <span>{profile?.display_name}</span>
        <button className="btn" onClick={async () => { await signOut(); nav("/staff"); }}>Sign out</button>
      </header>
      <main><Outlet /></main>
    </div>
  );
}
