import React from "react";

export function Robot({ label, variant = "robert", size = 44 }: { label?: string; variant?: "robert" | "manager" | "agent" | "coordinator"; size?: number }) {
  const accent = variant === "robert" ? "#0064E0" : variant === "manager" ? "#5B4BBE" : variant === "coordinator" ? "#0284C7" : "#64748B";
  return (
    <span className="robot-wrap" aria-hidden="true">
      <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={label ?? "Robot"}>
        <defs>
          <linearGradient id={`metal-${variant}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#cbd5e1" /><stop offset="45%" stopColor="#64748b" /><stop offset="100%" stopColor="#e2e8f0" />
          </linearGradient>
        </defs>
        <line x1="32" y1="6" x2="32" y2="14" stroke={accent} strokeWidth="3" />
        <circle cx="32" cy="6" r="3.5" fill={accent} />
        <rect x="12" y="14" width="40" height="30" rx="9" fill={`url(#metal-${variant})`} stroke="#0f172a" strokeWidth="1.5" />
        <circle cx="24" cy="28" r="4" fill="#0b1026" /><circle cx="40" cy="28" r="4" fill="#0b1026" />
        <circle cx="24" cy="28" r="1.8" fill={accent} /><circle cx="40" cy="28" r="1.8" fill={accent} />
        <rect x="24" y="37" width="16" height="3" rx="1.5" fill="#0f172a" opacity="0.7" />
        <rect x="20" y="46" width="24" height="12" rx="5" fill={`url(#metal-${variant})`} stroke="#0f172a" strokeWidth="1.5" />
        <circle cx="32" cy="52" r="2.4" fill={accent} />
        {variant === "robert" && <path d="M12 20 L6 14 M52 20 L58 14" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />}
      </svg>
      {label && <span className="robot-label">{label}</span>}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    submitted: "● Submitted", pending: "○ Pending", disputed: "▲ Disputed", revised: "◆ Revised", approved: "✓ Approved",
    missing: "✕ Missing", valid: "✓ Valid", invalid: "✕ Invalid",
  };
  return <span className={`pill pill-${status.toLowerCase()}`}>{map[status.toLowerCase()] ?? status}</span>;
}

export function KindChip({ kind }: { kind: string }) {
  return <span className={`kind kind-${kind.toLowerCase()}`}>{kind === "Observed" ? "👁 Observed" : kind === "Derived" ? "ƒ Derived" : kind === "Assumed" ? "? Assumed" : kind === "Projected" ? "→ Projected" : kind}</span>;
}

export function EvidenceDetails({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <details className="evidence-box">
      <summary>{title ?? "Evidence — source, calculation and freshness"}</summary>
      <div>{children}</div>
    </details>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

export function NumInput({ value, onChange, step = 1, min = 0, ariaLabel }: { value: number; onChange: (v: number) => void; step?: number; min?: number; ariaLabel?: string }) {
  return (
    <input
      type="number" className="num-input" value={Number.isFinite(value) ? value : 0} step={step} min={min}
      aria-label={ariaLabel}
      onChange={(e) => { const v = parseFloat(e.target.value); onChange(Number.isFinite(v) ? v : 0); }}
    />
  );
}
