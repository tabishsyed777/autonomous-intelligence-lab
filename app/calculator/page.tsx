"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useLab, enabledDepts } from "@/lib/store";
import { scenarioTotals, deptEconomics, cashScenario, fmtUSD, fmtNum, fmtPct, fmtTokensM } from "@/lib/economics";
import { RETAILER_STATS } from "@/lib/data";
import { NumInput, KindChip } from "@/components/ui";

type CaseName = "reassign" | "contractor" | "vacancy";

export default function CalculatorPage() {
  const lab = useLab();
  const [period, setPeriod] = useState<"monthly" | "annual">("monthly");
  const [caseSel, setCaseSel] = useState<CaseName>(lab.cashCategory);
  const enabled = enabledDepts(lab.enabledIds);

  const base = useMemo(() => scenarioTotals(enabled, (d) => lab.getAssumptions(d), lab.rates), [enabled, lab]);
  const low = useMemo(() => scenarioTotals(enabled, (d) => lab.getAssumptions(d), lab.rates, 0.5), [enabled, lab]);
  const high = useMemo(() => scenarioTotals(enabled, (d) => lab.getAssumptions(d), lab.rates, 1), [enabled, lab, lab.rates]);

  const monthlyRemoved = caseSel === "contractor" ? lab.contractorHours * lab.rates.hourlyCost : caseSel === "vacancy" ? lab.vacancyPayroll : 0;
  const cash = cashScenario(monthlyRemoved, lab.rates, base.modelCost);
  const caseReassign = cashScenario(0, lab.rates, base.modelCost);
  const caseContractor = cashScenario(lab.contractorHours * lab.rates.hourlyCost, lab.rates, base.modelCost);
  const caseVacancy = cashScenario(lab.vacancyPayroll, lab.rates, base.modelCost);
  const teamHours = lab.profile.employees * lab.rates.paidHoursPerFTE;
  const scale = period === "annual" ? 12 : 1;

  const choose = (c: CaseName) => { setCaseSel(c); lab.setCashCategory(c); lab.logEvent("Cash case selected", `${c} case — ${c === "reassign" ? "time reassigned, no expense removed" : c === "contractor" ? "external hours ended" : "illustrative unfilled vacancy"}.`, "Decision"); };

  const sensitivity = useMemo(() => {
    const rows: [string, number][] = [];
    const withRates = (r: Partial<typeof lab.rates>) => scenarioTotals(enabled, (d) => lab.getAssumptions(d), { ...lab.rates, ...r });
    rows.push(["Adoption (current → 50%) — Δ hours freed", low.hoursFreed - base.hoursFreed]);
    rows.push(["Token prices +25% — Δ $/month operating cost", -(withRates({ inputPricePerM: lab.rates.inputPricePerM * 1.25, outputPricePerM: lab.rates.outputPricePerM * 1.25 }).monthlyOperating - base.monthlyOperating)]);
    rows.push(["Non-model costs +$100/mo — Δ $/month", -100]);
    rows.push(["Hourly cost +$5 (capacity value only) — Δ $/month at rate", 5 * base.hoursFreed]);
    return rows.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  }, [enabled, lab, base, low]);

  return (
    <>
      <p className="eyebrow">Results calculator · Illustrative simulation</p>
      <h1>Same rules for every scenario — including the downside</h1>
      <p className="lead">Baseline, assisted and higher-adoption cases under one accounting rule set. Cash, capacity and potential revenue stay on separate lines. Saved hours are never converted into profit automatically, and there is no automatic staff reduction.</p>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Rates — fictional placeholders, editable, resettable</h2>
        <p className="small muted">Source: illustrative assumptions in the brief. Prices are <strong>not</strong> a provider quote. Billing is monthly; edit prices any time without code changes.</p>
        <div className="form-grid">
          <label className="field"><span className="field-label">Loaded hourly cost ($)</span><NumInput value={lab.rates.hourlyCost} onChange={(v) => lab.setRates({ hourlyCost: v })} ariaLabel="Hourly cost" /></label>
          <label className="field"><span className="field-label">Paid hours / FTE / month</span><NumInput value={lab.rates.paidHoursPerFTE} onChange={(v) => lab.setRates({ paidHoursPerFTE: v })} ariaLabel="Paid hours per FTE" /></label>
          <label className="field"><span className="field-label">Input price ($ / 1M)</span><NumInput value={lab.rates.inputPricePerM} step={0.25} onChange={(v) => lab.setRates({ inputPricePerM: v })} ariaLabel="Input price" /></label>
          <label className="field"><span className="field-label">Output price ($ / 1M)</span><NumInput value={lab.rates.outputPricePerM} step={0.25} onChange={(v) => lab.setRates({ outputPricePerM: v })} ariaLabel="Output price" /></label>
          <label className="field"><span className="field-label">Non-model monthly ($300 base)</span><NumInput value={lab.rates.monthlyNonModel} step={50} onChange={(v) => lab.setRates({ monthlyNonModel: v })} ariaLabel="Non-model monthly" /></label>
          <label className="field"><span className="field-label">One-time implementation ($3,000 base)</span><NumInput value={lab.rates.oneTimeCost} step={100} onChange={(v) => lab.setRates({ oneTimeCost: v })} ariaLabel="One-time cost" /></label>
        </div>
        <div className="tabs" role="tablist" aria-label="Display period">
          <button type="button" className="tab-btn" role="tab" aria-selected={period === "monthly"} onClick={() => setPeriod("monthly")}>Monthly display</button>
          <button type="button" className="tab-btn" role="tab" aria-selected={period === "annual"} onClick={() => setPeriod("annual")}>Annual display (×12)</button>
        </div>
        <p className="small">Enabled workflows: <strong>{enabled.length}</strong> ({enabled.map((d) => d.id).join(", ") || "none — enable some on the Explore page"}). Enterprise reporting-room costs are <strong>never</strong> included here.</p>
      </div>

      <div className="table-scroll"><table>
        <thead><tr><th>Scenario (same rules)</th><th className="num">Baseline hours</th><th className="num">After hours</th><th className="num">Hours freed</th><th className="num">Effort reduction</th><th className="num">Model cost/mo</th><th className="num">Operating/mo</th></tr></thead>
        <tbody>
          <tr><td>Baseline (no assistance)</td><td className="num">{fmtNum(base.baselineHours * scale, period === "monthly" ? 0 : 0)}</td><td className="num">{fmtNum(base.baselineHours * scale, 0)}</td><td className="num">0.00</td><td className="num">0.00%</td><td className="num">$0.00</td><td className="num">$0.00</td></tr>
          <tr><td><strong>Assisted (your adoption settings)</strong></td><td className="num">{fmtNum(base.baselineHours * scale, 0)}</td><td className="num">{fmtNum(base.afterHours * scale, 0)}</td><td className="num"><strong>{fmtNum(base.hoursFreed * scale, 0)}</strong></td><td className="num">{fmtPct(base.effortReduction)}</td><td className="num">{fmtUSD(base.modelCost * scale)}</td><td className="num">{fmtUSD(base.monthlyOperating * scale)}</td></tr>
          <tr><td>Higher adoption (100% everywhere)</td><td className="num">{fmtNum(high.baselineHours * scale, 0)}</td><td className="num">{fmtNum(high.afterHours * scale, 0)}</td><td className="num">{fmtNum(high.hoursFreed * scale, 0)}</td><td className="num">{fmtPct(high.effortReduction)}</td><td className="num">{fmtUSD(high.modelCost * scale)}</td><td className="num">{fmtUSD(high.monthlyOperating * scale)}</td></tr>
          <tr><td>Low / downside (50% adoption)</td><td className="num">{fmtNum(low.baselineHours * scale, 0)}</td><td className="num">{fmtNum(low.afterHours * scale, 0)}</td><td className="num">{fmtNum(low.hoursFreed * scale, 0)}</td><td className="num">{fmtPct(low.effortReduction)}</td><td className="num">{fmtUSD(low.modelCost * scale)}</td><td className="num">{fmtUSD(low.monthlyOperating * scale)}</td></tr>
        </tbody>
      </table></div>
      <p className="small"><KindChip kind="Derived" /> computed from per-department assumptions. Retain full precision internally; currency shows cents, percentages two decimals, missing denominators “Not available”. Negative net impact is preserved, never hidden.</p>

      <div className="grid3">
        <div className="card"><p className="small muted">Equivalent capacity</p><p className="big-num">{fmtNum(base.hoursFreed / lab.rates.paidHoursPerFTE, 2)} FTE</p><p className="small">{fmtNum(base.hoursFreed, 0)}h ÷ {lab.rates.paidHoursPerFTE} paid hours at your current settings — {teamHours > 0 ? fmtPct(base.hoursFreed / teamHours) : "Not available"} of {fmtNum(teamHours, 0)} paid team hours ({lab.profile.employees} employees), and {fmtPct(base.effortReduction)} of the {fmtNum(base.baselineHours, 0)} selected-workflow hours. (Brief worked example at defaults: 205h ÷ 160 = 1.28 FTE.) It does not imply that many people leave payroll.</p></div>
        <div className="card"><p className="small muted">Throughput at equal labour (separate measure)</p><p className="big-num">+{base.afterHours > 0 ? fmtNum((base.baselineHours / base.afterHours - 1) * 100, 2) : "Not available"}%</p><p className="small">A {fmtPct(base.effortReduction)} reduction in hours is not {fmtPct(base.effortReduction)} more output. Throughput only counts when demand and other constraints permit it, and the benefit claim is suppressed if quality falls below threshold.</p></div>
        <div className="card"><p className="small muted">Tokens / month (enabled set)</p><p className="big-num">{fmtTokensM(base.inputTokens)} in</p><p className="small">{fmtTokensM(base.outputTokens)} out · {fmtNum(base.calls)} calls · model {fmtUSD(base.modelCost)} + non-model {fmtUSD(lab.rates.monthlyNonModel)} = {fmtUSD(base.monthlyOperating)}/mo operating.</p></div>
      </div>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Three cash cases — alternatives, never added together</h2>
        <p className="small">Cash reductions need a real cost category, a start month and owner confirmation. Salary, overtime, contractor and avoided future hiring are tracked separately. Reallocate time <em>before</em> considering any staff change. The site never recommends specific employees for removal.</p>
        <div className="tabs" role="tablist" aria-label="Cash case">
          <button type="button" className="tab-btn" role="tab" aria-selected={caseSel === "reassign"} onClick={() => choose("reassign")}>Reassign all saved hours</button>
          <button type="button" className="tab-btn" role="tab" aria-selected={caseSel === "contractor"} onClick={() => choose("contractor")}>End external hours</button>
          <button type="button" className="tab-btn" role="tab" aria-selected={caseSel === "vacancy"} onClick={() => choose("vacancy")}>Unfilled vacancy (illustrative)</button>
        </div>

        {caseSel === "contractor" && (
          <div className="form-grid">
            <label className="field"><span className="field-label">External hours ended / month</span><NumInput value={lab.contractorHours} onChange={(v) => lab.setContractorHours(v)} ariaLabel="Contractor hours" /><span className="field-hint">Worked example: 40h at $30 = $1,200. Assumes 40 of the 205 freed hours replace purchased work.</span></label>
          </div>
        )}
        {caseSel === "vacancy" && (
          <div className="form-grid">
            <label className="field"><span className="field-label">Loaded payroll of unfilled role ($/mo)</span><NumInput value={lab.vacancyPayroll} step={100} onChange={(v) => lab.setVacancyPayroll(v)} ariaLabel="Vacancy payroll" /><span className="field-hint">Requires a verified role-sized workload, transferable skills, coverage and an actual departure. If the role was only planned, show avoided future hiring instead.</span></label>
          </div>
        )}
        <label className="checkline"><input type="checkbox" checked={lab.cashConfirmed} onChange={(e) => lab.setCashConfirmed(e.target.checked)} /> <span>Owner confirms this is a real cost category with a start month (month 1 in the worked example). Without confirmation the case stays a <em>what-if</em>, not a saving.</span></label>

        <div className="table-scroll"><table>
          <thead><tr><th>Case</th><th className="num">Staffing</th><th className="num">Monthly expense removed</th><th className="num">Monthly net cash</th><th className="num">First-year cash impact</th><th>Payback</th></tr></thead>
          <tbody>
            {([["reassign", "Reassign all saved hours", `${lab.profile.employees} → ${lab.profile.employees}`, 0], ["contractor", `End ${lab.contractorHours} external hours at $${lab.rates.hourlyCost}/h`, `${lab.profile.employees} → ${lab.profile.employees}`, lab.contractorHours * lab.rates.hourlyCost], ["vacancy", "Illustrative unfilled salaried vacancy, month 1", `${lab.profile.employees} → ${lab.profile.employees - 1}`, lab.vacancyPayroll]] as [CaseName, string, string, number][]).map(([key, label, staff, removed]) => {
              const c = cashScenario(key === "contractor" ? lab.contractorHours * lab.rates.hourlyCost : key === "vacancy" ? lab.vacancyPayroll : 0, lab.rates, base.modelCost);
              const active = caseSel === key;
              const shownRemoved = key === "contractor" ? lab.contractorHours * lab.rates.hourlyCost : key === "vacancy" ? lab.vacancyPayroll : removed;
              return (
                <tr key={key} className={active ? "total" : ""}>
                  <td>{active ? "● " : ""}<button type="button" className="btn btn-small btn-ghost" onClick={() => choose(key)}>{label}</button></td>
                  <td className="num">{staff}</td><td className="num">{fmtUSD(shownRemoved)}</td>
                  <td className="num" style={{ color: c.monthlyNet < 0 ? "var(--bad)" : "var(--good)" }}>{fmtUSD(c.monthlyNet)}</td>
                  <td className="num" style={{ color: c.firstYear < 0 ? "var(--bad)" : "var(--good)" }}>{fmtUSD(c.firstYear)}</td>
                  <td>{c.paybackMonth ? `Month ${c.paybackMonth}` : "Not within 24 months"}</td>
                </tr>
              );
            })}
          </tbody></table></div>
        <p className="small muted">At your <strong>current</strong> settings: operating {fmtUSD(base.monthlyOperating)}/mo (model {fmtUSD(base.modelCost)} + non-model {fmtUSD(lab.rates.monthlyNonModel)}), one-time {fmtUSD(lab.rates.oneTimeCost)}, 12 steady months. Reassign: {fmtUSD(caseReassign.monthlyNet)}/mo, {fmtUSD(caseReassign.firstYear)} year 1. Contractor case: {fmtUSD(caseContractor.monthlyNet)}/mo, {fmtUSD(caseContractor.firstYear)}{caseContractor.paybackMonth ? `, setup recovered during month ${caseContractor.paybackMonth}` : ", no payback within 24 months"}. Vacancy case: {fmtUSD(caseVacancy.monthlyNet)}/mo, {fmtUSD(caseVacancy.firstYear)}. A downside case must allow negative returns — the reassign case is exactly that. (Brief worked example at defaults — $320/mo operating, −$6,840 / +$7,560 / +$50,760 — is shown only while rates are at defaults; the figures above always follow your inputs.)</p>
        <p><strong>Your selected case:</strong> monthly net {fmtUSD(cash.monthlyNet)} · first-year {fmtUSD(cash.firstYear)} · payback {cash.paybackMonth ? "month " + cash.paybackMonth : "not within 24 months"} {lab.cashConfirmed ? "· owner-confirmed category" : "· ⚠ not owner-confirmed — treated as what-if only"}</p>
      </section>

      <div className="grid2">
        <div className="card"><h3>What drives the result most?</h3>
          <table><tbody>{sensitivity.map(([label, v]) => <tr key={label}><td>{label}</td><td className="num">{v >= 0 ? "+" : ""}{fmtNum(v, 0)}</td></tr>)}</tbody></table>
          <p className="small muted">Break-even view at current settings: the reassign case removes $0 and still loses {fmtUSD(base.monthlyOperating)}/mo (your current operating cost: model {fmtUSD(base.modelCost)} + non-model {fmtUSD(lab.rates.monthlyNonModel)}) — capacity, not cash. The contractor case breaks even at {fmtNum(base.monthlyOperating / lab.rates.hourlyCost, 1)} external hours/month at ${lab.rates.hourlyCost}/h.</p>
        </div>
        <div className="card"><h3>Per-department economics (enabled set)</h3>
          <div className="table-scroll"><table><thead><tr><th>Dept</th><th className="num">Freed h</th><th className="num">Model $/mo</th></tr></thead><tbody>
            {enabled.map((d) => { const e = deptEconomics(d, lab.getAssumptions(d), lab.rates); return <tr key={d.id}><td><Link href={`/explore/${d.id}`}>{d.id} {d.name}</Link> {RETAILER_STATS[d.id] ? <span className="pill pill-submitted">Retailer</span> : null}</td><td className="num">{fmtNum(e.hoursFreed, 1)}</td><td className="num">{fmtUSD(e.modelCost)}</td></tr>; }).slice(0, 14)}
          </tbody></table></div>
          <p className="small">One event ID per labour saving and per financial change — no hour is counted twice when several agents assist the same task. Edit any department on its <Link href="/explore">detail page</Link>.</p>
          <p><Link href="/brief" className="btn btn-primary btn-small">Carry this into the owner brief</Link></p>
        </div>
      </div>
    </>
  );
}
