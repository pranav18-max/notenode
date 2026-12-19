import { copy } from "../data/siteContent";

export default function Legal({ kind }: { kind: "terms" | "privacy" }) {
  return (
    <div className="container page reading">
      <h1>{kind === "terms" ? copy.footer.terms : copy.footer.privacy}</h1>
      <p className="muted">{copy.footer.legalPlaceholder}</p>
    </div>
  );
}
