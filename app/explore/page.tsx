"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useLab } from "@/lib/store";
import { DEPARTMENTS, DIVISIONS, RETAILER_IDS } from "@/lib/data";
import { deptEconomics, fmtNum, fmtUSD, fmtPct } from "@/lib/economics";

export default function ExplorePage() {
  const lab = useLab();
  const [q, setQ] = useState("");
  const [div, setDiv] = useState<string>("all");
  const [retailerOnly, setRetailerOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);

  const filtered = useMemo(() => DEPARTMENTS.filter((d) => {
    if (div !== "all" && d.division !== div) return false;
    if (retailerOnly && !RETAILER_IDS.includes(d.id)) return false;
    if (savedOnly && !lab.savedIds.includes(d.id)) return false;
    const s = `${d.id} ${d.name} ${d.workflow} ${d.metric}`.toLowerCase();
    return s.includes(q.toLowerCase());
  }), [q, div, retailerOnly, savedOnly, lab.savedIds]);

  const compareDepts = lab.compareIds.map((id) => DEPARTMENTS.find((d) => d.id === id)!).filter(Boolean);

  return (
    <>
      <p className="eyebrow">Department explorer · Illustrative simulation</p>
      <h1>Explore 50 departments</h1>
      <p className="lead">Five divisions, ten department agents each, five coordinators routing submissions to Robert. Reading a department is free — enabling it is what adds cost. Every page follows the same sequence: Overview, Workflow, Economics, Evidence.</p>

      <div className="form-grid">
        <label className="field"><span className="field-label">Search departments</span>
          <input type="search" placeholder="Try: inventory, D12, refunds…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search departments" />
        </label>
        <label className="field"><span className="field-label">Division</span>
          <select value={div} onChange={(e) => setDiv(e.target.value)} aria-label="Filter by division">
            <option value="all">All five divisions (50)</option>
            {DIVISIONS.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.range})</option>)}
          </select>
        </label>
      </div>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", margin: "10px 0" }}>
        <label className="checkline"><input type="checkbox" checked={retailerOnly} onChange={(e) => setRetailerOnly(e.target.checked)} /> Retailer ten only</label>
        <label className="checkline"><input type="checkbox" checked={savedOnly} onChange={(e) => setSavedOnly(e.target.checked)} /> Saved selections ({lab.savedIds.length})</label>
        <span className="small muted">{filtered.length} shown · {lab.enabledIds.length} enabled in scenario · compare up to 3 ({lab.compareIds.length}/3)</span>
      </div>

      {compareDepts.length > 0 && (
        <section className="card" aria-label="Side by side comparison">
          <h2 style={{ marginTop: 0 }}>Side-by-side comparison ({compareDepts.length}/3)</h2>
          <div className="table-scroll"><table>
            <thead><tr><th>Compare</th>{compareDepts.map((d) => <th key={d.id}><Link href={`/explore/${d.id}`}>{d.id} · {d.name}</Link></th>)}</tr></thead>
            <tbody>
              <tr><td><strong>Workflow</strong></td>{compareDepts.map((d) => <td key={d.id}>{d.workflow}</td>)}</tr>
              <tr><td><strong>Metric (direction)</strong></td>{compareDepts.map((d) => <td key={d.id}>{d.metric} — {d.direction.toLowerCase()}</td>)}</tr>
              <tr><td><strong>Human owner</strong></td>{compareDepts.map((d) => <td key={d.id}>{d.role}</td>)}</tr>
              <tr><td><strong>Baseline hours/mo</strong></td>{compareDepts.map((d) => { const e = deptEconomics(d, lab.getAssumptions(d), lab.rates); return <td key={d.id} className="num">{fmtNum(e.baselineHours, 1)}</td>; })}</tr>
              <tr><td><strong>Assisted hours/mo</strong></td>{compareDepts.map((d) => { const e = deptEconomics(d, lab.getAssumptions(d), lab.rates); return <td key={d.id} className="num">{fmtNum(e.afterHours, 1)}</td>; })}</tr>
              <tr><td><strong>Hours freed</strong></td>{compareDepts.map((d) => { const e = deptEconomics(d, lab.getAssumptions(d), lab.rates); return <td key={d.id} className="num">{fmtNum(e.hoursFreed, 1)} ({fmtPct(e.effortReduction, 1)})</td>; })}</tr>
              <tr><td><strong>Model spend/mo</strong></td>{compareDepts.map((d) => { const e = deptEconomics(d, lab.getAssumptions(d), lab.rates); return <td key={d.id} className="num">{fmtUSD(e.modelCost)} · {fmtNum(e.calls)} calls</td>; })}</tr>
              <tr><td><strong>Tokens/mo</strong></td>{compareDepts.map((d) => { const e = deptEconomics(d, lab.getAssumptions(d), lab.rates); return <td key={d.id} className="num">{fmtNum(e.inputTokens + e.outputTokens)} ({fmtNum(e.inputTokens)} in / {fmtNum(e.outputTokens)} out)</td>; })}</tr>
              <tr><td><strong>Enabled?</strong></td>{compareDepts.map((d) => <td key={d.id}>{lab.enabledIds.includes(d.id) ? "● Yes" : "○ No"}</td>)}</tr>
            </tbody>
          </table></div>
          <button type="button" className="btn btn-small" onClick={() => lab.compareIds.forEach((id) => lab.toggleCompare(id))}>Clear comparison</button>
        </section>
      )}

      {DIVISIONS.filter((d) => div === "all" || div === d.id).map((division) => {
        const list = filtered.filter((d) => d.division === division.id);
        if (!list.length) return null;
        return (
          <section key={division.id} id={division.id}>
            <h2>{division.name} <span className="muted small">{division.range} · coordinator consolidates for Robert</span></h2>
            <div className="grid2">
              {list.map((d) => {
                const e = deptEconomics(d, lab.getAssumptions(d), lab.rates);
                const enabled = lab.enabledIds.includes(d.id);
                return (
                  <article className="card" key={d.id} aria-label={`${d.id} ${d.name}`}>
                    <p className="small muted" style={{ margin: 0 }}><strong>{d.id}</strong> · {division.name} {RETAILER_IDS.includes(d.id) ? "· ● Retailer ten" : ""} {enabled ? "· ● In scenario" : "· ○ Not enabled"}</p>
                    <p className="dept-link" style={{ margin: "4px 0" }}><Link href={`/explore/${d.id}`}>{d.name}</Link></p>
                    <p style={{ margin: "4px 0" }}>{d.workflow}</p>
                    <p className="small muted" style={{ margin: "4px 0" }}>Metric: {d.metric} — {d.direction.toLowerCase()} · Owner: {d.role}</p>
                    <p className="small" style={{ margin: "4px 0" }}>{fmtNum(e.baselineHours, 0)} → {fmtNum(e.afterHours, 0)} h/mo · freed {fmtNum(e.hoursFreed, 0)} h · sample amounts distinct from measured outcomes</p>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
                      <Link href={`/explore/${d.id}`} className="btn btn-small btn-primary">Open workflow</Link>
                      <button type="button" className="btn btn-small" aria-pressed={lab.savedIds.includes(d.id)} onClick={() => lab.toggleSaved(d.id)}>{lab.savedIds.includes(d.id) ? "★ Saved" : "☆ Save"}</button>
                      <button type="button" className="btn btn-small" aria-pressed={lab.compareIds.includes(d.id)} onClick={() => lab.toggleCompare(d.id)} disabled={!lab.compareIds.includes(d.id) && lab.compareIds.length >= 3}>{lab.compareIds.includes(d.id) ? "✓ Comparing" : "+ Compare"}</button>
                      <button type="button" className="btn btn-small" aria-pressed={enabled} onClick={() => lab.toggleEnabled(d.id)}>{enabled ? "In scenario ✓" : "Try this change"}</button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
      {filtered.length === 0 && <div className="card"><p>No departments match. Clear the search or filters.</p></div>}
    </>
  );
}
