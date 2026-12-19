"use client";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useLab } from "@/lib/store";
import { DEPARTMENTS, DIVISIONS, DIVISION_ACCENTS } from "@/lib/data";
import RobotArt from "@/components/RobotArt";
import { useProfileSheet, useOpenProfileOnQuery } from "@/components/ProfileSheet";
import { StatusPill } from "@/components/ui";

const PRINCIPLES = [
  "One request starts the workflow.",
  "Each agent names its evidence.",
  "Shared costs count once.",
  "The owner decides.",
];

export default function MapPage() {
  const lab = useLab();
  const { openProfile } = useProfileSheet();
  useOpenProfileOnQuery();
  const [view, setView] = useState<"network" | "table">("network");
  const [openDiv, setOpenDiv] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [enabledOnly, setEnabledOnly] = useState(false);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const m = window.location.search.match(/[?&]division=([a-z]+)/);
    if (m) setOpenDiv(m[1]);
  }, []);

  const filtered = useMemo(() => DEPARTMENTS.filter((d) => {
    if (enabledOnly && !lab.enabledIds.includes(d.id)) return false;
    const s = `${d.id} ${d.name} ${d.workflow} ${d.metric} ${DIVISIONS.find((x) => x.id === d.division)?.name ?? ""}`.toLowerCase();
    return s.includes(q.trim().toLowerCase());
  }), [q, enabledOnly, lab.enabledIds]);

  const divDepts = (divId: string) => filtered.filter((d) => d.division === divId);

  return (
    <>
      <p className="eyebrow">Agent network · Illustrative simulation</p>
      <h1>One request. Fifty specialists. One owner.</h1>
      <ol style={{ listStyle: "none", padding: 0, margin: "10px 0" }}>
        {PRINCIPLES.map((p, i) => <li key={p} style={{ margin: "4px 0" }}><span className="principle-num">{String(i + 1).padStart(2, "0")}</span> <strong>{p}</strong></li>)}
      </ol>
      <p className="lead">Robert sits at the centre. Five coordinators route ten specialists each. Solid paths report upward; Manager&apos;s dashed path observes independently. Select anyone — search results, portraits, rows and the tour all open the same profile sheet. No dragging required.</p>

      <details className="evidence-box"><summary>Compact hierarchy summary (first, before the network)</summary>
        <p className="small"><strong>Tabish Syed</strong> (architect) → Owner &amp; approvers → <strong>Robert</strong> → Finance · Marketing · Sales · Operations · People coordinators → D01–D50 specialists · <strong>Reporting</strong> beside the owner brief · <strong>Manager</strong> dashed oversight. Shared services: AgentOps HQ (permissions/budgets/audit), GENESIS AI (offline testing), approved connectors &amp; metric ledger.</p>
      </details>

      <div className="tabs" role="tablist" aria-label="View mode">
        <button type="button" className="tab-btn" role="tab" aria-selected={view === "network"} onClick={() => setView("network")}>Network</button>
        <button type="button" className="tab-btn" role="tab" aria-selected={view === "table"} onClick={() => setView("table")}>Accessible table</button>
      </div>

      {view === "network" ? (
        <>
          <div className="form-grid">
            <label className="field"><span className="field-label">Search the network</span>
              <input type="search" placeholder="ID, name, task, division or metric…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search network" /></label>
            <label className="checkline" style={{ alignSelf: "end" }}><input type="checkbox" checked={enabledOnly} onChange={(e) => setEnabledOnly(e.target.checked)} /> <span>Enabled in scenario only ({lab.enabledIds.length})</span></label>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", margin: "8px 0", flexWrap: "wrap" }}>
            <span className="small muted">Zoom {Math.round(zoom * 100)}%</span>
            <button type="button" className="btn btn-small" onClick={() => setZoom((z) => Math.min(1.3, Math.round((z + 0.15) * 100) / 100))} aria-label="Zoom in">＋</button>
            <button type="button" className="btn btn-small" onClick={() => setZoom((z) => Math.max(0.7, Math.round((z - 0.15) * 100) / 100))} aria-label="Zoom out">－</button>
            <button type="button" className="btn btn-small" onClick={() => setZoom(1)}>Reset zoom</button>
            <span className="legend"><span><span className="legend-line" /> Reporting</span><span><span className="legend-line dash" /> Manager oversight (dashed)</span></span>
          </div>

          <div className="network-wrap" style={{ transform: `scale(${zoom})`, transformOrigin: "top left" }}>
            <div className="card" style={{ textAlign: "center" }}>
              <button type="button" className="portrait-btn" style={{ background: "none", border: 0, cursor: "pointer" }} onClick={(ev) => openProfile("robert:business", ev.currentTarget)} aria-label="Open Robert profile">
                <RobotArt kind="robert" engravedId="ROBERT" size={130} title="Robert portrait" />
              </button>
              <p style={{ margin: 0 }}><strong>Robert</strong> — primary coordinator · <span className="muted">delegates, tracks dependencies, assembles exceptions</span></p>
              <svg viewBox="0 0 900 70" className="network-svg" style={{ position: "relative", height: 56 }} aria-hidden="true">
                {[90, 270, 450, 630, 810].map((x, i) => (
                  <path key={i} d={`M450 6 Q ${225 + i * 160} 44 ${x} 64`} fill="none" stroke={DIVISIONS[i].id === "people" ? "#5B4BBE" : DIVISION_ACCENTS[DIVISIONS[i].id].accent} strokeWidth="1.8" />
                ))}
                <path d="M450 6 Q 120 60 40 64" fill="none" stroke="#5B4BBE" strokeWidth="1.5" strokeDasharray="6 6" />
              </svg>
              <p className="small muted">Five solid branches report to Robert · dashed path: Manager oversight</p>
            </div>

            <div className="branch-grid">
              {DIVISIONS.map((div) => {
                const acc = DIVISION_ACCENTS[div.id];
                const list = divDepts(div.id);
                const open = openDiv === div.id || q.trim() !== "";
                return (
                  <div className="card" key={div.id} id={`div-${div.id}`} style={{ borderTop: `4px solid ${acc.accent}` }}>
                    <button type="button" className="branch-card" style={{ background: "none", border: 0, color: "inherit", padding: 0 }} aria-expanded={open}
                      onClick={() => setOpenDiv(open && !q ? null : div.id)}>
                      <RobotArt kind="coordinator" division={div.id} engravedId={div.range} size={64} title={`${div.coordinator} portrait`} />
                      <div><strong><span className="div-dot" style={{ background: acc.accent }} />{div.coordinator}</strong><br /><span className="small muted">{div.name} · {div.range} · {acc.instrumentLabel}</span></div>
                    </button>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                      <button type="button" className="btn btn-small" onClick={(ev) => openProfile(`coordinator:${div.id}`, ev.currentTarget)}>Coordinator profile</button>
                      <Link href={`/explore#${div.id}`} className="btn btn-small btn-ghost">Directory</Link>
                    </div>
                    {open && (
                      <div className="specialist-grid" aria-label={`${div.name} specialists`}>
                        {list.map((d) => (
                          <button key={d.id} type="button" className="specialist-btn" onClick={(ev) => openProfile(`dept:${d.id}`, ev.currentTarget)} aria-label={`Open ${d.id} ${d.name} profile`}>
                            <span className="step-num" style={{ color: acc.accent }}>{d.id}</span>
                            <strong>{d.name}</strong>
                            <span className="small muted">{d.workflow}</span>
                            <span className="small">{lab.enabledIds.includes(d.id) ? "● Enabled" : "○ Preview"}</span>
                          </button>
                        ))}
                        {list.length === 0 && <p className="small muted">No specialists match the current search/filter.</p>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="grid2">
              <div className="card">
                <RobotArt kind="manager" engravedId="MANAGER" size={72} title="Manager portrait" />
                <h3>Manager — dashed oversight path</h3>
                <p className="small">Monitors all five divisions independently: freshness, completion, unusual changes. Blocks final approval while critical flags remain.</p>
                <button type="button" className="btn btn-small" onClick={(ev) => openProfile("manager:business", ev.currentTarget)}>Manager profile</button>
              </div>
              <div className="card">
                <RobotArt kind="reporting" engravedId="REPORTING" size={72} title="Reporting portrait" />
                <h3>Reporting — beside the owner brief</h3>
                <p className="small">Compiles narrative from validated totals. D50 supplies the action register as its own input; final assembly is a separate step.</p>
                <button type="button" className="btn btn-small" onClick={(ev) => openProfile("reporting:business", ev.currentTarget)}>Reporting profile</button>{" "}
                <Link href="/brief" className="btn btn-small btn-primary">Owner brief</Link>
              </div>
            </div>

            <div className="card">
              <h3>Shared services layer</h3>
              <p className="small"><strong>AgentOps HQ</strong> — permissions, budgets, audit evidence · <strong>GENESIS AI</strong> — offline configuration testing · <strong>Approved connectors &amp; metric ledger</strong> — source, scope, time zone, units, record IDs, freshness; Finance owns recognised revenue, Marketing owns platform attribution.</p>
              <p className="small"><a href="https://github.com/tabishsyed777/AgentOps-by-tabz-" target="_blank" rel="noopener noreferrer">AgentOps HQ ↗</a> · <a href="https://github.com/tabishsyed777/GENESIS-AI" target="_blank" rel="noopener noreferrer">GENESIS AI ↗</a></p>
            </div>

            <div className="card">
              <h3>Portfolio reference team (separate view)</h3>
                <p className="small">Tabish Syed (architect) → Robert (primary) → X, Instagram, LinkedIn, GitHub, Portfolio agents report to Robert; Manager monitors the others. Reference only — not a live feed. <a href="https://tabishsyed777.github.io/tabz-/" target="_blank" rel="noopener noreferrer">Portfolio ↗</a></p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button type="button" className="btn btn-small" onClick={(ev) => openProfile("tabish", ev.currentTarget)}>Tabish Syed</button>
                <button type="button" className="btn btn-small" onClick={(ev) => openProfile("robert:reference", ev.currentTarget)}>Robert (reference)</button>
                <button type="button" className="btn btn-small" onClick={(ev) => openProfile("manager:reference", ev.currentTarget)}>Manager (reference)</button>
                {["x", "instagram", "linkedin", "github", "portfolio"].map((c) => (
                  <button key={c} type="button" className="btn btn-small" onClick={(ev) => openProfile(`channel:${c}`, ev.currentTarget)}>{c[0].toUpperCase() + c.slice(1)} Agent</button>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="card table-scroll">
          <table>
            <thead><tr><th>Node</th><th>Reports to / relationship</th><th>Responsibility</th><th>In scenario?</th><th>Profile</th></tr></thead>
            <tbody>
              <tr><td>Tabish Syed</td><td>— (architect)</td><td>Reference hierarchy owner</td><td>—</td><td><button type="button" className="btn btn-small btn-ghost" onClick={(ev) => openProfile("tabish", ev.currentTarget)}>Open</button></td></tr>
              <tr><td>Robert</td><td>Owner / Tabish Syed</td><td>Primary coordinator</td><td><StatusPill status="approved" /></td><td><button type="button" className="btn btn-small btn-ghost" onClick={(ev) => openProfile("robert:business", ev.currentTarget)}>Open</button></td></tr>
              {DIVISIONS.map((div) => (
                <React.Fragment key={div.id}>
                  <tr><td colSpan={5}><strong>{div.name} — {div.coordinator} (routing role, outside the 50)</strong></td></tr>
                  {DEPARTMENTS.filter((d) => d.division === div.id).map((d) => (
                    <tr key={d.id}><td><Link href={`/explore/${d.id}`}>{d.id} · {d.name}</Link></td><td>{div.coordinator}</td><td>{d.workflow}</td><td>{lab.enabledIds.includes(d.id) ? <StatusPill status="approved" /> : <StatusPill status="pending" />}</td><td><button type="button" className="btn btn-small btn-ghost" onClick={(ev) => openProfile(`dept:${d.id}`, ev.currentTarget)}>Open</button></td></tr>
                  ))}
                </React.Fragment>
              ))}
              <tr><td>Reporting agent</td><td>Robert</td><td>Compiles brief from validated totals</td><td><StatusPill status="approved" /></td><td><button type="button" className="btn btn-small btn-ghost" onClick={(ev) => openProfile("reporting:business", ev.currentTarget)}>Open</button></td></tr>
              <tr><td>Manager agent</td><td>Monitors all (dashed)</td><td>Freshness, exceptions, quality</td><td><StatusPill status="approved" /></td><td><button type="button" className="btn btn-small btn-ghost" onClick={(ev) => openProfile("manager:business", ev.currentTarget)}>Open</button></td></tr>
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
