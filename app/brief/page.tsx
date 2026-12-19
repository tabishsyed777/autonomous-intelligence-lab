"use client";
import React, { useMemo } from "react";
import Link from "next/link";
import { useLab, enabledDepts } from "@/lib/store";
import { scenarioTotals, deptEconomics, cashScenario, fmtUSD, fmtNum, fmtPct, fmtTokensM } from "@/lib/economics";
import { DEPARTMENTS, DIVISIONS } from "@/lib/data";
import { Robot } from "@/components/ui";
import { toCSV, csvEscape } from "@/lib/reporting";

export default function BriefPage() {
  const lab = useLab();
  const enabled = enabledDepts(lab.enabledIds);
  const totals = useMemo(() => scenarioTotals(enabled, (d) => lab.getAssumptions(d), lab.rates), [enabled, lab]);
  const removed = lab.cashCategory === "contractor" ? lab.contractorHours * lab.rates.hourlyCost : lab.cashCategory === "vacancy" ? lab.vacancyPayroll : 0;
  const cash = cashScenario(removed, lab.rates, totals.modelCost);
  const dateStr = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  const exportCSV = () => {
    const meta: [string, string | number][] = [
      ["title", `Autonomous Intelligence - Owner Brief v${lab.briefVersion} - ILLUSTRATIVE SIMULATION`],
      ["preset", lab.profile.name],
      ["date", dateStr],
      ["annual_revenue_usd", lab.profile.annualRevenue],
      ["employees", lab.profile.employees],
      ["baseline_hours_per_month", totals.baselineHours.toFixed(2)],
      ["assisted_hours_per_month", totals.afterHours.toFixed(2)],
      ["hours_freed_per_month", totals.hoursFreed.toFixed(2)],
      ["model_cost_usd_per_month", totals.modelCost.toFixed(2)],
      ["non_model_cost_usd_per_month", lab.rates.monthlyNonModel.toFixed(2)],
      ["monthly_operating_cost_usd", totals.monthlyOperating.toFixed(2)],
      ["one_time_cost_usd", lab.rates.oneTimeCost.toFixed(2)],
      ["cash_case", `${lab.cashCategory} (removed ${removed.toFixed(2)}/mo${lab.cashConfirmed ? ", owner-confirmed" : ", NOT owner-confirmed"})`],
      ["monthly_net_cash_impact_usd", cash.monthlyNet.toFixed(2)],
      ["first_year_cash_impact_usd", cash.firstYear.toFixed(2)],
      ["payback_month", cash.paybackMonth ?? "not within 24 months"],
      ["input_price_usd_per_1m_tokens", lab.rates.inputPricePerM],
      ["output_price_usd_per_1m_tokens", lab.rates.outputPricePerM],
      ["hourly_cost_usd", lab.rates.hourlyCost],
    ];
    const deptRows = enabled.map((d) => {
      const e = deptEconomics(d, lab.getAssumptions(d), lab.rates);
      return [d.id, d.name, d.division, e.baselineHours.toFixed(2), e.afterHours.toFixed(2), e.hoursFreed.toFixed(2), e.calls, e.inputTokens, e.outputTokens, e.modelCost.toFixed(2)];
    });
    const csv = [
      ...meta.map(([k, v]) => `${csvEscape(k)},${csvEscape(v)}`),
      "",
      toCSV(["department_id", "department", "division", "baseline_hours", "after_hours", "hours_freed", "calls", "input_tokens", "output_tokens", "model_cost_usd"], deptRows),
      "",
      `${csvEscape("owner_decision")},${csvEscape(lab.ownerDecision || "not recorded")}`,
      `${csvEscape("robert_recommendation")},${csvEscape(lab.robertDecision || "Use Meta Ads studio toggles to generate")}`,
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `owner-brief-v${lab.briefVersion}.csv`; a.click(); URL.revokeObjectURL(url);
    lab.bumpBrief(); lab.logEvent(`Owner brief exported (v${lab.briefVersion})`, "CSV generated from the current calculation snapshot. Earlier briefs are now previous versions.", "Decision");
  };

  return (
    <>
      <div className="print-head">
        <strong>Autonomous Intelligence — The $1M Business Lab · Illustrative simulation</strong><br />
        {lab.profile.name} · {dateStr} · Brief version {lab.briefVersion} · Simulation — fictional figures only
      </div>
      <p className="eyebrow">Owner brief · Illustrative simulation · {lab.profile.name} · v{lab.briefVersion}</p>
      <h1>Owner brief — the decision on page one</h1>
      <p className="small no-print">Print to PDF from your browser, or export CSV from this same snapshot. Every printed page carries the preset, date, coverage, version and “Simulation” label. Changing any input bumps the version and marks earlier briefs as previous versions.</p>
      <div className="no-print" style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "12px 0" }}>
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>⎙ Print / save as PDF</button>
        <button type="button" className="btn" onClick={exportCSV}>Export CSV (same snapshot)</button>
        <Link href="/calculator" className="btn btn-ghost">Adjust assumptions</Link>
      </div>

      <section className="card" aria-label="Decision summary">
        <h2 style={{ marginTop: 0 }}>1 · The decision</h2>
        <p><strong>Question:</strong> “Would you increase ad spend if the campaign was selling a product you were about to run out of?”</p>
        <p><strong>Your answer:</strong> {lab.ownerDecision || "Not recorded — answer on the home page or in the Meta Ads studio."}</p>
        <p><strong>Robert&apos;s recommendation:</strong> {lab.robertDecision || "Hold or revise the +20% proposal until stock (D32) is reserved and Finance (D01) reconciliation is visible — contribution after ads is −$500 and headroom is 2 units against 20 implied extra orders."}</p>
        <p><strong>Affected workflow(s):</strong> {enabled.length ? enabled.map((d) => `${d.id} ${d.name}`).join("; ") : "None enabled — enable workflows via Explore / profile."}</p>
        <div className="grid3">
          <div><p className="small muted">Baseline (selected work)</p><p className="big-num">{fmtNum(totals.baselineHours, 0)} h/mo</p></div>
          <div><p className="small muted">Assisted result</p><p className="big-num">{fmtNum(totals.afterHours, 0)} h/mo</p><p className="small">Freed {fmtNum(totals.hoursFreed, 0)} h ({fmtPct(totals.effortReduction)}) = {fmtNum(totals.hoursFreed / lab.rates.paidHoursPerFTE, 2)} FTE capacity</p></div>
          <div><p className="small muted">Net annual (first-year) cash impact</p><p className="big-num" style={{ color: cash.firstYear < 0 ? "var(--bad)" : "var(--good)" }}>{fmtUSD(cash.firstYear)}</p><p className="small">Case: {lab.cashCategory}{lab.cashConfirmed ? " (owner-confirmed)" : " (not owner-confirmed — what-if only)"} · monthly net {fmtUSD(cash.monthlyNet)}</p></div>
        </div>
        <h3>Unresolved risks</h3>
        <ul>
          <li>Sample amounts are fictional. A pilot needs read-only connector snapshots and shadow-mode human comparison before any benefit is <em>measured</em>.</li>
          <li>Quality threshold: if assisted quality falls below the agreed bar, the benefit claim is suppressed and remediation is required.</li>
          <li>Downside case allows negative returns: at 50% adoption or with token prices +25%, see the calculator sensitivity table.</li>
          <li>Stock, freshness and cost-input staleness can block a recommendation — by design.</li>
        </ul>
        <p><strong>Named review role:</strong> Owner (final sign-off) · Budget owner for ad changes · {enabled[0]?.role ?? "Department owner"} for the first enabled workflow. <strong>Recommended pilot:</strong> one workflow in shadow mode for one cycle, human comparison, pre-agreed stop conditions below. <strong>Stop if:</strong> quality below threshold, cost per assisted task above the cap, freshness repeatedly breached, or reviewers reject &gt; agreed share of drafts.</p>
      </section>

      <section className="card" aria-label="Appendix">
        <h2 style={{ marginTop: 0 }}>Appendix — organisation, cash flow, tokens, sources &amp; formulas</h2>
        <h3>Organisation (proposed configuration)</h3>
        <p className="small">Owner &amp; approvers → <Robot variant="robert" size={18} /> Robert → five coordinators → D01–D50 (coordinators are routing roles outside the count of 50) · Reporting agent compiles from validated totals · <Robot variant="manager" size={18} /> Manager monitors independently (dashed). D50 submits the action register as its own input; final assembly is separate. Shared services: connectors &amp; metric ledger, AgentOps HQ, GENESIS AI.</p>
        <h3>Department economics (enabled set)</h3>
        <div className="table-scroll"><table>
          <thead><tr><th>Dept</th><th className="num">Baseline h</th><th className="num">After h</th><th className="num">Freed h</th><th className="num">Calls</th><th className="num">Tokens</th><th className="num">Model $</th></tr></thead>
          <tbody>{enabled.map((d) => { const e = deptEconomics(d, lab.getAssumptions(d), lab.rates); return <tr key={d.id}><td><Link href={`/explore/${d.id}`}>{d.id} {d.name}</Link></td><td className="num">{fmtNum(e.baselineHours, 1)}</td><td className="num">{fmtNum(e.afterHours, 1)}</td><td className="num">{fmtNum(e.hoursFreed, 1)}</td><td className="num">{fmtNum(e.calls)}</td><td className="num">{fmtTokensM(e.inputTokens + e.outputTokens)}</td><td className="num">{fmtUSD(e.modelCost)}</td></tr>; })}
          <tr className="total"><td>Total</td><td className="num">{fmtNum(totals.baselineHours, 1)}</td><td className="num">{fmtNum(totals.afterHours, 1)}</td><td className="num">{fmtNum(totals.hoursFreed, 1)}</td><td className="num">{fmtNum(totals.calls)}</td><td className="num">{fmtTokensM(totals.inputTokens + totals.outputTokens)}</td><td className="num">{fmtUSD(totals.modelCost)}</td></tr></tbody>
        </table></div>
        <h3>Cash flow (selected case, steady months)</h3>
        <table><tbody>
          <tr><th>Expense removed / mo</th><td className="num">{fmtUSD(removed)}</td></tr>
          <tr><th>Model charges / mo</th><td className="num">{fmtUSD(totals.modelCost)}</td></tr>
          <tr><th>Non-model operating / mo</th><td className="num">{fmtUSD(lab.rates.monthlyNonModel)}</td></tr>
          <tr><th>Monthly net cash impact</th><td className="num">{fmtUSD(cash.monthlyNet)}</td></tr>
          <tr><th>One-time implementation</th><td className="num">−{fmtUSD(lab.rates.oneTimeCost)}</td></tr>
          <tr><th>First-year cash impact (12 steady months)</th><td className="num"><strong>{fmtUSD(cash.firstYear)}</strong></td></tr>
          <tr><th>Payback</th><td>{cash.paybackMonth ? `Month ${cash.paybackMonth}` : "Not within 24 months"} · Data coverage: {enabled.length} workflows, fictional fixtures · Version v{lab.briefVersion} · {dateStr}</td></tr>
        </tbody></table>
        <h3>Formulas &amp; sources</h3>
        <p className="small">Baseline = volume × manual minutes ÷ 60. Assisted volume = volume × eligible × adoption. After = [(unassisted × manual) + (assisted × (review + rework × fix))] ÷ 60 + supervision. Hours freed = baseline − after. Token cost = tokens × price per million ÷ 1,000,000. Monthly net = removed expenses + verified incremental contribution − operating cost. First-year = Σ monthly net − one-time. Full definitions: <Link href="/about">About &amp; methodology</Link>. Architecture by Tabish Syed — <a href="https://tabishsyed777.github.io/tabz-/" target="_blank" rel="noopener noreferrer">portfolio ↗</a>.</p>
        <p className="small muted">Missing data: {enabled.length ? "see Evidence tab on each department page" : "no workflows enabled"} · Simulation · Print header repeats preset, date, version and label on every page.</p>
      </section>
      <p className="small no-print"><Link href="/demo?step=5">Guided demo, final scene</Link> · <Link href="/explore">Explore another workflow</Link></p>
    </>
  );
}
