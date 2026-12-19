"use client";
import React, { useState } from "react";
import Link from "next/link";
import { Robot } from "@/components/ui";
import { useLab } from "@/lib/store";

interface StoryStep { source: string; reveal: string; oldRec: string; newRec: string; accountable: string; }
interface Story { id: string; title: string; decision: string; intro: string; steps: StoryStep[]; chart?: { label: string; value: string }[]; }

const STORIES: Story[] = [
  {
    id: "cash-gap", title: "Cash gap", decision: "A big customer will pay late. Do we pause a planned purchase?",
    intro: "Receivables flags a delayed payment. Treasury updates cash headroom. Payables identifies upcoming commitments. Procurement drafts a revised purchase schedule. No payments move.",
    steps: [
      { source: "D03 Accounts receivable", reveal: "Customer A ($18,000, due Day 6) will pay on Day 16 instead.", oldRec: "Keep every payment date as planned.", newRec: "Re-run the cash forecast before deciding anything.", accountable: "Credit controller (human)" },
      { source: "D04 Treasury", reveal: "Minimum projected cash falls to $2,300 on Day 11 — above zero, but thin. A second slip would breach the buffer.", oldRec: "Cash looks fine in aggregate.", newRec: "Watch Day 11 closely; identify deferrable commitments.", accountable: "Treasurer (human)" },
      { source: "D02 Accounts payable", reveal: "Two supplier payments totalling $6,500 fall in the Day 9–13 window; both have 14-day terms that allow a short, agreed deferral.", oldRec: "Pay everything on the original date.", newRec: "Ask those suppliers to agree Day 15 — a phone call, not a default.", accountable: "Payables lead (human)" },
      { source: "D33 Procurement", reveal: "Draft revised purchase schedule: defer one non-urgent PO ($4,200) by a week. Stock cover stays above safety level.", oldRec: "Place the PO as drafted.", newRec: "Defer the non-urgent PO; keep the urgent one.", accountable: "Owner — approves the deferral. No payment moves without them." },
    ],
    chart: [{ label: "Day 6 (expected receipt)", value: "$18,000 due → moves to Day 16" }, { label: "Day 9–13 (payables window)", value: "$6,500 due" }, { label: "Day 11 (minimum cash)", value: "$2,300 projected minimum" }],
  },
  {
    id: "returns-spike", title: "Returns spike", decision: "Returns jumped this week. Recall, discount, or investigate first?",
    intro: "Support clusters a complaint. Returns links it to a product batch. Warehousing estimates affected stock. Supplier Management prepares a claim. Finance updates contribution. Every refund is tied to one order.",
    steps: [
      { source: "D27 Customer support + D30 Customer insights", reveal: "38 tickets cluster on one wording: “seam splits after first wash” — one complaint, 38 phrasings.", oldRec: "Handle tickets one by one; refunds look like isolated cases.", newRec: "Treat as a single product issue; stop guessing refunds case by case.", accountable: "Support lead (human)" },
      { source: "D29 Returns and refunds", reveal: "All 38 returns reference orders for Batch K-214. Each refund is tied to exactly one order ID — no double-counting.", oldRec: "Refund and move on.", newRec: "Link every refund to its order and batch before deciding.", accountable: "Returns lead (human)" },
      { source: "D37 Warehousing + D32 Inventory", reveal: "412 units of Batch K-214 remain in stock; 96 sold. Affected-stock estimate prepared with the batch evidence attached.", oldRec: "Keep selling from the batch.", newRec: "Quarantine K-214 pending a human quality decision.", accountable: "Warehouse lead (human)" },
      { source: "D34 Supplier management + D01 Finance", reveal: "Supplier claim drafted from delivery and defect evidence. Finance restates contribution: refunds $1,900 against Batch K-214 sales — claim value shown separately, not netted silently.", oldRec: "Absorb the refunds as a cost of business.", newRec: "Submit the evidence-backed claim; humans decide on any customer-wide remedy.", accountable: "Supplier manager + Controller (humans). Owner signs off any recall." },
    ],
    chart: [{ label: "Clustered tickets", value: "38 (one theme)" }, { label: "Units in stock (Batch K-214)", value: "412" }, { label: "Refunds tied to orders", value: "$1,900 · 38 orders" }],
  },
  {
    id: "hiring", title: "Hiring decision", decision: "Sales forecasts extra demand next quarter. Hire, reassign, or wait?",
    intro: "Sales forecasts additional demand. Operations calculates uncovered hours. People Operations compares reassignment with a planned hire. Finance shows monthly cash timing. Hiring decisions stay human — no one is auto-hired or auto-removed.",
    steps: [
      { source: "D21 Sales operations", reveal: "Forecast: +18% qualified leads next quarter at current conversion.", oldRec: "Hire ahead of demand “just in case”.", newRec: "Size the gap before recruiting anyone.", accountable: "Sales operations lead (human)" },
      { source: "D31 Operations planning", reveal: "Uncovered hours: 64 h/month in peak weeks — but only 21 h/month average across the quarter.", oldRec: "One full-time hire (160 h/month) for a 21 h/month average gap.", newRec: "Cover peaks, not the average: reassignment plus overtime cap.", accountable: "Operations manager (human)" },
      { source: "D41 People operations", reveal: "Reassignment option: two team members’ freed capacity (from enabled workflows) covers 41 of the 64 peak hours. Remaining 23 h: part-time contractor at known rates.", oldRec: "Permanent hire decided on the peak week alone.", newRec: "Reassign first; short contractor cover for peaks.", accountable: "People operations lead (human)" },
      { source: "D01 Finance", reveal: "Cash timing: hire = $4,800/mo from month 1, lagging demand. Reassign + contractor peaks = ~$690 in peak months, $0 otherwise. Review after one quarter with actuals.", oldRec: "Commit payroll before demand arrives.", newRec: "Pilot reassignment for one quarter; revisit hiring with measured data.", accountable: "Owner — the hiring decision is human. Stop condition: if demand does not materialise, the contractor cover ends." },
    ],
    chart: [{ label: "Peak uncovered hours", value: "64 h/month" }, { label: "Quarter-average gap", value: "21 h/month" }, { label: "Covered by reassignment", value: "41 of 64 peak hours" }],
  },
];

export default function StoriesPage() {
  const lab = useLab();
  const [activeId, setActiveId] = useState("cash-gap");
  const [revealed, setRevealed] = useState<Record<string, number>>({ "cash-gap": 1, "returns-spike": 1, hiring: 1 });
  const story = STORIES.find((s) => s.id === activeId)!;
  const n = revealed[activeId] ?? 1;

  const revealNext = () => {
    if (n < story.steps.length) { setRevealed((r) => ({ ...r, [activeId]: n + 1 })); lab.logEvent(`${story.title}: new source revealed`, story.steps[n].source, "Derived"); }
  };
  const replay = () => setRevealed((r) => ({ ...r, [activeId]: 1 }));

  return (
    <>
      <p className="eyebrow">Connected stories · Illustrative simulation</p>
      <h1>Three connected decisions, replayed step by step</h1>
      <p className="lead">Each story starts with your decision, reveals one new data source at a time, shows the old and new recommendation, and ends with an accountable person. Nothing moves money, refunds customers or hires anyone.</p>
      <div className="tabs" role="tablist" aria-label="Stories">
        {STORIES.map((s) => <button key={s.id} type="button" role="tab" className="tab-btn" aria-selected={activeId === s.id} onClick={() => setActiveId(s.id)}>{s.title}</button>)}
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>{story.title}</h2>
        <p className="lead">Decision: “{story.decision}”</p>
        <p>{story.intro}</p>
        <div className="stepper" aria-label={`Progress through ${story.title}`}>
          {story.steps.map((s, i) => <div key={i} className={"step" + (i < n ? " done" : "") + (i === n - 1 ? " now" : "")}>{s.source.split(" ")[0]}<br /><span className="small">{i < n ? "revealed" : "hidden"}</span></div>)}
        </div>
        {story.steps.slice(0, n).map((s, i) => (
          <div key={i} className="card" style={{ margin: "10px 0" }}>
            <p className="eyebrow">Step {i + 1} · New source: {s.source}</p>
            <p><strong>What it shows:</strong> {s.reveal}</p>
            <div className="grid2">
              <p><span className="pill">Old recommendation</span><br />{s.oldRec}</p>
              <p><span className="pill pill-submitted">New recommendation</span><br /><strong>{s.newRec}</strong></p>
            </div>
            <p className="small"><Robot variant="agent" size={20} /> Accountable person: <strong>{s.accountable}</strong></p>
          </div>
        ))}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {n < story.steps.length ? <button type="button" className="btn btn-primary" onClick={revealNext}>Reveal next data source →</button> : <span className="pill pill-approved">✓ Story complete — accountable person named above</span>}
          <button type="button" className="btn" onClick={replay}>↺ Replay from the start</button>
        </div>
        {story.chart && (
          <div className="table-scroll" style={{ marginTop: 16 }}><table>
            <thead><tr><th>{story.title} — key figures (fictional)</th><th>Value</th></tr></thead>
            <tbody>{story.chart.map((c) => <tr key={c.label}><td>{c.label}</td><td>{c.value}</td></tr>)}</tbody>
          </table></div>
        )}
        <p className="small muted">Departments in this story are live pages: <Link href="/explore">Explore</Link> · Decision record goes to the <Link href="/brief">owner brief</Link> and <Link href="/evidence">evidence log</Link>.</p>
      </div>
    </>
  );
}
