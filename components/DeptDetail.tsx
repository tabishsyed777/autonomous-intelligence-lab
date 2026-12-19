"use client";
import {AgentButton} from "@/components/AgentProfile";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useLab } from "@/lib/store";
import { DEPARTMENTS, deptById, sampleRecord, DIVISIONS, defaultAssumptions } from "@/lib/data";
import { deptEconomics, fmtUSD, fmtNum, fmtPct, fmtTokensM } from "@/lib/economics";
import { EvidenceDetails, StatusPill, KindChip, NumInput } from "@/components/ui";
import type { DeptAssumptions } from "@/lib/data";

const TABS = ["Overview", "Workflow", "Economics", "Evidence"] as const;

export default function DeptDetail({ id }: { id: string }) {
  const lab = useLab();
  const dept = deptById(id);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  const a = lab.getAssumptions(dept);
  const e = deptEconomics(dept, a, lab.rates);
  const enabled = lab.enabledIds.includes(dept.id);
  const sample = sampleRecord(dept);
  const division = DIVISIONS.find((d) => d.id === dept.division)!;

  const totalsCalls = useMemo(() => {
    let calls = 0, tokens = 0;
    for (const id of lab.enabledIds) {
      const d = DEPARTMENTS.find((x) => x.id === id)!;
      const ee = deptEconomics(d, lab.getAssumptions(d), lab.rates);
      calls += ee.calls; tokens += ee.inputTokens + ee.outputTokens;
    }
    if (!enabled) tokens += e.inputTokens + e.outputTokens; return { calls, tokens };
  }, [lab]);

  const overheadShare = totalsCalls.tokens > 0 ? lab.rates.monthlyNonModel * ((e.inputTokens + e.outputTokens) / totalsCalls.tokens) : 0;
  const set = (patch: Partial<DeptAssumptions>) => lab.setAssumptions(dept.id, { ...a, ...patch });

  const num = (label: string, value: number, onChange: (v: number) => void, step = 1, hint?: string) => (
    <label className="field" key={label}><span className="field-label">{label}</span><NumInput value={value} step={step} onChange={onChange} ariaLabel={label} />{hint && <span className="field-hint">{hint}</span>}</label>
  );

  return (
    <>
      <p className="small"><Link href="/explore">← All 50 departments</Link> · {division.name} ({division.range}) · Coordinator: {division.coordinator}</p>
      <p className="eyebrow">{dept.id} · Department agent · Illustrative simulation</p>
      <h1>{dept.name}</h1><AgentButton id={id} label="Agent profile and budget"/>
      <p className="lead">{dept.workflow}. Metric: <strong>{dept.metric}</strong> — {dept.direction.toLowerCase()} · Unit: {dept.unit} · Period: {dept.period}</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "12px 0" }}>
        <button type="button" className="btn btn-primary" aria-pressed={enabled} onClick={() => lab.toggleEnabled(dept.id)}>
          {enabled ? "✓ In your scenario — remove" : "Try this change"}
        </button>
        <button type="button" className="btn" aria-pressed={lab.savedIds.includes(dept.id)} onClick={() => lab.toggleSaved(dept.id)}>{lab.savedIds.includes(dept.id) ? "★ Saved" : "☆ Save department"}</button>
        <Link href="/calculator" className="btn btn-ghost">Calculator</Link>
        <Link href="/brief" className="btn btn-ghost">Owner brief</Link>
        <Link href="/map" className="btn btn-ghost">Agent map</Link>
      </div>
      <p className="small muted">Reading this page costs nothing. <strong>Try this change</strong> is the only control that enables its costs — it updates the map, calculator and brief together. Sample record amounts below are distinct from measured outcomes.</p>

      <div className="tabs" role="tablist" aria-label="Department sections">
        {TABS.map((t) => <button key={t} type="button" role="tab" className="tab-btn" aria-selected={tab === t} onClick={() => setTab(t)}>{t}</button>)}
      </div>

      {tab === "Overview" && (
        <>
          <div className="grid2">
            <div className="card"><h3>Why an agent is useful here</h3><p>{dept.rationale}</p><p><strong>Where a simple deterministic rule is sufficient:</strong> {dept.deterministicNote}</p></div>
            <div className="card"><h3>Approval boundary</h3><p>{dept.approvalBoundary}</p><p className="small"><strong>Human owner (accountable):</strong> {dept.role}</p><p className="small"><strong>Dependent teams:</strong> {dept.dependents}</p></div>
          </div>
          <div className="card">
            <h3>Metric definition</h3>
            <table><tbody>
              <tr><th>Metric</th><td>{dept.metric}</td></tr>
              <tr><th>Formula</th><td>{dept.formula}</td></tr>
              <tr><th>Unit · Period · Direction</th><td>{dept.unit} · {dept.period} · <strong>{dept.direction}</strong></td></tr>
              <tr><th>Measured benefit?</th><td>{enabled ? "Modelled from your editable assumptions below — not measured." : "Unknown until enabled and piloted. Departments with no measured benefit are marked unknown, never guessed."}</td></tr>
            </tbody></table>
          </div>
          <div className="card">
            <h3>Sample record — before and after processing</h3>
            <p><strong>Before:</strong> {sample.before}</p>
            <p><strong>After:</strong> {sample.after}</p>
            <p className="small">Trigger: {dept.trigger}. Source records: {dept.sources}.</p>
          </div>
        </>
      )}

      {tab === "Workflow" && (
        <>
          <div className="card"><h3>Current process (old manual process)</h3><p>{dept.manualProcess}</p><h3>Incoming information</h3><p>{dept.sources} — triggered by: {dept.trigger}.</p></div>
          <div className="card"><h3>Agent steps</h3><p>{dept.agentSteps}</p><h3>Deterministic checks (done in code, not by a language model)</h3><p>{dept.deterministicNote} Schema, period, currency, units and freshness are validated before any figure is accepted; duplicates are detected on department + period + metric + entity + revision.</p><h3>Human decision</h3><p>{dept.approvalBoundary}</p><h3>Outgoing information</h3><p>{dept.artifact}. Submitted once to the {division.coordinator.toLowerCase()}, which consolidates it for Robert. No peer-to-peer forwarding.</p></div>
          <div className="card"><h3>Failure example — exception with a recovery path</h3><p><span className="pill pill-disputed">▲ Exception</span> {dept.exception}</p><p><strong>Recovery:</strong> {dept.recovery}</p><p className="small muted">If the agent step fails outright, the submission is marked missing or invalid and the coordinator reports the gap (e.g. 49/50) rather than treating it as zero.</p></div>
        </>
      )}

      {tab === "Economics" && (
        <>
          <p className="small muted">All inputs are fictional placeholders in USD and fully editable. Hours with assistance include review, exception handling, corrections and ongoing supervision. Formulas: baseline = volume × manual minutes ÷ 60; assisted volume = volume × eligible × adoption; after-hours as defined in the methodology. <KindChip kind="Assumed" /> fictional inputs · <KindChip kind="Derived" /> computed by the rules engine.</p>
          <div className="form-grid">
            {num("Task volume / month", a.volume, (v) => set({ volume: v }), 10)}
            {num("Manual minutes per task (baseline)", a.manualMinutes, (v) => set({ manualMinutes: v }), 1)}
            {num("Share eligible for assistance (0–1)", a.eligible, (v) => set({ eligible: Math.min(1, Math.max(0, v)) }), 0.05)}
            {num("Adoption (0–1)", a.adoption, (v) => set({ adoption: Math.min(1, Math.max(0, v)) }), 0.05)}
            {num("Review minutes per assisted task", a.reviewMinutes, (v) => set({ reviewMinutes: v }), 0.5, "Human checking time — the review burden.")}
            {num("Rework probability", a.reworkProb, (v) => set({ reworkProb: Math.min(1, Math.max(0, v)) }), 0.05)}
            {num("Fix minutes when rework happens", a.fixMinutes, (v) => set({ fixMinutes: v }), 1)}
            {num("Supervision hours / month", a.supervisionHours, (v) => set({ supervisionHours: v }), 0.5)}
            {num("Input tokens per call", a.inputTokensPerCall, (v) => set({ inputTokensPerCall: v }), 100)}
            {num("Output tokens per call", a.outputTokensPerCall, (v) => set({ outputTokensPerCall: v }), 50)}
          </div>
          <div className="table-scroll"><table>
            <thead><tr><th>Measure</th><th className="num">Baseline (manual)</th><th className="num">With agent</th><th className="num">Change</th></tr></thead>
            <tbody>
              <tr><td>Minutes per task</td><td className="num">{fmtNum(a.manualMinutes, 1)}</td><td className="num">{fmtNum(a.reviewMinutes + a.reworkProb * a.fixMinutes, 1)} review + rework</td><td className="num">{fmtNum(a.manualMinutes - (a.reviewMinutes + a.reworkProb * a.fixMinutes), 1)} min</td></tr>
              <tr><td>Monthly hours</td><td className="num">{fmtNum(e.baselineHours, 2)}</td><td className="num">{fmtNum(e.afterHours, 2)}</td><td className="num"><strong>{fmtNum(e.hoursFreed, 2)} freed ({fmtPct(e.effortReduction)})</strong></td></tr>
              <tr><td>Model calls / month</td><td className="num">—</td><td className="num">{fmtNum(e.calls)}</td><td className="num">{fmtTokensM(e.inputTokens + e.outputTokens)} tokens</td></tr>
              <tr><td>Input tokens</td><td className="num" colSpan={3}>{fmtNum(e.inputTokens)} billed · {fmtTokensM(e.inputTokens)} · cost {fmtUSD(e.inputCost)} at ${lab.rates.inputPricePerM}/M</td></tr>
              <tr><td>Output tokens</td><td className="num" colSpan={3}>{fmtNum(e.outputTokens)} billed · {fmtTokensM(e.outputTokens)} · cost {fmtUSD(e.outputCost)} at ${lab.rates.outputPricePerM}/M</td></tr>
              <tr><td>Model spend / month</td><td className="num" colSpan={3}><strong>{fmtUSD(e.modelCost)}</strong> (Robert, Manager and reporting calls are counted once inside workflow totals — never added again here)</td></tr>
              <tr><td>Allocated overhead / month</td><td className="num" colSpan={3}>{fmtUSD(overheadShare)} — basis: share of scenario tokens including this workflow for preview ({fmtTokensM(e.inputTokens + e.outputTokens)} of {fmtTokensM(totalsCalls.tokens)}), applied to the {fmtUSD(lab.rates.monthlyNonModel)} monthly non-model pool (hosting, tools, support). Basis is shown so it can be challenged.</td></tr>
            </tbody></table></div>
          <div className="grid2">
            <div className="card"><h3>Staffing implications</h3><p>{fmtNum(e.hoursFreed, 1)} hours/month freed = {fmtNum(e.hoursFreed / lab.rates.paidHoursPerFTE, 2)} FTE of capacity — worth {fmtUSD(e.valueAtRate)} at ${lab.rates.hourlyCost}/h <em>as capacity</em>. Default assumption: time is reassigned, payroll unchanged ($0). Any cash removal must be a real, confirmed cost category on the calculator.</p></div>
            <div className="card"><h3>Cash effects &amp; downstream changes</h3><p>Model spend {fmtUSD(e.modelCost)}/mo plus allocated overhead {fmtUSD(overheadShare)}/mo. Cash expense removed: <strong>$0 by default</strong> — choose a confirmed category on the <Link href="/calculator">calculator</Link>. Downstream: {dept.dependents} receive a fresher, consistently-defined {dept.artifact.toLowerCase()}.</p></div>
          </div>
          <p><button type="button" className="btn btn-small" onClick={() => { lab.setAssumptions(dept.id, defaultAssumptions(dept)); lab.logEvent(`Reset ${dept.id} assumptions`, "Department inputs restored to fictional defaults.", "Assumed"); }}>Restore default assumptions</button></p>
        </>
      )}

      {tab === "Evidence" && (
        <div className="card">
          <h3>Evidence for {dept.id} · {dept.name}</h3>
          <table><tbody>
            <tr><th>Status in scenario</th><td>{enabled ? <StatusPill status="approved" /> : <StatusPill status="pending" />} {enabled ? "Enabled — costs count in calculator and brief." : "Not enabled — browsing only, no costs."}</td></tr>
            <tr><th>Source records</th><td>{dept.sources} <KindChip kind="Observed" /> (in a real pilot: read-only connector snapshots; here: fictional fixtures)</td></tr>
            <tr><th>Computation</th><td>{dept.formula} <KindChip kind="Derived" /></td></tr>
            <tr><th>Assumptions</th><td>Volume {fmtNum(a.volume)}, manual {fmtNum(a.manualMinutes, 1)} min, eligible {fmtPct(a.eligible, 0)}, adoption {fmtPct(a.adoption, 0)}, review {fmtNum(a.reviewMinutes, 1)} min, rework {fmtPct(a.reworkProb, 0)} × {fmtNum(a.fixMinutes, 0)} min, supervision {fmtNum(a.supervisionHours, 1)} h. <KindChip kind="Assumed" /></td></tr>
            <tr><th>Projection</th><td>Monthly hours freed {fmtNum(e.hoursFreed, 1)} ({fmtPct(e.effortReduction)}) — <KindChip kind="Projected" />, depends on demand and quality holding. If quality falls below threshold, the benefit claim is suppressed.</td></tr>
            <tr><th>Owner &amp; timestamp</th><td>{dept.role} · Simulation snapshot v{lab.briefVersion} · {new Date().toLocaleDateString("en-GB")}</td></tr>
            <tr><th>Failure example</th><td>{dept.exception} Recovery: {dept.recovery}</td></tr>
          </tbody></table>
          <EvidenceDetails title="Permission decision for this workflow">
            <p>AgentOps HQ check (simulated): read approved sources only · no write access to payments, ads, prices or HR records · budget reserved per call · every output logged with evidence links. Generated text cannot overwrite measured totals.</p>
          </EvidenceDetails>
          <p className="small">Previous / next: <Link href={`/explore/${DEPARTMENTS[(DEPARTMENTS.findIndex((d) => d.id === dept.id) + DEPARTMENTS.length - 1) % 50].id}`}>← previous department</Link> · <Link href={`/explore/${DEPARTMENTS[(DEPARTMENTS.findIndex((d) => d.id === dept.id) + 1) % 50].id}`}>next department →</Link></p>
        </div>
      )}
    </>
  );
}
