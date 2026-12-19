"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useLab } from "@/lib/store";
import { Robot, EvidenceDetails, NumInput, StatusPill } from "@/components/ui";
import { fmtUSD, fmtNum } from "@/lib/economics";
import { computeMeta } from "@/lib/meta";

export default function MetaAdsPage() {
  const lab = useLab();
  const [spendIncrease, setSpendIncrease] = useState(20);
  const [stockToggle, setStockToggle] = useState(true);
  const [financeToggle, setFinanceToggle] = useState(false);
  const [spend, setSpend] = useState(4000);
  const [available, setAvailable] = useState(12);
  const [expected, setExpected] = useState(10);
  const [decision, setDecision] = useState("");

  const calc = useMemo(() => computeMeta({ spend, spendIncreasePct: spendIncrease, availableUnits: available, expectedUnits: expected }), [spend, spendIncrease, available, expected]);

  const oldRec = "Increase spend +20% (platform ROAS 3.0× looks profitable)";
  const newRec = stockToggle && calc.shortfall > 0 ? "Hold or revise — stock shortfall of " + calc.shortfall + " units" : financeToggle && calc.contribAfter < 0 ? "Hold — contribution after ads is negative" : "Increase is defensible on the visible evidence";
  const choose = (v: string) => { setDecision(v); lab.setOwnerDecision(v); lab.setRobertDecision(newRec); lab.logEvent("Meta Ads decision recorded", `Owner: ${v}. Robert recommends: ${newRec}.`, "Decision"); };

  return (
    <>
      <p className="eyebrow">Meta Ads studio · D12 with D01 Finance and D32 Inventory · Illustrative simulation</p>
      <h1>One campaign, traced from spend to stock to margin</h1>
      <p className="lead">Would you increase ad spend if the campaign was selling a product you were about to run out of? Make the call below — then turn the toggles and watch the recommendation change.</p>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>The platform view (Meta hierarchy)</h2>
        <p><strong>Business portfolio → ad account → campaign → ad set → ad.</strong> Objectives are set at campaign level; audience, placement and schedule at ad-set level; creative, copy and destination at ad level. Budget ownership sits at the configured campaign or ad-set level. An ad set is a group of ads sharing delivery settings.</p>
        <p className="small">Validate current field names against <a href="https://www.postman.com/meta/facebook-marketing-api/overview" target="_blank" rel="noopener noreferrer">Meta&apos;s official Marketing API collection ↗</a> and the <a href="https://www.postman.com/meta/facebook-marketing-api/folder/8123rwa/adsets" target="_blank" rel="noopener noreferrer">ad set reference ↗</a>. Freeze the example to a documented version before enabling real connectors. This site has <strong>no write access</strong>.</p>
        <div className="stepper"><div className="step done">Portfolio</div><div className="step done">Ad account</div><div className="step now">Campaign<br /><span className="small">objective</span></div><div className="step now">Ad set<br /><span className="small">audience · schedule</span></div><div className="step">Ad<br /><span className="small">creative · copy</span></div></div>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>The commercial view — where money leaves and returns</h2>
        <p>Ad spend → impressions → clicks → landing visits → orders → refunds &amp; fulfilment → contribution after advertising → cash collection. First-time and repeat buyers tracked separately (80 first-time of 100 matched orders). Platform attribution is a <em>claim to reconcile</em>, not proof of incremental sales.</p>
        <div className="form-grid">
          <label className="field"><span className="field-label">Monthly ad spend ($)</span><NumInput value={spend} step={100} onChange={setSpend} ariaLabel="Monthly ad spend" /></label>
          <label className="field"><span className="field-label">Proposed spend increase (%)</span><NumInput value={spendIncrease} onChange={setSpendIncrease} ariaLabel="Spend increase percent" /></label>
          <label className="field"><span className="field-label">Units available</span><NumInput value={available} onChange={setAvailable} ariaLabel="Units available" /></label>
          <label className="field"><span className="field-label">Units expected to sell before replenishment</span><NumInput value={expected} onChange={setExpected} ariaLabel="Units expected" /></label>
        </div>
        <div className="table-scroll"><table>
          <thead><tr><th>Measure (single fictional month)</th><th className="num">Platform claim</th><th className="num">Reconciled</th></tr></thead>
          <tbody>
            <tr><td>Spend · impressions · clicks · matched orders</td><td className="num" colSpan={2}>{fmtUSD(spend, false)} · {fmtNum(calc.impressions)} · {fmtNum(calc.clicks)} · {fmtNum(calc.matched)} (first-time {calc.firstTime})</td></tr>
            <tr><td>Net sales</td><td className="num">{fmtUSD(calc.platformSales)}</td><td className="num">{fmtUSD(calc.netSales)} after {fmtUSD(calc.returns)} returns/adjustments</td></tr>
            <tr><td>Click-through rate · cost per click · click-to-order · cost per order · acquisition cost</td><td className="num" colSpan={2}>{calc.ctr.toFixed(1)}% · {fmtUSD(calc.cpc)} · {calc.ctor.toFixed(1)}% · {fmtUSD(calc.cpo)} · {fmtUSD(calc.acq)} per new customer (entire spend treated as acquisition)</td></tr>
            <tr><td>ROAS</td><td className="num">{calc.roasP.toFixed(1)}×</td><td className="num">{calc.roasN.toFixed(1)}× net-sales ROAS</td></tr>
            <tr><td>Contribution</td><td className="num">Before ads {fmtUSD(calc.contribBefore)}</td><td className="num">After ads <strong className="bad">{fmtUSD(calc.contribAfter)}</strong></td></tr>
            <tr><td>Break-even net-sales ROAS (35% pre-ad margin)</td><td className="num" colSpan={2}>≈ {calc.beROAS.toFixed(2)}× — actual reconciled ROAS {calc.roasN.toFixed(1)}× is below it</td></tr>
          </tbody></table></div>
        <p className="small muted">Illustrative scenario, not a causal forecast. These figures are part of the retailer&apos;s sales — never added to annual revenue again.</p>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Two toggles, one change at a time</h2>
        <label className="checkline"><input type="checkbox" checked={stockToggle} onChange={(e) => setStockToggle(e.target.checked)} /> <span><strong>Stock reconciliation ON (default single change)</strong> — adds D32 stock data to the existing campaign report. Spend, demand and all other assumptions stay fixed.</span></label>
        <label className="checkline"><input type="checkbox" checked={financeToggle} onChange={(e) => setFinanceToggle(e.target.checked)} /> <span><strong>Finance reconciliation (separate toggle)</strong> — reveals the reconciled loss. The avoided spend and avoided loss are never counted as two benefits.</span></label>
        <div className="grid2">
          <div className="card" style={{ margin: 0 }}>
            <h3>Stock arithmetic</h3>
            <p>Available {available} − expected to sell {expected} = <strong>{calc.headroom} units headroom</strong>.</p>
            <p>+{spendIncrease}% spend implies <strong>{calc.extraOrders} extra orders</strong> at the same mix — a <strong>shortfall of {calc.shortfall} units</strong> (one unit per incremental order).</p>
            {stockToggle && calc.shortfall > 0 && <p className="bad"><strong>⚠ Cannot fulfil the unconstrained plan.</strong> Hold or revise the proposal.</p>}
          </div>
          <div className="card" style={{ margin: 0 }}>
            <h3>Finance arithmetic</h3>
            <p>Extra spend {fmtUSD(calc.extraSpend)} buys {fmtUSD(calc.extraNet)} net sales at the same mix, but only {fmtUSD(calc.extraContrib)} of pre-ad contribution — a modelled incremental loss of <strong>{fmtUSD(calc.extraLoss)}</strong> before any stock constraint.</p>
            {financeToggle && <p className="bad"><strong>Contribution after ads is {fmtUSD(calc.contribAfter)}.</strong> The campaign loses money on reconciled figures even before stock.</p>}
          </div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>The agent view — who checks what</h2>
        <p><Robot variant="agent" size={24} /> Marketing submits the goal → <Robot variant="agent" size={24} /> campaign reader collects performance → creative reviewer flags fatigue → tracking agent checks event duplication → commerce agent matches order IDs → Finance (D01) calculates contribution → Inventory (D32) checks stock → <Robot label="Robert consolidates" variant="robert" size={28} /> → <Robot variant="manager" size={24} /> Manager checks the evidence → <strong>a human approves any change</strong>. The initial site has no write access.</p>
        <div className="grid2">
          <div className="card" style={{ margin: 0 }}><h3>Old recommendation</h3><p>{oldRec}</p><p className="small muted">Based on platform attribution alone.</p></div>
          <div className="card" style={{ margin: 0 }}><h3>New recommendation (with your toggles)</h3><p><strong>{newRec}</strong></p><p className="small muted">Stock: {stockToggle ? "on" : "off"} · Finance: {financeToggle ? "on" : "off"} · Headroom {calc.headroom} units · Contribution after ads {fmtUSD(calc.contribAfter)}.</p></div>
        </div>
        <h3>Your call — the owner decides</h3>
        <div className="choice-row">
          <button type="button" className="choice-btn" aria-pressed={decision.startsWith("Increase")} onClick={() => choose("Increase ad spend by " + spendIncrease + "%")}>…increase anyway</button>
          <button type="button" className="choice-btn" aria-pressed={decision.startsWith("Hold")} onClick={() => choose("Hold spend")}>Hold spend</button>
          <button type="button" className="choice-btn" aria-pressed={decision.startsWith("Revise")} onClick={() => choose("Revise the proposal")}>Revise the proposal</button>
        </div>
        {decision && <p>You chose: <strong>{decision}</strong> · Robert recommends: <strong>{newRec}</strong> · <StatusPill status="pending" /> awaiting budget-owner approval — no spend has changed.</p>}
        <EvidenceDetails title="Evidence behind every number above">
          <p>Platform report (claimed): attributed sales $12,000. Commerce match: 100 matched order IDs. Finance reconciliation: net sales $10,000 after $2,000 returns; variable costs excl. ads $6,500. Inventory snapshot: 12 available, 10 expected. Freshness: single fictional month. Missing inputs would block the recommendation rather than be invented.</p>
        </EvidenceDetails>
        <p className="small">Related departments: <Link href="/explore/D12">D12 Meta Ads</Link> · <Link href="/explore/D01">D01 Financial control</Link> · <Link href="/explore/D32">D32 Inventory</Link> · Story: <Link href="/stories">returns spike</Link> · <Link href="/brief">owner brief</Link></p>
      </div>
    </>
  );
}
