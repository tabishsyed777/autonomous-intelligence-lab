"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { DEPARTMENTS, DIVISIONS } from "@/lib/data";
import { useLab } from "@/lib/store";
import { deptEconomics, fmtUSD, fmtNum, fmtPct } from "@/lib/economics";

type Role = [string, string, string, string, string, string, string, number];
const roles: Record<string, Role> = {
  Robert: [
    "An owner requests a decision or a reporting deadline arrives",
    "Owner priorities, spending limits, five division summaries and open exceptions",
    "Split the request into tasks, assign owners and deadlines, then reconcile dependencies before recommending an action",
    "Decision memo with alternatives, cost exposure, sources and next steps",
    "Business owner",
    "A campaign needs 20 extra units and only two are available. Hold the increase and ask Inventory for a replenishment date.",
    "Decisions delivered on time with supporting evidence",
    0.1,
  ],
  Manager: [
    "Each submission, budget change or missed deadline",
    "Submission times, permissions, spend estimates, source dates and revision history",
    "Compare each event with the agreed thresholds, identify conflicts and assign each exception to an independent reviewer",
    "Exception register with severity, owner, evidence and due date",
    "Designated oversight lead",
    "Two conflicting revenue totals arrive. Preserve both, ask Finance for the authoritative revision and block sign-off until resolved.",
    "Unresolved critical issues and time to resolution",
    0.05,
  ],
  Reporting: [
    "The reporting window closes",
    "Five division summaries, approved figures and the D50 leadership action register",
    "Assemble the narrative from computed totals, cite each material figure and distinguish forecasts from recorded results",
    "Versioned owner brief for Robert with decisions, deadlines and unresolved risks",
    "Business owner",
    "At 49 of 50 submissions, issue a draft naming the missing source. Never substitute zero. Reissue after the missing record arrives.",
    "Time to brief and share of figures linked to sources",
    0.05,
  ],
  X: [
    "A launch or announcement is approved for drafting",
    "Release notes, approved links and brand vocabulary",
    "Extract the news, draft a short post and optional thread, then check claims and remove repeated links",
    "Post variants and suggested timing for Robert",
    "Tabish Syed",
    "A launch date differs across sources. Withhold the draft and request confirmation.",
    "Approved posts and qualified link visits",
    20,
  ],
  Instagram: [
    "A campaign asset enters the content calendar",
    "Approved images, usage permissions, campaign goals and captions",
    "Plan a carousel sequence, write captions and alt text, then suggest a posting window",
    "Slide outline and caption package for Robert",
    "Tabish Syed",
    "Usage rights are missing. Hold the asset and request a licensed replacement.",
    "Saves per impression and approval time",
    12,
  ],
  LinkedIn: [
    "A project milestone is documented",
    "Project notes, public metrics and audience brief",
    "Turn the milestone into an owner-facing story, identify supporting evidence and draft a call to action",
    "Post draft and evidence links for Robert",
    "Tabish Syed",
    "A result is a projection. Label it as a scenario and request approval before sharing.",
    "Qualified inquiries per published post",
    8,
  ],
  GitHub: [
    "A change is ready for review",
    "Permitted diffs, issue descriptions and build summaries",
    "Group changes, flag compatibility concerns and draft release notes with rollback considerations",
    "Review summary and release checklist for Robert",
    "Repository maintainer",
    "A required build failed. Flag the release and send the failure details to the maintainer.",
    "Review turnaround and reopened issues",
    30,
  ],
  Portfolio: [
    "A project has an approved public release",
    "Public README, screenshots and project links",
    "Prepare a project card, verify public claims against release notes and draft image descriptions",
    "Proposed page changes and preview notes for Robert",
    "Tabish Syed",
    "A link points to a private repository. Hold the update until a public destination is approved.",
    "Approved updates and broken links",
    4,
  ],
};
export const channels = ["X", "Instagram", "LinkedIn", "GitHub", "Portfolio"];
export const leaders = ["Robert", "Manager", "Reporting"];
export function AgentButton({
  id,
  label,
  reference = false,
}: {
  id: string;
  label?: string;
  reference?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [active, set] = useState(false);
  return (
    <>
      <button
        className="agentOpen"
        onClick={() => {
          set(true);
          ref.current?.showModal();
          ref.current?.scrollTo(0, 0);
        }}
        aria-haspopup="dialog"
      >
        {label || id}
        <span aria-hidden> ↗</span>
      </button>
      <dialog
        className="agentSheet"
        ref={ref}
        aria-label={label || id}
        onClose={() => set(false)}
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close();
        }}
      >
        {active && (
          <div>
            <div className="sheetTop">
              <strong>Agent profile · Simulation</strong>
              <button
                className="btn btn-small"
                onClick={() => ref.current?.close()}
              >
                Close ×
              </button>
            </div>
            <Profile id={id} reference={reference || channels.includes(id)} />
          </div>
        )}
      </dialog>
    </>
  );
}
function Profile({ id, reference }: { id: string; reference: boolean }) {
  const lab = useLab(),
    r = lab.rates;
  const d = DEPARTMENTS.find((x) => x.id === id),
    div = DIVISIONS.find((x) => x.id === id);
  const members = DEPARTMENTS.filter((x) => x.division === id);
  const role: Role = d
    ? [
        d.trigger,
        d.sources,
        d.workflow,
        d.artifact,
        d.role,
        d.exception + " → " + d.recovery,
        d.metric,
        0.7,
      ]
    : div
      ? [
          "A department submits an update or the division closes its reporting period",
          members.map((x) => x.name).join(", "),
          div.blurb +
            " Group submissions by period and unit, reconcile overlapping records and pass unresolved items to Manager.",
          "Division summary for Robert with source owners, gaps and decisions",
          div.name + " lead",
          members[0].exception + " → " + members[0].recovery,
          "On-time submissions and unresolved discrepancies",
          0.1,
        ]
      : reference && id === "Robert"
        ? [
            "Tabish submits a brief",
            "Channel schedules, approved assets and project milestones",
            "Assign work across the five channels, align release dates and reconcile conflicting claims",
            "Coordinated publication plan and approval queue",
            "Tabish Syed",
            "A release is delayed. Pause related social drafts and request a revised date.",
            "On-time approvals",
            10,
          ]
        : reference && id === "Manager"
          ? [
              "Each channel handoff",
              "Drafts, deadlines and approval records",
              "Compare drafts against approved claims and identify schedule conflicts",
              "Exception list for Robert",
              "Tabish Syed",
              "Two channels announce different dates. Hold both drafts until reconciled.",
              "Overdue approvals",
              15,
            ]
          : roles[id];
  const [trigger, inputs, work, output, owner, exception, metric, share] = role;
  const enabled = lab.enabledIds.includes(id);
  const rows = DEPARTMENTS.filter(
    (x) => lab.enabledIds.includes(x.id) || x === d,
  ).map((x) => ({ x, ...deptEconomics(x, lab.getAssumptions(x), r) }));
  const scope = rows.filter((v) =>
    d ? v.x === d : div ? v.x.division === id : true,
  );
  const sum = (k: "inputTokens" | "outputTokens" | "calls") =>
    scope.reduce((n, v) => n + v[k], 0);
  const total = rows.reduce((n, v) => n + v.inputTokens + v.outputTokens, 0);
  const input = reference ? share * 6000 : sum("inputTokens") * share,
    out = reference ? share * 1000 : sum("outputTokens") * share;
  const fraction = reference || !total ? 0 : (input + out) / total;
  const ic = (input * r.inputPricePerM) / 1e6,
    oc = (out * r.outputPricePerM) / 1e6,
    monthly = ic + oc + fraction * r.monthlyNonModel;
  const a = d && lab.getAssumptions(d),
    e = scope[0];
  const money = (n: number) =>
    n > 0 && n < 0.01 ? "$" + n.toFixed(5) : fmtUSD(n);
  return (
    <article>
      <p className="eyebrow">
        {reference
          ? "Tabish’s reference team"
          : d
            ? id + " · " + (enabled ? "Enabled" : "Preview if enabled")
            : div
              ? div.range
              : "Business leadership"}
      </p>
      <h2>
        {d?.name ||
          div?.coordinator ||
          id + " · " + (id === "Robert" ? "Primary agent" : "Agent")}
      </h2>
      <p>{work}</p>
      <div className="agentStats">
        {[
          [reference ? "Model / month" : "Allocated / month", money(monthly)],
          ["Annual recurring", money(monthly * 12)],
          ["Spending authority", "$0"],
        ].map(([k, v]) => (
          <div key={k}>
            {k}
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      <h3>From request to decision</h3>
      <dl>
        {[
          ["Starts when", trigger],
          ["Approved inputs", inputs],
          ["Work performed", work],
          ["Deliverable", output],
          [
            "Goes to",
            d
              ? d.dependents +
                " · " +
                DIVISIONS.find((x) => x.id === d.division)?.coordinator
              : reference && id !== "Robert"
                ? "Robert"
                : div || id === "Reporting"
                  ? "Robert"
                  : owner,
          ],
          ["Human approval", owner],
          ["Success measure", metric],
          ...(d
            ? [
                [
                  "Calculation",
                  d.formula +
                    " · " +
                    d.unit +
                    " · " +
                    d.period +
                    " · " +
                    d.direction,
                ],
                ["Why use an agent", d.deterministicNote],
              ]
            : []),
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <section className="agentCase">
        <strong>When to stop and escalate</strong>
        <p>{exception}</p>
        {d?.id === "D12" && (
          <p>
            At $10,000 net sales, $6,500 variable costs and $4,000 media spend,
            contribution is −$500. Hold the proposed $800 increase. Media spend
            sits outside the agent budget.
          </p>
        )}
      </section>
      <h3>Budget breakdown · USD</h3>
      <p>
        {reference
          ? "Standalone estimate outside the business calculator. Each example call uses 6,000 input and 1,000 output tokens. Hosting, setup and staff time are excluded."
          : "Planning allocation across workflow costs. Department agents receive 70%, their coordinator 10%, Robert 10%, Manager 5% and Reporting 5%. These shares divide the existing budget once. Actual role usage has not been measured."}
      </p>
      <dl>
        {[
          [
            reference
              ? "Example calls per month"
              : "Underlying workflow calls per month",
            fmtNum(reference ? share : sum("calls")),
          ],
          [
            "Input tokens · " +
              fmtNum(input) +
              " × " +
              fmtUSD(r.inputPricePerM) +
              " per million",
            money(ic),
          ],
          [
            "Output tokens · " +
              fmtNum(out) +
              " × " +
              fmtUSD(r.outputPricePerM) +
              " per million",
            money(oc),
          ],
          ...(reference
            ? []
            : [
                [
                  "Monthly tools, hosting and support",
                  money(fraction * r.monthlyNonModel),
                ],
                ["Share of scenario tokens", fmtPct(fraction)],
                ["One-time setup allocation", money(fraction * r.oneTimeCost)],
                [
                  "First year including setup",
                  money(monthly * 12 + fraction * r.oneTimeCost),
                ],
              ]),
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {!reference && !total && (
        <p>No token usage. Fixed expenses remain unallocated.</p>
      )}
      {a && d && (
        <>
          <h3>Full workflow · all roles</h3>
          <p>
            {enabled
              ? "Included in this scenario."
              : "Preview only. Allocation assumes this workflow joins the current scenario."}{" "}
            This total already includes the agent share above.
          </p>
          <p>
            {a.volume} tasks per month × {fmtPct(a.eligible)} eligible ×{" "}
            {fmtPct(a.adoption)} adoption. Each call uses {a.inputTokensPerCall}{" "}
            input and {a.outputTokensPerCall} output tokens.
          </p>
          <p>
            {money(e.modelCost)} model spend +{" "}
            {money(
              total ? ((input + out) / share / total) * r.monthlyNonModel : 0,
            )}{" "}
            shared expenses per month. Shared expenses follow each workflow’s
            share of all tokens.
          </p>
          <p>
            Manual work takes {fmtNum(a.manualMinutes, 2)} minutes per task.
            Each assisted task needs {fmtNum(a.reviewMinutes, 2)} minutes of
            review with a {fmtPct(a.reworkProb)} chance of {a.fixMinutes} extra
            minutes. Supervision adds {a.supervisionHours} hours per month.
          </p>
          <p>
            {fmtNum(e.baselineHours, 2)} → {fmtNum(e.afterHours, 2)} staff hours
            per month. Capacity change of {fmtNum(e.hoursFreed, 2)} hours at{" "}
            {fmtUSD(r.hourlyCost)} per hour equals {fmtUSD(e.valueAtRate)} in
            time value. Payroll stays unchanged unless an expense is actually
            removed.
          </p>
          <Link href={"/explore/" + id + "/"}>
            Explore workflow and edit assumptions →
          </Link>
        </>
      )}
      {div && (
        <>
          <h3>Department responsibilities</h3>
          {members.map((x) => (
            <p key={x.id}>
              <Link href={"/explore/" + x.id + "/"}>{x.name}</Link> ·{" "}
              {x.workflow}
            </p>
          ))}
        </>
      )}
      <h3>Permissions and limits</h3>
      <p>
        Read approved records and prepare drafts only. {owner} reviews
        exceptions. If evidence is missing or a budget would be exceeded, pause
        and request authorization. No automatic purchases, publication, hiring
        or account changes.
      </p>
      <p className="muted">
        Illustrative estimates exclude taxes, external transactions and unpriced
        integrations. No live accounts are connected.
      </p>
      <Link href="/calculator/">Adjust model prices and shared costs →</Link>
    </article>
  );
}
