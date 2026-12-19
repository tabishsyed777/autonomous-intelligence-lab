# Autonomous Intelligence Lab

**Would you spend another $800 on a campaign showing a 3× return?**

A fictional retailer is considering a 20% increase in ad spend. Start with the campaign dashboard, then follow the same decision through inventory and finance. Change the assumptions, see which constraints remain, and compare your first answer with the recommendation Robert brings back.

[Open the lab](https://tabishsyed777.github.io/autonomous-intelligence-lab/) · [Start the guided tour](https://tabishsyed777.github.io/autonomous-intelligence-lab/demo/) · [Explore the agent map](https://tabishsyed777.github.io/autonomous-intelligence-lab/map/)

## A decision in three numbers

| Evidence | What changes |
| --- | --- |
| $12,000 in attributed sales on $4,000 in ads | The campaign appears to return three dollars for every dollar spent. |
| Two units of available headroom | Twenty projected extra orders would leave an 18-unit shortfall. |
| −$500 contribution after ads | After adjustments, $10,000 of net sales must cover $6,500 in variable costs and $4,000 of advertising. |

Try increasing inventory first. The stock constraint disappears while the margin problem remains. The business owner retains final approval.

## How the team works

Robert coordinates five divisions with ten specialists each. Manager reviews exceptions independently, and Reporting assembles the executive brief. Select an agent to see its inputs, deliverables, approval boundaries and estimated budget.

- [Business calculator](https://tabishsyed777.github.io/autonomous-intelligence-lab/calculator/) — compare workload, token costs, staffing assumptions and first-year cash impact.
- [Reporting room](https://tabishsyed777.github.io/autonomous-intelligence-lab/reporting/) — withhold a report, resolve conflicting totals and export the revision history.
- [Owner brief](https://tabishsyed777.github.io/autonomous-intelligence-lab/brief/) — review the current scenario and print or export the results.

The $1M retailer uses ten workflows. The 50-department reporting exercise is a separate example of coordination at scale. All figures are fictional. The default scenario frees 205 hours per month, but payroll stays unchanged. At $320 per month plus $3,000 setup, the first year costs $6,840 unless a real expense is removed.

## Embed the lab

Use this on sites that allow external iframes. On social platforms, share the [public link](https://tabishsyed777.github.io/autonomous-intelligence-lab/) directly.

```html
<iframe
  src="https://tabishsyed777.github.io/autonomous-intelligence-lab/"
  title="Autonomous Intelligence Lab by Tabish Syed"
  width="100%" height="850" loading="lazy" style="border:0">
</iframe>
```

## Run locally

Use Node.js 22 and npm. The Next.js application runs the simulation in the browser using local fixtures. No database, model API key or advertising account is required. Use fictional data when editing scenarios.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run typecheck` and `npm run verify:reporting` to check changes. A production build with `npm run build` writes a static site to `out/`. For the GitHub project URL, build with `NEXT_PUBLIC_BASE_PATH=/autonomous-intelligence-lab npm run build`.

The department registry lives in `lib/data.ts`, agent profiles in `lib/profiles.ts`, financial calculations in `lib/economics.ts` and reporting logic in `lib/reporting.ts`.

## Author

[Tabish Syed](https://tabishsyed777.github.io/tabz-/) · AI Systems Architect · [AgentOps HQ](https://github.com/tabishsyed777/AgentOps-by-tabz-) · [GENESIS AI](https://github.com/tabishsyed777/GENESIS-AI)

---

## Architecture & Repository Map

```mermaid
flowchart TD
    root["autonomous-intelligence-lab"]
    root --> n0["app/ (16 files): Application code"]
    root --> n1["components/ (10 files): Project file"]
    root --> n2["lib/ (8 files): Project file"]
    root --> n3[".github/ (1 files): GitHub Actions workflows"]
    root --> n4["public/ (1 files): Project file"]
    root --> n5["scripts/ (1 files): Helper scripts"]
    root --> ci[".github Workflows (CI)"]
```
