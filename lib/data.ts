export type DivisionId = "finance" | "marketing" | "sales" | "operations" | "people";

export interface Division {
  id: DivisionId;
  name: string;
  coordinator: string;
  range: string;
  blurb: string;
}

export const DIVISIONS: Division[] = [
  { id: "finance", name: "Finance and capital", coordinator: "Finance and capital coordinator", range: "D01–D10", blurb: "Money in, money out, and the evidence that ties them together." },
  { id: "marketing", name: "Marketing and growth", coordinator: "Marketing and growth coordinator", range: "D11–D20", blurb: "Demand creation, campaigns and the honest cost of acquiring a customer." },
  { id: "sales", name: "Sales and customer experience", coordinator: "Sales and customer experience coordinator", range: "D21–D30", blurb: "From first response to renewal, return and repeat purchase." },
  { id: "operations", name: "Operations and supply chain", coordinator: "Operations and supply chain coordinator", range: "D31–D40", blurb: "Orders, stock, suppliers, capacity and getting goods out the door." },
  { id: "people", name: "People, technology and governance", coordinator: "People, technology and governance coordinator", range: "D41–D50", blurb: "Hiring, systems, data, legal, risk — and the final report to the owner." },
];

export interface Department {
  id: string;
  name: string;
  workflow: string;
  metric: string;
  division: DivisionId;
  role: string;
  trigger: string;
  sources: string;
  manualProcess: string;
  agentSteps: string;
  rationale: string;
  artifact: string;
  dependents: string;
  approvalBoundary: string;
  exception: string;
  recovery: string;
  formula: string;
  unit: string;
  period: string;
  direction: "Lower is better" | "Higher is better";
  deterministicNote: string;
}

/* id, name, workflow, metric, human role, trigger, sources, artifact, dependents, exception+recovery, formula, unit, direction, deterministic note */
type Row = [string, string, string, string, string, string, string, string, string, string, string, string, "Lower is better" | "Higher is better", string];

const F = "Finance and capital" as const;
const ROWS: Row[] = [
  ["D01","Financial control","Match settlements to ledger entries","Unmatched value","Controller","Daily settlement file lands","Settlement file, ledger, bank statement","Exception list with matched, unmatched and duplicate lines","Treasury, revenue accounting","Settlement for $4,210 has no ledger entry → recovery: agent holds it in the unmatched queue, controller posts a clearing entry, match is re-run as revision 2.","Unmatched value = Σ value of settlements with no ledger match in the period","Currency (USD)","Lower is better","Exact amount + reference matching is a deterministic join; the agent only explains near-matches and drafts the clearing note."],
  ["D02","Accounts payable","Group invoices against purchase orders","Duplicate invoice exposure","Payables lead","Invoice batch received","Invoices, PO register, goods-received notes","Grouped invoice register flagging duplicates and price variances","Procurement, Financial control","Same supplier invoice number appears twice with different totals → recovery: second copy is quarantined, payables lead voids it, both copies stay linked for audit.","Duplicate exposure = Σ value of invoices flagged as likely duplicates","Currency (USD)","Lower is better","Exact supplier+number+amount duplicates are rule matched; fuzzy duplicates need the agent's judgement."],
  ["D03","Accounts receivable","Prioritize overdue balances for review","Overdue receivables","Credit controller","Weekly ageing snapshot","Sales ledger, payment terms, remittance advices","Prioritised call list with reason codes per account","Sales, Customer support","A customer paid by cheque not yet cleared → recovery: agent marks 'paid — clearing' and Finance confirms before any chase contact.","Overdue receivables = Σ balances past due date at snapshot","Currency (USD)","Lower is better","Ageing buckets are arithmetic; prioritisation by dispute risk and contact history is where the agent adds value."],
  ["D04","Treasury","Forecast cash gaps from payment schedules","Minimum projected cash","Treasurer","Payment schedule changes or a payer slips","Bank balances, payables calendar, receivables forecast","13-week cash-headroom chart by date with gap flags","Payables, Procurement, Payroll","A large customer pays 10 days late → recovery: forecast re-runs, Payables flags deferrable commitments, no payment moves without the owner.","Minimum projected cash = min over the horizon of (opening cash + receipts − payments)","Currency (USD)","Higher is better","The forecast arithmetic is deterministic; the agent explains which assumption moved the minimum and drafts options."],
  ["D05","Financial planning","Explain budget variances by cost center","Forecast variance","FP&A lead","Month-end budget pack is ready","Budget, actuals by cost center, prior forecast","Variance commentary per cost center with drivers ranked","Department heads, Financial control","Two cost centers report the same $9,000 saving → recovery: shared metric ledger keeps one authoritative value; the duplicate is rejected and routed back.","Forecast variance = (forecast − actual) / budget for the period","%","Lower is better","Variance percentages are computed in code; drafting a plausible driver narrative from notes is the agent's job."],
  ["D06","Payroll operations","Reconcile aggregate hours and pay periods","Unresolved pay discrepancies","Payroll manager","Payroll cut-off approaches","Time exports, pay-period calendar, aggregate pay totals","Reconciliation report listing unresolved discrepancies only","People operations, Finance","One employee's hours export is missing → recovery: agent marks the line 'evidence missing', payroll holds that line only, not the whole run.","Unresolved discrepancies = count of pay lines not reconciled by cut-off","Count","Lower is better","Totals reconciliation is exact arithmetic; chasing the missing export and drafting the query is agent work."],
  ["D07","Tax operations","Organize transaction evidence by jurisdiction","Missing documents","Tax manager","Filing window opens","Transaction records, jurisdiction rules, document store","Evidence pack per jurisdiction with gaps listed first","Financial control, Legal operations","A supplier invoice lacks a tax ID → recovery: agent requests it via the approved template, files the transaction as 'evidence pending'.","Missing documents = count of transactions without required evidence","Count","Lower is better","Checklists per jurisdiction are deterministic rules; the agent assembles, chases and summarises gaps."],
  ["D08","Expense management","Compare receipts with travel policies","Exception processing time","Finance operations lead","Expense claims submitted","Receipts (OCR), policy rules, card transactions","Exception queue with policy clause cited per claim","Travel approvers, Payroll","A receipt image is illegible → recovery: claim goes to the claimant for a clearer copy; agent never guesses an amount.","Exception processing time = mean hours from submission to decision on flagged claims","Hours","Lower is better","Policy threshold checks are rules; OCR cleanup and drafting the exception note need the agent."],
  ["D09","Revenue accounting","Map refunds and delivery dates to sales periods","Unreconciled net revenue","Revenue accountant","Period close begins","Sales ledger, refund log, delivery confirmations","Period mapping table with unreconciled balance explained","Financial control, Support","A refund dated after delivery crosses a period boundary → recovery: agent proposes the period split, controller confirms, revision is recorded.","Unreconciled net revenue = recognised net revenue − mapped sales and refunds","Currency (USD)","Lower is better","Date-period mapping is a rule; explaining mixed cases (partial refunds, split deliveries) is agent work."],
  ["D10","Commercial pricing","Model discounts against variable costs","Contribution per unit","Commercial manager","A discount request or promotion is proposed","Price list, variable cost breakdown, discount approvals","Scenario table: price, discount %, contribution per unit at each tier","Sales, Finance","Variable cost for one component is stale → recovery: scenario is marked 'input stale', pricing waits for a fresh cost before recommending.","Contribution per unit = net price − variable cost per unit","Currency / unit","Higher is better","The margin maths is deterministic; the agent judges which scenarios are worth putting in front of the owner."],
  ["D11","Marketing strategy","Translate launch goals into channel briefs","Qualified leads","Head of marketing","A launch goal is approved","Launch goals, audience definitions, brand material, past campaign results","Channel briefs with goal, audience, budget guardrail and success metric","Meta Ads, Paid search, Social media","Goal has no numeric target → recovery: agent returns the brief as 'criteria missing' instead of inventing a target.","Qualified leads = count of leads meeting the agreed qualification criteria","Count","Higher is better","Brief formatting is templated; translating a vague goal into testable channel briefs is judgement work."],
  ["D12","Meta Ads","Match campaign demand to stock and margin","Contribution after ads","Budget owner (marketing lead)","Daily campaign report is generated","Ad platform report, orders, inventory, variable costs","Recommendation with stock headroom and contribution after ads","Inventory, Finance, Sales","Demand exceeds available stock → recovery: Robert proposes holding or revising spend; only the budget owner can change spend. See the Meta Ads studio.","Contribution after ads = reconciled net sales − variable costs − ad spend","Currency (USD)","Higher is better","ROAS and contribution are code-computed; reconciling platform attribution against orders is the agent chain's job."],
  ["D13","Paid search","Route irrelevant search terms for exclusions","Spend on irrelevant queries","Paid media manager","Weekly search-terms report lands","Search terms report, landing page themes, conversion data","Exclusion candidate list with evidence per term","Landing page owners, Finance","A term looks irrelevant but converts → recovery: agent keeps it and flags the conflict for the manager instead of excluding it.","Spend on irrelevant queries = Σ spend on terms judged irrelevant in review","Currency (USD)","Lower is better","Click thresholds can trigger review, but judging relevance needs context the agent reads."],
  ["D14","Organic search","Prioritize pages losing relevant traffic","Organic conversions","SEO lead","Weekly traffic landing-page report","Search console data, page inventory, conversion events","Prioritised page list with drop explanation per page","Content team, Product","Traffic drop is a tracking outage, not a page problem → recovery: agent checks event health first and labels it 'measurement' rather than 'content'.","Organic conversions = conversions attributed to unpaid search sessions","Count","Higher is better","Ranking drops are numbers; deciding whether the cause is content, tracking or seasonality is agent work."],
  ["D15","Social media","Coordinate X, Instagram and LinkedIn schedules","Approved posts per hour","Social lead","Content calendar is due for approval","Approved copy, brand rules, platform schedules","Cross-platform schedule with per-post approval status","Creative production, Brand lead","Same post is scheduled twice at different times → recovery: deduplication rule flags it, social lead picks one slot.","Approved posts per hour = approved posts / hours spent scheduling","Posts / hour","Higher is better","Scheduling slots are rules; adapting one message to three platforms' formats is agent work."],
  ["D16","Creative production","Group ad variants by fatigue signals","Creative turnaround","Creative producer","Fatigue signals update (CTR decay, frequency)","Variant performance, asset library, briefs","Variant groups: fresh, fatiguing, retire — with evidence","Meta Ads, Design","A variant is fatigued in one audience but fresh in another → recovery: agent splits it by audience instead of retiring it globally.","Creative turnaround = mean hours from brief to approved variant","Hours","Lower is better","Fatigue thresholds flag candidates; grouping by WHY variants decay needs reading the creative."],
  ["D17","Lifecycle marketing","Draft consent-aware retention sequences","Repeat purchase rate","Lifecycle lead","A retention trigger fires (e.g. 45 days since purchase)","Consent records, purchase history, approved templates","Draft sequence per segment with consent basis shown","Support, Legal operations","Customer has no marketing consent → recovery: draft is withheld, only a service message is proposed.","Repeat purchase rate = repeat buyers / buyers in the period","%","Higher is better","Trigger timing is a rule; drafting tone-appropriate sequences inside consent limits is agent work."],
  ["D18","Market research","Cluster survey feedback by unmet need","Time to insight","Research lead","Survey responses are collected","Free-text responses, product taxonomy","Theme clusters with verbatim examples and sizes","Product management, Support","Responses mention two needs in one sentence → recovery: agent assigns both themes and marks the record multi-label.","Time to insight = hours from collection close to themed summary","Hours","Lower is better","Keyword counting misses meaning; clustering free text by need is a language task."],
  ["D19","Partnerships","Reconcile referral orders to partner claims","Disputed commissions","Partnerships manager","Partner claim file arrives","Referral order log, partner claims, commission terms","Reconciliation with agreed and disputed lines separated","Finance, Sales","Partner claims an order Finance counts as a return → recovery: line is disputed with both evidences linked, commission held.","Disputed commissions = Σ commission value on disputed lines","Currency (USD)","Lower is better","Order-ID matching is deterministic; judging whether a return voids a commission is policy reading."],
  ["D20","Marketing analytics","Deduplicate attributed orders across channels","Overlapping attribution share","Analytics lead","Weekly attribution export arrives","Platform reports, order log with channel tags","One attributed order list with overlap removed and each owner kept distinct","Finance (revenue owner), Channel leads","Platform ROAS and Finance revenue disagree → recovery: both values are kept, labelled by owner — neither overwrites the other.","Overlapping attribution share = orders claimed by >1 channel / attributed orders","%","Lower is better","ID deduplication is code; explaining remaining overlaps per channel is agent work."],
  ["D21","Sales operations","Assign leads and flag missing follow-ups","First response time","Sales operations lead","New leads enter the CRM","CRM leads, rep capacity, contact history","Assignment queue with stale-lead flags and reasons","Account executives, Sales lead","Two reps contact the same lead → recovery: first-touch rule keeps one owner (in the ledger), the other is notified.","First response time = mean hours from lead creation to first human response","Hours","Lower is better","Round-robin assignment is a rule; spotting a 'response' that never happened needs history reading."],
  ["D22","Business development","Prepare account briefs from approved records","Meetings per rep hour","BDR manager","A new account is assigned","Approved account records, prior correspondence, public company facts flagged by source","One-page account brief with source per fact","Account executives","A fact has no approved source → recovery: brief marks it 'unverified' rather than presenting it as fact.","Meetings per rep hour = meetings booked / BDR hours spent","Meetings / hour","Higher is better","Brief assembly from records is extraction; the agent flags provenance and gaps."],
  ["D23","Account management","Summarize commitments before renewals","Renewal rate","Account manager","Renewal window opens (90 days out)","Contract, commitment log, usage and service history","Renewal summary: promises made, kept, open — with dates","Customer success, Finance","A verbal commitment was never logged → recovery: summary lists it as 'unconfirmed — check with owner', not as agreed.","Renewal rate = renewed accounts / accounts up for renewal","%","Higher is better","Dates and counts are rules; summarising commitments across notes and emails is language work."],
  ["D24","E-commerce","Flag catalog and checkout inconsistencies","Checkout completion rate","E-commerce manager","Daily storefront checks run","Catalog, price feed, checkout funnel events","Exception list: price mismatches, broken steps, missing stock","Inventory, Product, Support","Catalog price and checkout price differ → recovery: agent freezes the listing flag for the merchandiser, no price changes automatically.","Checkout completion rate = completed orders / checkout starts","%","Higher is better","Mismatch detection is deterministic comparison; prioritising by revenue impact is agent judgement."],
  ["D25","Retail branches","Compare store demand with staffing blocks","Sales per staffed hour","Branch operations lead","Weekly staffing blocks are drafted","Footfall, sales by hour, staff rotas","Under/over-staffed block list with sales impact estimate","Branch managers, People operations","A store is short-staffed on its busiest day → recovery: agent proposes a swap from the quietest block, manager approves.","Sales per staffed hour = net sales / staffed hours in branch-period","Currency / hour","Higher is better","The ratio is arithmetic; proposing swaps that respect skills and contracts is agent work."],
  ["D26","Customer onboarding","Identify stalled setup steps","Time to activation","Onboarding lead","A customer enters onboarding","Setup checklist, product events, support notes","Stalled-step list with the likely blocker per customer","Support, Product","Customer is waiting on their own IT team → recovery: agent labels the blocker 'customer-side' so it is not counted against the onboarding team.","Time to activation = mean days from signup to activation event","Days","Lower is better","Stall detection is timestamp rules; reading notes to name the blocker is agent work."],
  ["D27","Customer support","Draft order-aware replies","Reopened case rate","Support lead","New tickets arrive","Tickets, approved knowledge base, order status","Draft reply with evidence links per claim, queued for a human","Returns, Warehousing (status only)","Ticket involves a refund promise → recovery: draft stops at the approval boundary and a human decides; the agent never promises money.","Reopened case rate = cases reopened within 14 days / cases closed","%","Lower is better","Classification by keyword is brittle; drafting an order-aware, policy-bound reply is language work."],
  ["D28","Customer success","Surface unresolved adoption barriers","Retention rate","Customer success manager","Weekly adoption snapshot","Product usage, support history, success notes","Barrier list per account with evidence and owner","Product, Support, Account management","Usage dropped because of a holiday shutdown → recovery: agent checks the business calendar before escalating.","Retention rate = accounts retained / accounts due for review","%","Higher is better","Usage thresholds flag accounts; naming the barrier from notes is the agent's contribution."],
  ["D29","Returns and refunds","Match return requests to order terms","Refund processing time","Returns lead","A return request is submitted","Return request, order terms, delivery record","Matched decision draft: accept / review, with the clause cited","Support, Finance, Warehousing","Item arrived damaged but terms say 'final sale' → recovery: agent routes to a human with photos attached, no automatic refusal.","Refund processing time = mean hours from request to decision","Hours","Lower is better","Term matching is rule-based; damage and exception cases need human judgement the agent prepares."],
  ["D30","Customer insights","Route repeated complaints to product teams","Recurring complaint share","Insights lead","Complaints are logged","Support tickets, product areas, severity tags","Routed themes with volume trend and example tickets","Product management, Support quality","Same complaint worded 20 different ways → recovery: agent clusters by meaning, not keywords, and shows the cluster for spot-checking.","Recurring complaint share = complaints in recurring themes / all complaints","%","Lower is better","Counting identical phrases is easy; clustering differently-worded versions of one complaint is language work."],
  ["D31","Operations planning","Identify bottlenecks from open orders","Backlog age","Operations manager","Daily open-order snapshot","Open orders, capacity calendar, stage timestamps","Bottleneck list: stage, queue size, oldest order age","Production scheduling, Warehousing","One order is ancient but awaiting a customer part → recovery: agent separates 'blocked on customer' from 'blocked on us'.","Backlog age = mean age of open orders still in process","Days","Lower is better","Queue sizes are counts; explaining which queue will bite first is agent work."],
  ["D32","Inventory","Reserve committed stock before promotions","Available headroom","Inventory planner","A promotion or campaign is planned","Stock on hand, open orders, campaign forecast, lead times","Headroom by SKU after commitments, with shortfall flags","Meta Ads, Operations planning, Procurement","Campaign needs 20 units, headroom is 2 → recovery: draft purchase request and a hold recommendation go to the planner; see the Meta Ads studio.","Available headroom = on-hand − committed − safety stock, per SKU","Units","Higher is better","Headroom arithmetic is exact; turning it into a reserve / reorder proposal respects lead times via agent reasoning."],
  ["D33","Procurement","Compare supplier quotes on landed cost","Cost per purchased unit","Procurement lead","A purchase need is raised","Supplier quotes, freight and duty terms, quality history","Landed-cost comparison table with the cheapest compliant option highlighted","Finance, Supplier management","Cheapest quote excludes freight → recovery: agent normalises to landed cost before ranking, so the comparison is like-for-like.","Cost per purchased unit = total landed cost / units purchased","Currency / unit","Lower is better","Landed-cost maths is deterministic; spotting incomparable quote terms is agent work."],
  ["D34","Supplier management","Flag deteriorating delivery reliability","On-time supplier rate","Supplier manager","Delivery events post","Promised vs actual delivery dates, PO terms","Watch-list of suppliers with trend and affected orders","Procurement, Production scheduling","A supplier's delay is caused by our late PO → recovery: agent attributes cause honestly instead of blaming the supplier.","On-time supplier rate = on-time deliveries / total deliveries","%","Higher is better","On-time % is arithmetic; attributing cause across both parties needs reading the PO history."],
  ["D35","Demand planning","Translate campaign scenarios into unit forecasts","Forecast error","Demand planner","Marketing shares a campaign scenario","Campaign briefs, seasonality, past sell-through","Unit forecast per SKU with scenario range","Inventory, Production, Finance","Scenario assumes a hero product with no history → recovery: forecast is labelled 'no-history' with a wide range, not a false point estimate.","Forecast error = |forecast − actual| / actual units","%","Lower is better","Seasonality maths is statistical code; translating a campaign brief into units is where the agent helps."],
  ["D36","Production scheduling","Sequence jobs around capacity constraints","Schedule adherence","Production scheduler","Shift plan is drafted","Job list, machine capacity, skill matrix, due dates","Proposed sequence with constraint conflicts flagged","Operations planning, People operations","Two 'urgent' jobs need the same machine → recovery: agent presents both trade-offs; the scheduler chooses.","Schedule adherence = jobs completed on schedule / jobs scheduled","%","Higher is better","Constraint checking is a solver rule; sequencing with human priorities is judgement the agent prepares."],
  ["D37","Warehousing","Group pick lists by location","Picks per labor hour","Warehouse lead","Pick wave is released","Order lines, bin locations, staff roster","Grouped pick lists by zone with travel-shortest order","Order fulfillment, People operations","A bin location is wrong in the system → recovery: picker confirms actual location, agent raises a data fix task.","Picks per labor hour = picked lines / picking labor hours","Lines / hour","Higher is better","Grouping by location is sorting; handling mis-location exceptions is agent work."],
  ["D38","Order fulfillment","Route incomplete orders to dispatch owners","On-time dispatch","Fulfillment lead","An order cannot complete","Order lines, stock status, carrier cut-offs","Incomplete-order queue with named owner and next step","Inventory, Support, Logistics","Order is complete but missed the carrier cut-off → recovery: agent re-routes to the next carrier option for human confirmation.","On-time dispatch = orders dispatched by promise time / orders due","%","Higher is better","Cut-off rules are deterministic; cross-team routing with reasons is coordination work."],
  ["D39","Logistics","Compare carrier delays and alternatives","Freight cost per order","Logistics lead","Weekly carrier performance lands","Carrier rates, delay log, order weights/lanes","Lane-by-lane carrier comparison with savings estimate","Finance, Order fulfillment","Cheapest carrier is also the most delayed → recovery: agent shows cost vs reliability together, lead chooses per lane.","Freight cost per order = total freight / orders shipped","Currency / order","Lower is better","Rate comparison is arithmetic; judging acceptable delay risk per lane is agent work."],
  ["D40","Facilities and maintenance","Prioritize equipment service requests","Downtime hours","Facilities manager","Service requests accumulate","Requests, equipment criticality, spare parts, technician skills","Priority queue with downtime impact per request","Operations, Finance (spend)","A critical machine's part is out of stock → recovery: agent drafts the expedite request; no spend without approval.","Downtime hours = Σ hours equipment unavailable awaiting service","Hours","Lower is better","Criticality scoring is a rule; drafting the business case per request is agent work."],
  ["D41","People operations","Assemble onboarding tasks from policies","Completion time","People operations lead","A new starter is confirmed","Approved onboarding policies, role checklist templates","Onboarding task list per starter with owners and due dates","IT and engineering (access), Hiring manager","Policy changed mid-onboarding → recovery: agent re-issues the affected tasks as revision 2 and notifies owners.","Completion time = mean days from start date to onboarding completion","Days","Lower is better","Checklist assembly from templates is deterministic; chasing missing pieces across teams is agent work."],
  ["D42","Talent acquisition","Coordinate interview calendars","Scheduling lead time","Talent acquisition lead","A candidate reaches interview stage","Candidate availability, interviewer calendars, role requirements","Coordinated calendar proposals with conflicts resolved","Hiring managers, People operations","Interviewers disagree on times → recovery: agent proposes the earliest slot all accept, candidate confirms first.","Scheduling lead time = mean days from stage entry to confirmed interview","Days","Lower is better","Calendar overlap is computation; negotiating availability across people is agent coordination."],
  ["D43","Learning and development","Match training materials to role requirements","Training completion","L&D lead","Training cycle or new role requirements land","Role requirements, course catalog, completion records","Assigned-materials list per person with gaps highlighted","People operations, Department heads","Catalogue has no material for one requirement → recovery: agent lists it as a content gap instead of assigning a near-miss course.","Training completion = required modules completed / required modules","%","Higher is better","Requirement-to-course matching is a mapping rule; flagging true gaps needs reading course content."],
  ["D44","IT and engineering","Cluster incidents and draft change requests","Resolution time","Engineering lead","Incidents accumulate","Incident tickets, change policy, repo activity","Incident clusters with a draft change request per cluster","Product, Information security","Cluster mixes a bug fix with a feature request → recovery: agent splits them; only the fix follows the change path.","Resolution time = mean hours from incident open to resolved","Hours","Lower is better","Clustering by error code is rules; drafting a change request a reviewer trusts is language work."],
  ["D45","Information security","Route overdue access reviews to system owners","Outstanding access reviews","Security lead","Review cycle deadline approaches","Access grants, system owners, review policy","Overdue list routed per system owner with access summary","System owners, People operations","Owner left the company → recovery: agent re-routes to the deputy recorded in the owner register, and flags the register gap.","Outstanding access reviews = reviews past due at snapshot","Count","Lower is better","Overdue detection is date arithmetic; routing and chasing owners is coordination work."],
  ["D46","Data and analytics","Identify inconsistent metric definitions","Conflicting metrics","Head of data","A metric definition changes","Metric catalog, dashboard queries, finance definitions","Conflict list: metric, competing definitions, affected reports","Finance (revenue owner), Marketing (attribution owner), D50","Two dashboards define 'revenue' differently → recovery: ledger keeps both, labelled by owner; D50 reports the conflict, not a merged number.","Conflicting metrics = count of metrics with >1 active definition","Count","Lower is better","Definition comparison can be structural; judging whether two definitions truly conflict is agent work."],
  ["D47","Product management","Group customer requests into roadmap themes","Triage time","Product manager","Requests accumulate","Request log, roadmap themes, customer segments","Themed groups with size, segment and example requests","Customer insights, Engineering","One request is three features in a trench coat → recovery: agent splits it and asks for clarification from the account owner.","Triage time = mean hours from request to themed decision","Hours","Lower is better","Tagging by keyword mis-groups; thematic grouping of free text is language work."],
  ["D48","Legal operations","Extract contract renewal dates for counsel","Missed notice windows","Legal operations lead","Contract repository updates","Contracts (approved access only), notice-window rules","Renewal calendar with notice deadlines and owner per contract","Finance, Account management","Renewal date is ambiguous in the contract → recovery: agent extracts the clause verbatim for counsel — it never interprets alone.","Missed notice windows = contracts passing notice deadline without action","Count","Lower is better","Date extraction is pattern work; ambiguous clauses go to counsel with the exact text attached."],
  ["D49","Risk and compliance","Assign missing policy evidence to owners","Overdue obligations","Compliance lead","Evidence cycle opens","Policy obligations register, evidence store, owner map","Assignment list: obligation, owner, due date, evidence status","Department heads, D41–D48 owners","Evidence exists but is expired → recovery: agent marks it expired (not present) and re-assigns with the expiry date cited.","Overdue obligations = obligations past due without accepted evidence","Count","Lower is better","Due-date tracking is rules; checking evidence actually satisfies an obligation is agent work."],
  ["D50","Executive reporting","Assemble leadership decisions and deadlines","Brief preparation time","Chief of staff (illustrative role)","Reporting cycle cutoff is set","Validated department snapshots, decision register inputs, deadlines","Action register: decision, owner, deadline, evidence link — submitted as D50's own input","Robert (final assembly is separate), All coordinators","A decision has no named owner → recovery: register marks 'owner missing — Robert to assign'; it never invents one.","Brief preparation time = hours from cutoff to issued brief","Hours","Lower is better","Template assembly is deterministic; writing an evidence-linked narrative from validated totals is agent work."],
];

const DIV_OF = (id: string): DivisionId => {
  const n = parseInt(id.slice(1), 10);
  if (n <= 10) return "finance";
  if (n <= 20) return "marketing";
  if (n <= 30) return "sales";
  if (n <= 40) return "operations";
  return "people";
};

export const DEPARTMENTS: Department[] = ROWS.map(
  ([id, name, workflow, metric, role, trigger, sources, artifact, dependents, exception, formula, unit, direction, deterministicNote]) => {
    const recovery = exception.includes("→ recovery:") ? exception.split("→ recovery:")[1].trim() : exception;
    const problem = exception.includes("→ recovery:") ? exception.split("→ recovery:")[0].trim() : exception;
    return {
      id, name, workflow, metric, division: DIV_OF(id), role, trigger, sources, artifact, dependents,
      manualProcess: `A person collects the ${sources.toLowerCase()}, checks them by hand, re-keys key figures into a spreadsheet or email, and chases gaps informally. Cycle time depends on one person's memory of where things live.`,
      agentSteps: `1) Read only the approved sources: ${sources.toLowerCase()}. 2) Apply ${name.toLowerCase()} rules to produce: ${artifact.toLowerCase()}. 3) Attach evidence and freshness to every figure. 4) Route exceptions to the ${role.toLowerCase()} instead of guessing. 5) Submit once to its coordinator for consolidation.`,
      rationale: `This work repeats on a predictable trigger (${trigger.toLowerCase()}), the inputs are structured enough to check, and the output format is fixed — exactly the shape that benefits from a tireless, consistent first pass with a human deciding the exceptions.`,
      approvalBoundary: `The ${role.toLowerCase()} approves anything customer-facing, financial or irreversible. The agent prepares, drafts and flags — it does not post, pay, publish, hire or change prices.`,
      exception: problem,
      recovery,
      formula, unit, period: "Monthly (per reporting cycle)", direction, deterministicNote,
    };
  }
);

export const deptById = (id: string): Department => DEPARTMENTS.find((d) => d.id === id) ?? DEPARTMENTS[0];

/** Division accents for portraits, network branches and reporting groups. */
export const DIVISION_ACCENTS: Record<DivisionId, { accent: string; instrument: string; instrumentLabel: string }> = {
  finance: { accent: "#0F8A5F", instrument: "ledger", instrumentLabel: "Ledger lines reconcile" },
  marketing: { accent: "#0064E0", instrument: "lens", instrumentLabel: "Lens narrows on campaign signal" },
  sales: { accent: "#B45309", instrument: "converge", instrumentLabel: "Conversation paths converge at handoff" },
  operations: { accent: "#0284C7", instrument: "stock", instrumentLabel: "Stock markers reserve into position" },
  people: { accent: "#5B4BBE", instrument: "shield", instrumentLabel: "Segmented shield closes at approval" },
};

/** The ten retailer functions, in the order shown in the brief's retailer table. */
export const RETAILER_IDS = ["D01", "D11", "D12", "D21", "D27", "D31", "D32", "D41", "D44", "D50"];

/** Retailer illustrative workload from the brief (spec table). Current → assisted hours, calls. */
export const RETAILER_STATS: Record<string, { label: string; current: number; assisted: number; calls: number }> = {
  D01: { label: "Finance", current: 40, assisted: 16, calls: 100 },
  D11: { label: "Marketing", current: 44, assisted: 20, calls: 120 },
  D12: { label: "Meta Ads", current: 36, assisted: 16, calls: 80 },
  D21: { label: "Sales", current: 60, assisted: 30, calls: 160 },
  D27: { label: "Customer support", current: 65, assisted: 35, calls: 200 },
  D31: { label: "Operations", current: 50, assisted: 25, calls: 120 },
  D32: { label: "Inventory and purchasing", current: 30, assisted: 15, calls: 50 },
  D41: { label: "HR and administration", current: 25, assisted: 14, calls: 60 },
  D44: { label: "IT and engineering", current: 20, assisted: 10, calls: 40 },
  D50: { label: "Executive reporting", current: 30, assisted: 14, calls: 70 },
};

export interface DeptAssumptions {
  volume: number; // tasks per month
  manualMinutes: number;
  eligible: number; // 0..1
  adoption: number; // 0..1
  reviewMinutes: number;
  reworkProb: number; // 0..1
  fixMinutes: number;
  supervisionHours: number;
  inputTokensPerCall: number;
  outputTokensPerCall: number;
}

export function defaultAssumptions(dept: Department): DeptAssumptions {
  const r = RETAILER_STATS[dept.id];
  if (r) {
    const volume = r.calls;
    const manualMinutes = (r.current * 60) / volume;
    const supervisionHours = Math.round(r.assisted * 0.12 * 100) / 100;
    const perTask = ((r.assisted - supervisionHours) * 60) / volume;
    const reviewMinutes = Math.round(perTask * 0.65 * 10) / 10;
    const reworkProb = 0.15;
    const fixMinutes = Math.round(((perTask - reviewMinutes) / reworkProb) * 10) / 10;
    return { volume, manualMinutes, eligible: 1, adoption: 1, reviewMinutes, reworkProb, fixMinutes, supervisionHours, inputTokensPerCall: 6000, outputTokensPerCall: 1000 };
  }
  const n = parseInt(dept.id.slice(1), 10);
  const manualMinutes = 18 + ((n * 13) % 52); // 18–69, varies by task complexity
  const volume = 30 + ((n * 37) % 170);
  const baseline = (volume * manualMinutes) / 60;
  return {
    volume,
    manualMinutes,
    eligible: Math.round((0.7 + ((n * 7) % 31) / 100) * 100) / 100,
    adoption: 1,
    reviewMinutes: Math.round(manualMinutes * 0.18 * 10) / 10,
    reworkProb: Math.round((0.08 + ((n * 3) % 13) / 100) * 100) / 100,
    fixMinutes: Math.round(manualMinutes * 0.4 * 10) / 10,
    supervisionHours: Math.round(baseline * 0.06 * 100) / 100,
    inputTokensPerCall: 3500 + ((n * 991) % 5500),
    outputTokensPerCall: 400 + ((n * 373) % 900),
  };
}

export function sampleRecord(dept: Department): { before: string; after: string } {
  return {
    before: `Raw input: 3 unprocessed ${dept.sources.toLowerCase().split(",")[0]} records, one with a missing reference, sitting in a shared inbox awaiting ${dept.role.toLowerCase()}.`,
    after: `${dept.artifact}: 3 records processed, 2 clean, 1 exception routed to the ${dept.role.toLowerCase()} with evidence attached (${dept.id}-EX-1042, revision 1). Every figure carries source, period and timestamp.`,
  };
}
