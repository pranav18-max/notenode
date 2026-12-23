import { copy } from "../data/siteContent";

/** Gold means ONE thing: a real faculty/evaluator stamped this answer. */
export function GoldStamp({ demo = false, compact = false }: { demo?: boolean; compact?: boolean }) {
  const label = demo ? copy.verification.demoStampLabel : copy.verification.stampLabel;
  return (
    <span className={`stamp${compact ? " compact" : ""}`} title={label}>
      <svg viewBox="0 0 24 24" width={compact ? 14 : 16} height={compact ? 14 : 16} aria-hidden="true">
        <path d="M12 2l2.4 2.1 3.2-.2.9 3.1 2.8 1.6-1 3.1 1 3.1-2.8 1.6-.9 3.1-3.2-.2L12 22l-2.4-2.1-3.2.2-.9-3.1L2.7 15.4l1-3.1-1-3.1 2.8-1.6.9-3.1 3.2.2z" fill="currentColor" />
        <path d="M8.5 12.2l2.4 2.4 4.6-4.9" fill="none" stroke="#0A0A0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {!compact && <span>{label}</span>}
    </span>
  );
}
