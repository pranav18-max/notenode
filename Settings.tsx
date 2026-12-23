import { Link, useNavigate } from "react-router-dom";
import { copy, pageCopy } from "../data/siteContent";
import { useAuth } from "../lib/auth";

export default function Settings() {
  const { signOut } = useAuth();
  const nav = useNavigate();
  return (
    <div className="container page reading">
      <h1>Settings</h1>
      <div className="stack">
        <Link className="card" to="/u/me">{pageCopy.profile.edit}</Link>
        <Link className="card" to="/onboarding">{copy.onboarding.title}</Link>
        <Link className="card" to="/privacy">{copy.footer.privacy}</Link>
        <button className="btn" onClick={async () => { await signOut(); nav("/"); }}>{pageCopy.profile.signOut}</button>
      </div>
    </div>
  );
}
