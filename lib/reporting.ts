/* Pure reporting-ledger logic. No UI, no imports — deterministic and unit-aware.
   Invariants this module enforces:
   - A record has ONE authoritative value (in its own metric unit). A conflicting
     submission never overwrites it; it is stored separately as disputedValue.
   - At most one active dispute per record. A second conflict attempt is rejected.
   - Resolving a dispute restores the authoritative value exactly (evidence-based),
     never "current value minus a delta" — so repeated conflicts cannot drift totals.
   - Every accepted submission is appended as a new revision; history is never overwritten.
   - Submission is idempotent: a processed idempotency key is rejected with no state change.
   - Finalisation is blocked by any missing, pending or disputed record.
*/

export interface DeptLike { id: string; metric: string; unit: string; }

export type SubStatus = "pending" | "submitted" | "missing" | "disputed" | "revised" | "approved";

export interface RevisionEntry {
  seq: number;
  revision: number;
  kind: "created" | "submitted" | "withheld" | "conflict" | "resolved" | "restored" | "approved" | "duplicate-rejected";
  value: number;
  unit: string;
  note: string;
  idempotencyKey: string;
  timestamp: string;
}

export interface SubmissionRecord {
  id: string;
  metric: string;
  unit: string;
  authoritativeValue: number;
  disputedValue: number | null;
  status: SubStatus;
  revision: number;
  history: RevisionEntry[];
  processedKeys: string[];
  note: string;
  updatedAt: string;
}

function hash01(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  const x = Math.sin(h >>> 0) * 10000;
  return x - Math.floor(x);
}

const r2 = (n: number) => Math.round(n * 100) / 100;
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Deterministic, unit-appropriate fictional sample value for a department metric.
 *  Percentages stay percentages, hours stay hours — nothing is dressed up as USD. */
export function sampleValueFor(dept: DeptLike): number {
  const r = hash01(dept.id + ":" + dept.metric);
  switch (dept.unit) {
    case "Currency (USD)": return Math.round((850 + r * 42000) / 10) * 10;
    case "Currency / unit": return r2(8 + r * 220);
    case "Currency / hour": return r2(65 + r * 480);
    case "%": return r1(3 + r * 44);
    case "Count": return 3 + Math.floor(r * 220);
    case "Hours": return r1(2 + r * 160);
    case "Days": return r1(1.5 + r * 38);
    case "Units": return 5 + Math.floor(r * 900);
    case "Posts / hour": return r1(1 + r * 7);
    case "Meetings / hour": return r2(0.2 + r * 1.8);
    case "Lines / hour": return r1(12 + r * 70);
    default: return r2(r * 100);
  }
}

/** Size of an injected conflicting value, expressed in the department's own unit. */
export function conflictDeltaFor(unit: string): number {
  switch (unit) {
    case "Currency (USD)": return 5000;
    case "Currency / unit": return 6.5;
    case "Currency / hour": return 85;
    case "%": return 4.6;
    case "Count": return 24;
    case "Hours": return 14;
    case "Days": return 3.5;
    case "Units": return 120;
    case "Posts / hour": return 1.4;
    case "Meetings / hour": return 0.3;
    case "Lines / hour": return 9;
    default: return 5;
  }
}

export function formatMetricValue(value: number, unit: string): string {
  if (!Number.isFinite(value)) return "Not available";
  switch (unit) {
    case "%": return `${value.toFixed(1)}%`;
    case "Currency (USD)": return `$${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
    case "Currency / unit": return `$${value.toFixed(2)} / unit`;
    case "Currency / hour": return `$${value.toFixed(2)} / hour`;
    case "Count": return `${Math.round(value)}`;
    case "Units": return `${Math.round(value)} units`;
    case "Hours": return `${value.toFixed(1)} hours`;
    case "Days": return `${value.toFixed(1)} days`;
    case "Posts / hour": return `${value.toFixed(1)} posts/hour`;
    case "Meetings / hour": return `${value.toFixed(2)} meetings/hour`;
    case "Lines / hour": return `${value.toFixed(1)} lines/hour`;
    default: return `${value} ${unit}`;
  }
}

export function deltaLabel(unit: string): string {
  if (unit === "%") return "percentage points";
  if (unit.startsWith("Currency")) return unit === "Currency (USD)" ? "USD" : unit;
  return unit.toLowerCase();
}

function entry(rec: SubmissionRecord, kind: RevisionEntry["kind"], value: number, note: string, key: string, ts: string): RevisionEntry {
  return { seq: rec.history.length + 1, revision: rec.revision, kind, value, unit: rec.unit, note, idempotencyKey: key, timestamp: ts };
}

export function createRecord(dept: DeptLike, cycleId: number, ts: string): SubmissionRecord {
  const value = sampleValueFor(dept);
  const key = `cycle${cycleId}:${dept.id}:created:r1`;
  const rec: SubmissionRecord = {
    id: dept.id, metric: dept.metric, unit: dept.unit,
    authoritativeValue: value, disputedValue: null,
    status: "pending", revision: 1, history: [], processedKeys: [key],
    note: "Created from approved source snapshot (fictional fixture)", updatedAt: ts,
  };
  rec.history.push(entry(rec, "created", value, rec.note, key, ts));
  return rec;
}

export interface ApplyResult { record: SubmissionRecord; accepted: boolean; reason: string; }

/** Idempotent submission: a previously processed key is rejected with NO state change. */
export function applySubmission(rec: SubmissionRecord, value: number, status: SubStatus, note: string, key: string, ts: string): ApplyResult {
  if (rec.processedKeys.includes(key)) {
    return { record: rec, accepted: false, reason: `duplicate key ${key} already processed — rejected, totals unchanged` };
  }
  const next: SubmissionRecord = {
    ...rec, status, note, updatedAt: ts,
    authoritativeValue: value,
    revision: rec.revision + 1,
    processedKeys: [...rec.processedKeys, key],
    history: [...rec.history],
  };
  next.history.push(entry(next, status === "missing" ? "withheld" : "submitted", value, note, key, ts));
  return { record: next, accepted: true, reason: "accepted" };
}

/** Introduce a conflicting value. Rejected (no change) if a dispute is already active. */
export function introduceConflict(rec: SubmissionRecord, cycleId: number, ts: string): ApplyResult {
  if (rec.disputedValue !== null) {
    return { record: rec, accepted: false, reason: `already disputed (${formatMetricValue(rec.disputedValue, rec.unit)} vs authoritative ${formatMetricValue(rec.authoritativeValue, rec.unit)}) — second conflict rejected, values unchanged` };
  }
  if (rec.status === "approved") {
    return { record: rec, accepted: false, reason: "cycle already finalised — approved records cannot be disputed; run a new cycle" };
  }
  const delta = conflictDeltaFor(rec.unit);
  const disputed = r2(rec.authoritativeValue + delta);
  const key = `cycle${cycleId}:${rec.id}:conflict:r${rec.revision + 1}`;
  const next: SubmissionRecord = {
    ...rec, status: "disputed", disputedValue: disputed, revision: rec.revision + 1,
    note: `Conflicting value ${formatMetricValue(disputed, rec.unit)} (+${delta} ${deltaLabel(rec.unit)}) vs authoritative ${formatMetricValue(rec.authoritativeValue, rec.unit)} — routed to accountable reviewer`,
    processedKeys: [...rec.processedKeys, key], updatedAt: ts, history: [...rec.history],
  };
  next.history.push(entry(next, "conflict", disputed, next.note, key, ts));
  return { record: next, accepted: true, reason: "conflict recorded; authoritative value preserved separately" };
}

/** Resolve with evidence: restores the authoritative value EXACTLY and clears the dispute.
 *  Rejected if there is no active dispute. Never arithmetic on the disputed value. */
export function resolveConflict(rec: SubmissionRecord, cycleId: number, ts: string): ApplyResult {
  if (rec.disputedValue === null) {
    return { record: rec, accepted: false, reason: "no active dispute to resolve — rejected, values unchanged" };
  }
  const key = `cycle${cycleId}:${rec.id}:resolved:r${rec.revision + 1}`;
  const next: SubmissionRecord = {
    ...rec, status: "revised", disputedValue: null, revision: rec.revision + 1,
    note: `Resolved with ledger evidence — authoritative value ${formatMetricValue(rec.authoritativeValue, rec.unit)} confirmed; conflicting value discarded`,
    processedKeys: [...rec.processedKeys, key], updatedAt: ts, history: [...rec.history],
  };
  next.history.push(entry(next, "resolved", rec.authoritativeValue, next.note, key, ts));
  return { record: next, accepted: true, reason: "resolved to authoritative value" };
}

/** A withheld (missing) report is submitted late as a new revision. */
export function restoreMissing(rec: SubmissionRecord, cycleId: number, ts: string): ApplyResult {
  if (rec.status !== "missing") {
    return { record: rec, accepted: false, reason: `status is ${rec.status}, not missing — nothing to restore` };
  }
  const key = `cycle${cycleId}:${rec.id}:restored:r${rec.revision + 1}`;
  const next: SubmissionRecord = {
    ...rec, status: "revised", revision: rec.revision + 1,
    note: `Submitted after withholding — authoritative value ${formatMetricValue(rec.authoritativeValue, rec.unit)}`,
    processedKeys: [...rec.processedKeys, key], updatedAt: ts, history: [...rec.history],
  };
  next.history.push(entry(next, "restored", rec.authoritativeValue, next.note, key, ts));
  return { record: next, accepted: true, reason: "restored as new revision" };
}

export function isException(rec: SubmissionRecord): boolean {
  return rec.status === "missing" || rec.status === "disputed" || rec.disputedValue !== null;
}

export function canFinalize(records: SubmissionRecord[]): { ok: boolean; blockers: string[] } {
  const blockers: string[] = [];
  for (const r of records) {
    if (r.disputedValue !== null) blockers.push(`${r.id}: unresolved dispute (authoritative ${formatMetricValue(r.authoritativeValue, r.unit)} vs disputed ${formatMetricValue(r.disputedValue, r.unit)})`);
    else if (r.status === "missing" || r.status === "pending") blockers.push(`${r.id}: ${r.status === "missing" ? "withheld/missing" : "not yet submitted"}`);
    else if (r.status === "disputed") blockers.push(`${r.id}: disputed`);
  }
  return { ok: blockers.length === 0, blockers };
}

export function approveAll(records: SubmissionRecord[], cycleId: number, ts: string): SubmissionRecord[] {
  if (!canFinalize(records).ok) return records;
  return records.map((r) => {
    const key = `cycle${cycleId}:${r.id}:approved:r${r.revision + 1}`;
    const next: SubmissionRecord = { ...r, status: "approved", revision: r.revision + 1, note: "Approved at final assembly; human sign-off still required", processedKeys: [...r.processedKeys, key], updatedAt: ts, history: [...r.history] };
    next.history.push(entry(next, "approved", r.authoritativeValue, next.note, key, ts));
    return next;
  });
}

/** Division rollup: counts + each metric in its OWN unit. There is deliberately
 *  no cross-metric sum — %/hours/counts/currency cannot be added together. */
export function rollupSummary(records: SubmissionRecord[], ids: string[]) {
  const members = records.filter((r) => ids.includes(r.id));
  const valid = members.filter((r) => ["submitted", "revised", "approved"].includes(r.status) && r.disputedValue === null).length;
  return {
    valid, total: members.length,
    metrics: members.map((r) => ({ id: r.id, metric: r.metric, unit: r.unit, value: r.authoritativeValue, formatted: formatMetricValue(r.authoritativeValue, r.unit), disputed: r.disputedValue })),
  };
}

export const csvEscape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
export function toCSV(headers: string[], rows: (string | number)[][]): string {
  return [headers, ...rows].map((r) => r.map(csvEscape).join(",")).join("\r\n");
}
