import React from "react";
import Link from "next/link";
import { Robot } from "@/components/ui";

const COMPONENTS: [string, string, string, string][] = [
  ["Owner and reviewers", "Assign authority, targets and limits.", "Clear accountability for spending and sign-off.", "Hold the action in a review queue."],
  ["Robert", "Delegates tasks, tracks dependencies, assembles exceptions.", "Fewer manual requests; one place to inspect decisions.", "Preserve job state; resume from the last confirmed step."],
  ["Department agent", "Applies one function's rules to approved inputs.", "Consistent submission with a named owner.", "Mark the submission missing or invalid."],
  ["Manager", "Checks freshness, completion and unusual changes independently.", "Reviewer time focused where it matters.", "Mark oversight unavailable; prevent final approval."],
  ["Reporting agent", "Explains already-calculated figures; links to evidence.", "Shortens writing and formatting time.", "Deterministic template, no generated commentary."],
  ["Connector & data contract", "Source, scope, time zone, units, record IDs, freshness.", "Departments stop interpreting one number differently.", "Reject mismatched units or stale records."],
  ["Shared metric ledger", "One authoritative value per metric/period/entity, plus revisions.", "Prevents duplicate sales, spend and labour savings.", "Preserve conflicting versions for reconciliation."],
  ["Rules & calculation engine", "Arithmetic, thresholds and validation in code.", "Reproducible results without a language model.", "Suppress invalid totals; show the faulty input."],
  ["Model router", "Sends only necessary text to the appropriate model.", "Controls cost and latency.", "Fall back to rules or defer. Never silently exceed a cap."],
  ["AgentOps HQ", "Permissions, budget reservation, outcome records.", "Limits spend; gives reviewers a decision trail.", "In enforcement mode, block dispatch when unauthorised."],
  ["GENESIS AI", "Compares candidates on fixed cases before rollout.", "Tests quality improvement at acceptable cost.", "Keep the last approved configuration."],
  ["Approval & audit service", "Who approved what, when, with which evidence.", "Decisions traceable and reversible where possible.", "Do not perform an unrecorded external action."],
];

export default function AboutPage() {
  return (
    <>
      <p className="eyebrow">About and methodology · Illustrative simulation</p>
      <h1>Built by Tabish Syed — and honest about its limits</h1>
      <p className="lead">This lab was designed by <strong>Tabish Syed</strong>, AI Systems Architect and creator of AgentOps HQ, to answer one question well: <em>what changes, in hours, cash and evidence, when one workflow is delegated to an agent under human control?</em></p>
      <p>Tabish&apos;s reference AI team — himself as architect, Robert as primary agent, and X, Instagram, LinkedIn, GitHub, Portfolio and Manager agents reporting to Robert, with Manager monitoring the others — is the starting point. The business configuration in this lab extends that pattern to five divisions and fifty department agents. It is a <strong>proposed deployment</strong>, simulated with fictional fixtures. See <a href="https://tabishsyed777.github.io/tabz-/" target="_blank" rel="noopener noreferrer">Tabish Syed&apos;s portfolio ↗</a>.</p>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>The architecture, component by component</h2>
        <div className="table-scroll"><table>
          <thead><tr><th>Component</th><th>Why use it</th><th>Effect on the business</th><th>If it fails</th></tr></thead>
          <tbody>{COMPONENTS.map(([c, w, e, f]) => <tr key={c}><td><strong>{c}</strong></td><td>{w}</td><td>{e}</td><td>{f}</td></tr>)}</tbody>
        </table></div>
        <p className="small">The proof-of-concept website simulates these interfaces. Production integration is a separate project. Software test results (e.g. GENESIS AI benchmarks) are kept separate from business outcomes — fixing a test failure is not evidence of a business saving.</p>
        <p><a href="https://github.com/tabishsyed777/GENESIS-AI" target="_blank" rel="noopener noreferrer">GENESIS AI ↗</a> · <a href="https://github.com/tabishsyed777/AgentOps-by-tabz-" target="_blank" rel="noopener noreferrer">AgentOps HQ ↗</a> · <a href="https://tabishsyed777.github.io/tabz-/" target="_blank" rel="noopener noreferrer">Portfolio ↗</a></p>
      </div>

      <div className="grid2">
        <div className="card">
          <h3><Robot variant="robert" size={28} /> Robert — one distinctive coordinator</h3>
          <p>Robert delegates, tracks dependencies and assembles exceptions. Solid lines show reporting; dashed lines show Manager&apos;s monitoring. A department agent can be a configured workflow on a shared model — fifty departments do not require fifty models running continuously. Coordinators are routing roles outside the count of 50. Executive Reporting (D50) submits the action register as its own input; final assembly is a separate step reading all 50 submissions through five rollups. A completed report is never fed back into its own inputs.</p>
        </div>
        <div className="card">
          <h3>Methodology &amp; formulas</h3>
          <ul className="small">
            <li><code>baseline hours = monthly task count × manual minutes / 60</code></li>
            <li><code>assisted volume = count × eligible fraction × adoption fraction</code></li>
            <li><code>after hours = [(count − assisted) × manual + assisted × (review + rework × fix)] / 60 + supervision</code></li>
            <li><code>hours freed = baseline − after</code> · <code>equivalent capacity = freed / paid hours per FTE</code></li>
            <li><code>input/output cost = billed tokens × price per million / 1,000,000</code></li>
            <li><code>monthly net cash = removed expenses + verified incremental contribution − operating cost</code></li>
            <li><code>first-year cash = Σ monthly net − one-time costs</code> · payback = first month cumulative net covers one-time.</li>
          </ul>
          <p className="small">Full precision is retained internally. Currency displays to cents, percentages to two decimals, missing denominators as “Not available”. Non-finite numbers, impossible headcounts and negative token volumes are rejected; negative net impact is preserved.</p>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Limitations — read before quoting any number</h2>
        <ul>
          <li><strong>Illustrative simulation.</strong> All companies, records and prices are fictional. Sample amounts are distinct from measured outcomes. There are no client results, testimonials, logos or live activity anywhere in this lab.</li>
          <li><strong>Assumptions drive results.</strong> A $1M top line alone cannot determine salaries, profits or automation potential. Change any input and the answer changes — that is the point of showing drivers.</li>
          <li><strong>Capacity ≠ cash.</strong> Freed hours become payroll savings only when a contracted cost actually ends, with owner confirmation. The ledger keeps one event ID per saving so nothing is double-counted.</li>
          <li><strong>No writes.</strong> No ad accounts, payment systems, HR records or production data are connected. A later pilot would add read-only, role-limited connectors server-side, start in shadow mode, and keep human comparison. External posting, money movement, staffing changes and automatic ad spending are outside the initial scope.</li>
          <li><strong>Platform fields.</strong> Validate Meta field names against the official Marketing API collection and ad-set reference, and freeze the example to a documented version before any real connector work.</li>
        </ul>
        <p className="small">Revision date: 19 December 2026 · Version 1.0 · Technology: Next.js (App Router), TypeScript strict mode, static export, local fictional fixtures, browser printing. No database, external AI inference or ad-account access in this release.</p>
        <p><Link href="/" className="btn btn-primary">Start on the home page</Link> <Link href="/demo" className="btn">Run the five-minute demo</Link> <Link href="/brief" className="btn btn-ghost">Owner brief</Link></p>
      </div>
    </>
  );
}
