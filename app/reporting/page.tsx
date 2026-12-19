"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useLab } from "@/lib/store";
import { DEPARTMENTS, DIVISIONS, DIVISION_ACCENTS } from "@/lib/data";
import { fmtUSD, fmtNum } from "@/lib/economics";
import {
  createRecord, applySubmission, introduceConflict, resolveConflict, restoreMissing,
  canFinalize, approveAll, isException, rollupSummary, formatMetricValue, deltaLabel, toCSV,
  type SubmissionRecord,
} from "@/lib/reporting";
import { Robot, StatusPill } from "@/components/ui";

const now = () => new Date().toISOString();
const deptOf = (id: string) => DEPARTMENTS.find((d) => d.id === id)!;

function freshCycle(cycle: number, withheldId: string): SubmissionRecord[] {
  const ts = now();
  return DEPARTMENTS.map((d) => {
    const created = createRecord(d, cycle, ts);
    if (d.id === withheldId) return applySubmission(created, created.authoritativeValue, "missing", "Withheld by the owner for this demonstration", `cycle${cycle}:${d.id}:withheld:r2`, ts).record;
    return applySubmission(created, created.authoritativeValue, "submitted", "Validated: schema, period, currency, units, owner, freshness", `cycle${cycle}:${d.id}:submit:r2`, ts).record;
  });
}

export default function ReportingPage() {
  const lab = useLab();
  const [cycle, setCycle] = useState(0);
  const [records, setRecords] = useState<SubmissionRecord[]>(() => DEPARTMENTS.map((d) => createRecord(d, 0, now())));
  const [ran, setRan] = useState(false);
  const [withheldId, setWithheldId] = useState("D23");
  const [conflictId, setConflictId] = useState("");
  const [log, setLog] = useState<string[]>(["Cycle not started. Robert distributes one template and sets the cutoff."]);
  const [finalLabel, setFinalLabel] = useState(false);
  const [duplicateAttempts, setDuplicateAttempts] = useState(0);

  const submittedCount = records.filter((r) => ["submitted", "revised", "approved", "disputed"].includes(r.status)).length;
  const exceptions = records.filter(isException);
  const gate = useMemo(() => canFinalize(records), [records]);
  const addLog = (m: string) => setLog((l) => [m, ...l].slice(0, 16));
  const patch = (id: string, next: SubmissionRecord) => setRecords((prev) => prev.map((r) => (r.id === id ? next : r)));

  const runCycle = () => {
    const c = cycle + 1;
    setCycle(c);
    setRecords(freshCycle(c, withheldId));
    setRan(true); setFinalLabel(false); setConflictId(""); setDuplicateAttempts(0);
    addLog(`Cycle ${c} run from a fresh ledger: 49 validated submissions, ${withheldId} withheld → completeness 49/50 (not zero revenue). D50 submitted its action register as its own input.`);
    lab.logEvent(`Reporting cycle ${c} run`, `49/50 submitted; ${withheldId} withheld. Critical gap blocks the FINAL label.`, "Projected");
  };

  const doIntroduceConflict = () => {
    const target = conflictId || "D09";
    const rec = records.find((r) => r.id === target)!;
    const res = introduceConflict(rec, cycle || 1, now());
    if (!res.accepted) {
      addLog(`Conflict on ${target} REJECTED: ${res.reason}. Authoritative value ${formatMetricValue(rec.authoritativeValue, rec.unit)} unchanged.`);
      lab.logEvent(`Second conflict on ${target} rejected`, res.reason, "Exception");
      return;
    }
    setConflictId(target); patch(target, res.record); setFinalLabel(false);
    addLog(`Conflict on ${target}: a second value appeared (+${formatMetricValue(res.record.disputedValue! - rec.authoritativeValue, rec.unit)} in ${rec.unit === "%" ? deltaLabel(rec.unit) : rec.unit.toLowerCase()}). The authoritative ${formatMetricValue(rec.authoritativeValue, rec.unit)} is preserved separately; Manager routed only this exception to the accountable reviewer.`);
    lab.logEvent(`Conflict on ${target}`, `Disputed ${formatMetricValue(res.record.disputedValue!, rec.unit)} vs authoritative ${formatMetricValue(rec.authoritativeValue, rec.unit)}. Both preserved; finalisation blocked.`, "Exception");
  };

  const doResolve = () => {
    const target = conflictId;
    if (!target) { addLog("Resolve rejected: no department selected / no active dispute."); return; }
    const rec = records.find((r) => r.id === target)!;
    const res = resolveConflict(rec, cycle || 1, now());
    if (!res.accepted) { addLog(`Resolve on ${target} REJECTED: ${res.reason}.`); return; }
    patch(target, res.record);
    addLog(`${target} resolved with ledger evidence: authoritative value ${formatMetricValue(rec.authoritativeValue, rec.unit)} confirmed exactly (new revision r${res.record.revision}); the conflicting value was discarded, not subtracted. History r1…r${res.record.revision} retained below.`);
    lab.logEvent(`${target} conflict resolved`, `Authoritative ${formatMetricValue(rec.authoritativeValue, rec.unit)} restored exactly.`, "Derived");
  };

  const doRetryDuplicate = () => {
    const target = conflictId || "D09";
    const rec = records.find((r) => r.id === target)!;
    const key = rec.processedKeys[rec.processedKeys.length - 1];
    const res = applySubmission(rec, rec.authoritativeValue, rec.status, "Duplicate retry (should be rejected)", key, now());
    setDuplicateAttempts((n) => n + 1);
    addLog(`Duplicate retry of ${target} (key ${key}): ${res.accepted ? "ACCEPTED — BUG" : "rejected by idempotency check — record object unchanged, totals and charges unchanged"} (attempt #${duplicateAttempts + 1}).`);
    lab.logEvent("Duplicate retry blocked", `Idempotency key ${key} already processed for ${target}. No double-count, no double charge.`, "Derived");
  };

  const doRestoreWithheld = () => {
    const rec = records.find((r) => r.id === withheldId)!;
    const res = restoreMissing(rec, cycle || 1, now());
    if (!res.accepted) { addLog(`Restore ${withheldId} rejected: ${res.reason}.`); return; }
    patch(withheldId, res.record);
    addLog(`${withheldId} submitted as revision r${res.record.revision} with its authoritative value ${formatMetricValue(rec.authoritativeValue, rec.unit)}. Re-run Final assembly to check completeness.`);
  };

  const doFinalize = () => {
    const g = canFinalize(records);
    if (!g.ok) {
      addLog(`FINAL withheld — ${g.blockers.length} blocker(s), finalisation refused: ${g.blockers.join(" · ")}. The brief stays DRAFT.`);
      lab.logEvent("Final assembly refused", `${g.blockers.length} blocker(s): ${g.blockers.slice(0, 3).join("; ")}`, "Exception");
      return;
    }
    setRecords((prev) => approveAll(prev, cycle || 1, now()));
    setFinalLabel(true);
    addLog("All 50 approved with zero unresolved disputes. The separate final assembly step read the five rollups (D50's action register included as one input) and issued the versioned brief for human sign-off.");
    lab.logEvent("Final assembly complete", "50/50 approved through five rollups, guard passed. Human sign-off still required.", "Decision");
  };

  const download = (name: string, csv: string) => {
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
  };

  const exportCSV = () => {
    const rows = records.map((r) => {
      const d = deptOf(r.id);
      return [r.id, d.name, d.division, `cycle${cycle || 1}`, r.status, r.revision, r.metric, r.unit, r.authoritativeValue, r.disputedValue ?? "", r.note, r.updatedAt, r.processedKeys.join(";")];
    });
    download(`reporting-cycle-${cycle || 1}.csv`, toCSV(
      ["department_id", "department", "division", "cycle", "status", "revision", "metric_name", "metric_unit", "authoritative_value", "disputed_value", "note", "last_updated", "idempotency_keys"],
      rows,
    ));
    lab.bumpBrief(); addLog(`Exported reporting-cycle-${cycle || 1}.csv (one row per department, values in each metric's own unit — see metric_unit).`);
  };

  const exportHistoryCSV = () => {
    const rows: (string | number)[][] = [];
    for (const r of records) for (const h of r.history) rows.push([r.id, `cycle${cycle || 1}`, h.seq, h.revision, h.kind, h.value, r.unit, h.note, h.idempotencyKey, h.timestamp]);
    download(`reporting-revisions-${cycle || 1}.csv`, toCSV(
      ["department_id", "cycle", "seq", "revision", "kind", "value", "unit", "note", "idempotency_key", "timestamp"],
      rows,
    ));
    addLog(`Exported reporting-revisions-${cycle || 1}.csv (${rows.length} history entries — nothing was overwritten).`);
  };

  const tokenModel = useMemo(() => {
    const input = 50 * 4000 + 5 * 6000 + 8000;
    const output = 50 * 500 + 5 * 600 + 1200;
    const cost = input * lab.rates.inputPricePerM / 1e6 + output * lab.rates.outputPricePerM / 1e6;
    return { input, output, cost };
  }, [lab.rates]);

  const rollups = DIVISIONS.map((div) => ({ div, summary: rollupSummary(records, DEPARTMENTS.filter((d) => d.division === div.id).map((d) => d.id)) }));

  return (
    <>
      <p className="eyebrow">Reporting room · Enterprise preset (separate from the retailer) · Illustrative simulation</p>
      <h1>50 departments, one owner report</h1>
      <p className="lead">Enterprise expenses here never touch the $1M retailer. Each department submits once to its division; each coordinator sends one rollup; a separate final assembly step reads all 50 through the five rollups. D50 supplies the action register as its own input — final assembly is charged separately, and a completed report is never fed back into its own inputs.</p>

      <div className="grid2">
        <div className="card"><h3>Before — manual consolidation</h3><p>50 department reports + 5 division summaries + 1 executive brief = <strong>55 scheduled handoffs</strong> before revisions. You can change the structure; nothing assumes every department emails every other.</p><p className="small">Labour model: 50×2h preparation + 5×3h consolidation + 5h executive assembly = <strong>120 hours</strong> per cycle.</p></div>
        <div className="card"><h3>After — standardised, parallel, exception-routed</h3>
          <ol className="small">
            <li>Robert opens a cycle, distributes one template, sets the cutoff.</li>
            <li>Each agent reads only its approved source and submits one structured snapshot to the shared ledger. No peer forwarding.</li>
            <li>Validate schema, currency, period, freshness, units, owner. Deduplicate; keep prior versions.</li>
            <li>Reconcile by metric ownership — Finance owns recognised revenue, Marketing owns platform attribution. Both valid, kept distinct.</li>
            <li><Robot variant="manager" size={20} /> Manager sends only unresolved exceptions to reviewers. Robert tracks status &amp; deadlines.</li>
            <li>A deterministic aggregator sums additive measures and recomputes rates from numerator ÷ denominator. Inventory snapshots are never summed across dates; departmental percentages are never averaged unweighted; <strong>metrics in different units are never added together</strong>.</li>
            <li>The Reporting agent drafts narrative from validated totals; every assertion links to source + calculation.</li>
            <li>Robert presents a versioned brief — decisions, owners, deadlines, limitations. <strong>Final sign-off is human.</strong></li>
          </ol>
          <p className="small">Assisted labour: 50×0.5h approval + 5×1h exceptions + 2h assembly = <strong>32 hours</strong>. Saving <strong>88 hours (73.3%)</strong> of modelled reporting effort. The new process still has 50 submissions — the saving comes from standardisation, parallel work and exception routing. Elapsed time is separate: it depends on the slowest required submission.</p>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Run the cycle {cycle ? `(cycle ${cycle})` : ""}</h2>
        <div className="form-grid">
          <label className="field"><span className="field-label">Withhold this report</span>
            <select value={withheldId} onChange={(e) => setWithheldId(e.target.value)} aria-label="Department to withhold">{DEPARTMENTS.map((d) => <option key={d.id} value={d.id}>{d.id} · {d.name}</option>)}</select></label>
          <label className="field"><span className="field-label">Or introduce a conflict on</span>
            <select value={conflictId} onChange={(e) => setConflictId(e.target.value)} aria-label="Department for conflict"><option value="">(choose on conflict)</option>{DEPARTMENTS.map((d) => <option key={d.id} value={d.id}>{d.id} · {d.name}</option>)}</select></label>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "10px 0" }}>
          <button type="button" className="btn btn-primary" onClick={runCycle}>▶ Run cycle (fresh ledger)</button>
          <button type="button" className="btn" onClick={doIntroduceConflict} disabled={!ran}>Introduce conflicting total</button>
          <button type="button" className="btn" onClick={doResolve} disabled={!conflictId}>Resolve with evidence</button>
          <button type="button" className="btn" onClick={doRetryDuplicate} disabled={!ran}>Retry duplicate submission</button>
          <button type="button" className="btn" onClick={doRestoreWithheld} disabled={!ran}>Submit withheld report</button>
          <button type="button" className="btn" onClick={doFinalize}>Final assembly &amp; sign-off check</button>
          <button type="button" className="btn btn-ghost" onClick={exportCSV}>Export cycle CSV</button>
          <button type="button" className="btn btn-ghost" onClick={exportHistoryCSV}>Export revision-history CSV</button>
        </div>
        <p className="small">Try the old failure mode safely: run a cycle → introduce a conflict on the same department <strong>twice</strong> → resolve once → finalise. The second conflict is rejected, the authoritative value is restored exactly, and finalisation only passes with zero unresolved disputes.</p>

        <p><strong>Completeness: {submittedCount}/50</strong> {finalLabel ? <span className="pill pill-approved">✓ FINAL — awaiting human sign-off</span> : <span className="pill pill-disputed">▲ DRAFT — not final</span>} · Exceptions: {exceptions.length} · Duplicate retries rejected: {duplicateAttempts}</p>
        <div className="progress" role="progressbar" aria-valuenow={submittedCount} aria-valuemin={0} aria-valuemax={50} aria-label="Submission completeness"><div style={{ width: (submittedCount / 50 * 100) + "%" }} /></div>

        <h3>Division rollups — each metric in its own unit (no cross-metric totals)</h3>
        {rollups.map(({ div, summary }) => (
          <details key={div.id} className="evidence-box">
            <summary><span className="div-dot" style={{ background: DIVISION_ACCENTS[div.id].accent }} aria-hidden="true" />{div.coordinator} rollup {div.range}: {summary.valid}/{summary.total} valid{summary.metrics.some((m) => m.disputed !== null) ? " · 1+ disputed (excluded from valid)" : ""}</summary>
            <div className="table-scroll"><table>
              <thead><tr><th>Dept</th><th>Metric</th><th>Authoritative value</th><th>Status</th></tr></thead>
              <tbody>{summary.metrics.map((m) => { const r = records.find((x) => x.id === m.id)!; return (
                <tr key={m.id}><td>{m.id}</td><td>{m.metric} ({m.unit})</td><td>{m.formatted}{m.disputed !== null && <> · <span className="warn">disputed {formatMetricValue(m.disputed, m.unit)} excluded</span></>}</td><td><StatusPill status={r.status} /></td></tr>); })}
              </tbody></table></div>
            <p className="small muted">No division total is shown: these ten metrics use different units (%, hours, counts, currency…), so adding them would be meaningless. Rates are recomputed from numerator/denominator in the source systems.</p>
          </details>
        ))}

        {exceptions.length > 0 && (
          <div className="callout callout-warn"><strong>Exceptions routed by Manager (finalisation blocked):</strong>
            <ul>{exceptions.map((r) => { const d = deptOf(r.id); return <li key={r.id}><Link href={`/explore/${r.id}`}>{r.id} {d.name}</Link> — <StatusPill status={r.status} /> Authoritative {formatMetricValue(r.authoritativeValue, r.unit)}{r.disputedValue !== null ? ` vs disputed ${formatMetricValue(r.disputedValue, r.unit)}` : ""} · {r.note} · accountable reviewer: {d.role}</li>; })}</ul>
            {!gate.ok && <p className="small" style={{ margin: 0 }}><strong>Blockers:</strong> {gate.blockers.join(" · ")}</p>}
          </div>
        )}

        <details className="evidence-box"><summary>All 50 submissions + revision history (append-only)</summary>
          <div className="table-scroll"><table>
            <thead><tr><th>ID</th><th>Department</th><th>Status</th><th className="num">Rev</th><th>Authoritative metric value</th><th>Note / history</th></tr></thead>
            <tbody>{records.map((r) => { const d = deptOf(r.id); return (
              <tr key={r.id}><td>{r.id}</td><td><Link href={`/explore/${r.id}`}>{d.name}</Link></td><td><StatusPill status={r.status} /></td><td className="num">r{r.revision}</td>
              <td>{r.metric}: <strong>{formatMetricValue(r.authoritativeValue, r.unit)}</strong>{r.disputedValue !== null && <><br /><span className="warn">disputed: {formatMetricValue(r.disputedValue, r.unit)} (not counted)</span></>}</td>
              <td className="small">{r.note}<br />{r.history.map((h) => `r${h.revision} ${h.kind}: ${formatMetricValue(h.value, r.unit)}`).join(" → ")}</td></tr>); })}
            </tbody></table></div>
        </details>

        <h3>Event log</h3>
        <ul className="small">{log.map((l, i) => <li key={i}>{l}</li>)}</ul>
      </div>

      <div className="grid2">
        <div className="card"><h3>Report token model (per cycle)</h3>
          <p>50 summaries × 4,000 in / 500 out + 5 division checks × 6,000 / 600 + 1 executive draft × 8,000 / 1,200 = <strong>{fmtNum(tokenModel.input)} input + {fmtNum(tokenModel.output)} output tokens</strong>.</p>
          <p>At your current prices (${lab.rates.inputPricePerM}/M in, ${lab.rates.outputPricePerM}/M out) that is <strong>{fmtUSD(tokenModel.cost)}</strong> for model text alone (≈$0.71 at $2/$8). Retries, OCR, ingestion, storage and reviewer time are shown separately — never folded in silently.</p>
        </div>
        <div className="card"><h3>Idempotency, revisions &amp; the finalisation guard</h3>
          <p>Every accepted submission carries an idempotency key (cycle:department:event:revision); replays are rejected with the record object unchanged. Corrections append a new revision — history is never overwritten, and both CSV exports preserve it. A missing report shows <strong>49/50</strong>, never zero.</p>
          <p>The guard refuses FINAL while any record is missing, pending or disputed, and resolving a dispute restores the authoritative value <em>exactly</em> from ledger evidence — so introducing a conflict twice and resolving once can no longer approve a hidden discrepancy.</p>
          <p><Link href="/brief" className="btn btn-small">Open the owner brief</Link> <Link href="/evidence" className="btn btn-small">Evidence &amp; controls</Link></p>
        </div>
      </div>
    </>
  );
}
