import { DEPARTMENTS, DIVISIONS, sampleRecord, type Department, type DivisionId } from "./data";

export interface AgentProfileInfo {
  /** Stable, namespaced identifier — shared names in different views stay distinct. */
  uid: string;
  name: string;
  group: "business" | "reference";
  kind: "specialist" | "coordinator" | "robert" | "manager" | "reporting" | "tabish" | "channel";
  division?: DivisionId;
  deptId?: string;
  channel?: string;
  role: string;
  purpose: string;
  deliverable: string;
  reviewer: string;
  authority: string;
  dept?: Department;
}

const COORD_PURPOSE: Record<DivisionId, string> = {
  finance: "Consolidates the finance submissions into one rollup for Robert, preserving each metric in its own unit.",
  marketing: "Consolidates the marketing submissions into one rollup for Robert, keeping platform attribution distinct from recognised revenue.",
  sales: "Consolidates the sales and customer-experience submissions into one rollup for Robert.",
  operations: "Consolidates the operations and supply-chain submissions into one rollup for Robert.",
  people: "Consolidates the people, technology and governance submissions into one rollup for Robert.",
};

export function buildProfiles(): AgentProfileInfo[] {
  const out: AgentProfileInfo[] = [];
  for (const d of DEPARTMENTS) {
    out.push({
      uid: `dept:${d.id}`, name: d.name, group: "business", kind: "specialist", division: d.division, deptId: d.id, dept: d,
      role: d.role, purpose: `${d.workflow} — measured by ${d.metric}.`,
      deliverable: d.artifact, reviewer: `${d.role} (accountable human)`,
      authority: d.approvalBoundary,
    });
  }
  for (const div of DIVISIONS) {
    out.push({
      uid: `coordinator:${div.id}`, name: div.coordinator, group: "business", kind: "coordinator", division: div.id,
      role: "Division coordinator — a routing role outside the count of 50",
      purpose: COORD_PURPOSE[div.id],
      deliverable: `One validated rollup of ${div.range} for Robert, with exceptions named.`,
      reviewer: "Robert (primary coordinator)",
      authority: "Routes and consolidates only. Cannot approve spend, payments, hiring or publication.",
    });
  }
  out.push({
    uid: "robert:business", name: "Robert", group: "business", kind: "robert",
    role: "Primary coordinator", purpose: "Delegates the owner's question to specialists, tracks dependencies and assembles exceptions into one decision brief.",
    deliverable: "Versioned owner brief with decisions required, owners, deadlines and unresolved limitations.",
    reviewer: "Business owner (final sign-off is human)",
    authority: "Coordinates and recommends. Cannot change ad spend, move money, post, hire or change prices.",
  });
  out.push({
    uid: "manager:business", name: "Manager", group: "business", kind: "manager",
    role: "Independent oversight agent", purpose: "Checks freshness, completion and unusual changes across all five divisions independently of the coordinators.",
    deliverable: "Exception list routed only to accountable reviewers; approval blocked while critical flags remain.",
    reviewer: "Accountable department owners",
    authority: "Monitors (dashed path). Can block final approval; cannot override a human decision.",
  });
  out.push({
    uid: "reporting:business", name: "Reporting", group: "business", kind: "reporting",
    role: "Reporting agent — compiles the evidence-backed brief", purpose: "Drafts narrative from already-validated totals; every assertion links to source and calculation.",
    deliverable: "Owner brief text and appendix assembled from the five rollups. D50's action register arrives as its own input; final assembly is separate and never feeds back into its inputs.",
    reviewer: "Robert, then the owner",
    authority: "Writes commentary only — generated text cannot overwrite measured totals.",
  });
  out.push({
    uid: "tabish", name: "Tabish Syed", group: "business", kind: "tabish",
    role: "AI Systems Architect — creator of AgentOps HQ", purpose: "Architect of this agent system and of the reference hierarchy Robert coordinates in portfolio mode.",
    deliverable: "Architecture, governance model (AgentOps HQ) and offline evaluation (GENESIS AI).",
    reviewer: "— (architect of record)",
    authority: "Design authority for the reference organisation. Portfolio: tabishsyed777.github.io/tabz-",
  });
  // Reference (portfolio) team — separate identifiers so shared names never collide.
  const refCommon = { group: "reference" as const, deliverable: "", reviewer: "Robert", authority: "Reference hierarchy only — not a live status feed." };
  out.push({ ...refCommon, uid: "robert:reference", name: "Robert", kind: "robert", role: "Primary agent (reference mode)", purpose: "Coordinates X, Instagram, LinkedIn, GitHub, Portfolio and Manager agents for Tabish Syed.", deliverable: "Coordinated channel work under Tabish's direction." });
  out.push({ ...refCommon, uid: "manager:reference", name: "Manager", kind: "manager", role: "Monitors the other agents (reference mode)", purpose: "Watches the reference team for task completion and quality.", deliverable: "Oversight of the six reference agents." });
  for (const ch of ["X", "Instagram", "LinkedIn", "GitHub", "Portfolio"]) {
    out.push({ ...refCommon, uid: `channel:${ch.toLowerCase()}`, name: `${ch} Agent`, kind: "channel", channel: ch, role: `${ch} agent (reference mode)`, purpose: `${ch} content and channel work for Tabish Syed's portfolio presence.`, deliverable: `${ch} output, coordinated by Robert.` });
  }
  return out;
}

export const PROFILES: AgentProfileInfo[] = buildProfiles();
export const profileByUid = (uid: string): AgentProfileInfo | undefined => PROFILES.find((p) => p.uid === uid);

export function searchProfiles(q: string): AgentProfileInfo[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  return PROFILES.filter((p) => {
    const d = p.dept;
    const hay = [p.uid, p.name, p.role, p.purpose, p.deptId ?? "", d?.workflow ?? "", d?.metric ?? "", p.division ?? ""].join(" ").toLowerCase();
    return hay.includes(s);
  }).slice(0, 12);
}

export { sampleRecord };
