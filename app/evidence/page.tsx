"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useLab, enabledDepts } from "@/lib/store";
import { deptEconomics, fmtUSD, fmtNum } from "@/lib/economics";
import { KindChip, StatusPill } from "@/components/ui";

export default function EvidencePage() {
  const lab = useLab();
  const [approvals, setApprovals] = useState<Record<string, string>>({});
  const enabled = enabledDepts(lab.enabledIds);

  const costRows = useMemo(() => enabled.map((d) => { const e = deptEconomics(d, lab.getAssumptions(d), lab.rates); return { d, e }; }), [enabled, lab]);
  const freedTotal = costRows.reduce((a, r) => a + r.e.hoursFreed, 0);
  const modelTotal = costRows.reduce((a, r) => a + r.e.modelCost, 0);

  const decide = (key: string, label: string, verdict: string) => {
    setApprovals((a) => ({ ...a, [key]: verdict }));
    lab.logEvent(`Human decision: ${label}`, verdict, "Decision");
  };

  return (
    <>
      <p className="eyebrow">Evidence and controls · Illustrative simulation</p>
      <h1>Every figure shows its working</h1>
      <p className="lead">Select any figure anywhere in this lab to see its definition, input source, timestamp, owner, computation and confidence. Values are labelled <KindChip kind="Observed" /> <KindChip kind="Derived" /> <KindChip kind="Assumed" /> or <KindChip kind="Projected" />. Generated text cannot overwrite measured totals.</p>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Simulation events (your session)</h2>
        <div className="table-scroll"><table><thead><tr><th>Time</th><th>Event</th><th>Detail</th><th>Type</th></tr></thead>
          <tbody>{lab.events.map((ev) => <tr key={ev.id}><td>{ev.time}</td><td><strong>{ev.label}</strong></td><td>{ev.detail}</td><td><KindChip kind={ev.kind === "Decision" || ev.kind === "Exception" ? "Derived" : ev.kind} /></td></tr>)}</tbody></table></div>
        <p className="small muted">Seeded events are fictional teaching fixtures. Your clicks append local events only — nothing leaves the browser.</p>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Permission decisions (AgentOps HQ — simulated)</h2>
        <div className="table-scroll"><table><thead><tr><th>Check</th><th>Decision</th><th>Effect</th></tr></thead><tbody>
          <tr><td>Read approved sources only</td><td><StatusPill status="approved" /></td><td>Department agents read their own approved records; no peer inbox trawling.</td></tr>
          <tr><td>Write access: ads, payments, prices, HR records</td><td><StatusPill status="missing" /> Denied</td><td>The site has no write access. A human approves any change.</td></tr>
          <tr><td>Budget reservation per model call</td><td><StatusPill status="approved" /></td><td>Never silently exceed a cap; fall back to rules or defer.</td></tr>
          <tr><td>Unrecorded external action</td><td><StatusPill status="missing" /> Blocked</td><td>Do not perform an unrecorded external action (approval &amp; audit service).</td></tr>
          <tr><td>Manager unavailable</td><td><StatusPill status="disputed" /></td><td>Mark oversight unavailable and prevent final approval.</td></tr>
          <tr><td>Stale / unit-mismatched record</td><td><StatusPill status="disputed" /></td><td>Reject mismatched units or stale records at validation.</td></tr>
        </tbody></table></div>
        <p className="small">Governance components: <a href="https://github.com/tabishsyed777/AgentOps-by-tabz-" target="_blank" rel="noopener noreferrer">AgentOps HQ ↗</a> (permissions, budgets, audit) and <a href="https://github.com/tabishsyed777/GENESIS-AI" target="_blank" rel="noopener noreferrer">GENESIS AI ↗</a> (offline configuration testing). Software test results are kept separate from business outcomes.</p>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Cost log — enabled workflows</h2>
        <div className="table-scroll"><table>
          <thead><tr><th>Dept</th><th className="num">Calls/mo</th><th className="num">Input tokens</th><th className="num">Output tokens</th><th className="num">Model $/mo</th><th>Event ID</th></tr></thead>
          <tbody>{costRows.map(({ d, e }) => <tr key={d.id}><td><Link href={`/explore/${d.id}`}>{d.id} {d.name}</Link></td><td className="num">{fmtNum(e.calls)}</td><td className="num">{fmtNum(e.inputTokens)}</td><td className="num">{fmtNum(e.outputTokens)}</td><td className="num">{fmtUSD(e.modelCost)}</td><td className="small">LAB-{d.id}-MO · one ID per saving &amp; change</td></tr>)}</tbody>
        </table></div>
        <p className="small muted">Retries, OCR, ingestion and storage connect separately in a real pilot; here they are excluded unless you add them to non-model costs on the calculator. Robert, Manager and reporting calls are counted once inside workflow totals.</p>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Human approvals queue</h2>
        <p className="small">Approving here records a local simulation decision with a timestamp. It changes no ad account, payment or roster.</p>
        {[
          ["meta", "Meta Ads: hold or revise the +20% proposal (D12)", "Budget owner", lab.robertDecision || "Robert recommends hold/revise pending stock & finance toggles."],
          ["reporting", "Reporting room: accept the versioned owner brief (50/50)", "Owner sign-off", "Final assembly is separate; sign-off is human."],
          ["pilot", "Pilot: one workflow, shadow mode, human comparison first", "Owner + " + (enabled[0]?.role ?? "department owner"), "Recommended pilot & stop conditions are on the owner brief."],
        ].map(([key, title, owner, detail]) => (
          <div key={key} className="org-node">
            <p style={{ margin: 0 }}><strong>{title}</strong></p>
            <p className="small">{detail} · Accountable: {owner}</p>
            {approvals[key] ? <p><StatusPill status={approvals[key] === "Approved" ? "approved" : "disputed"} /> {approvals[key]} · recorded {new Date().toLocaleString("en-GB")}</p> : (
              <span style={{ display: "flex", gap: 8 }}><button type="button" className="btn btn-small btn-primary" onClick={() => decide(key, title, "Approved")}>Approve (record)</button><button type="button" className="btn btn-small" onClick={() => decide(key, title, "Rejected — returned for evidence")}>Reject / return</button></span>
            )}
          </div>
        ))}
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Source records &amp; figure provenance</h2>
        <div className="table-scroll"><table><thead><tr><th>Figure</th><th>Source</th><th>Type</th><th>Computation</th></tr></thead><tbody>
          <tr><td>Contribution after ads −$500</td><td>Fictional month: net sales $10,000 − variable $6,500 − spend $4,000</td><td><KindChip kind="Derived" /></td><td>Rules engine arithmetic</td></tr>
          <tr><td>{fmtNum(freedTotal, 0)} h freed (enabled set, current settings)</td><td>Editable per-department assumptions (brief worked example at defaults: 205 h)</td><td><KindChip kind="Assumed" /> → <KindChip kind="Derived" /></td><td>Formula engine, section 8</td></tr>
          <tr><td>Stock headroom 2 units</td><td>Fictional inventory snapshot D32</td><td><KindChip kind="Observed" /> (simulated)</td><td>12 − 10</td></tr>
          <tr><td>First-year cash impact</td><td>Your selected cash case + rates</td><td><KindChip kind="Projected" /></td><td>Σ monthly net − one-time</td></tr>
          <tr><td>Token prices ${lab.rates.inputPricePerM} / ${lab.rates.outputPricePerM} per M</td><td>Illustrative placeholders (defaults $2 / $8); enabled-set model cost now {fmtUSD(modelTotal)}/mo</td><td><KindChip kind="Assumed" /></td><td>Editable; not a provider quote</td></tr>
        </tbody></table></div>
      </div>
    </>
  );
}
