// Regression test for the reporting ledger. Run: npm run verify:reporting
// Reproduces the reported defect: conflict introduced twice, resolve once,
// finalise — the authoritative value must be unchanged and finalisable only
// with zero unresolved disputes.
import { createRecord, introduceConflict, resolveConflict, applySubmission, restoreMissing, canFinalize, approveAll, sampleValueFor, formatMetricValue } from "../lib/reporting.ts";
import { DEPARTMENTS } from "../lib/data.ts";

let pass = 0, fail = 0;
const check = (name, cond, extra = "") => { if (cond) { pass++; console.log(`  PASS ${name}`); } else { fail++; console.log(`  FAIL ${name} ${extra}`); } };
const ts = "2026-12-19T09:00:00Z";

// --- Reviewer reproduction (financial record) ---
const fin = DEPARTMENTS.find((d) => d.id === "D01");
let rec = createRecord(fin, 1, ts);
rec = { ...rec, authoritativeValue: 2096 }; // the reviewer's original record
const original = rec.authoritativeValue;
rec = applySubmission(rec, original, "submitted", "validated", "cycle1:D01:submit:r1", ts).record;

const c1 = introduceConflict(rec, 1, ts);
check("first conflict accepted", c1.accepted && c1.record.disputedValue === original + 5000, JSON.stringify(c1.record.disputedValue));
check("authoritative preserved during dispute", c1.record.authoritativeValue === original);
const c2 = introduceConflict(c1.record, 1, ts);
check("second conflict REJECTED (no drift)", !c2.accepted && c2.record.disputedValue === original + 5000 && c2.record.authoritativeValue === original);
check("canFinalize blocked while disputed", !canFinalize([c2.record]).ok);

const res = resolveConflict(c2.record, 1, ts);
check("resolve accepted", res.accepted);
check("resolved value == original $2,096 (not $7,096)", res.record.authoritativeValue === 2096 && res.record.disputedValue === null, `got ${res.record.authoritativeValue}`);
check("resolve without dispute rejected", !resolveConflict(res.record, 1, ts).accepted);
check("canFinalize open after resolution", canFinalize([res.record]).ok);
check("revision history kept (created, submitted, conflict, resolved)", res.record.history.map((h) => h.kind).join(",") === "created,submitted,conflict,resolved", res.record.history.map((h) => h.kind).join(","));

// --- Idempotency ---
const dup = applySubmission(res.record, 999999, "submitted", "retry", "cycle1:D01:submit:r1", ts);
check("duplicate idempotency key rejected, no change", !dup.accepted && dup.record === res.record);

// --- Full 50 cycle ---
let all = DEPARTMENTS.map((d) => createRecord(d, 1, ts));
all = all.map((r) => r.id === "D23" ? applySubmission(r, r.authoritativeValue, "missing", "withheld", `cycle1:${r.id}:withheld`, ts).record
  : applySubmission(r, r.authoritativeValue, "submitted", "validated", `cycle1:${r.id}:submit:r1`, ts).record);
check("49/50 with D23 withheld blocks final", !canFinalize(all).ok && canFinalize(all).blockers.join(" ").includes("D23"));
let d09 = all.find((r) => r.id === "D09");
const before = d09.authoritativeValue;
d09 = introduceConflict(d09, 1, ts).record;
d09 = introduceConflict(d09, 1, ts).record; // again — must not drift
all = all.map((r) => r.id === "D09" ? d09 : r);
all = all.map((r) => r.id === "D09" ? resolveConflict(r, 1, ts).record : r);
all = all.map((r) => r.id === "D23" ? restoreMissing(r, 1, ts).record : r);
const d09After = all.find((r) => r.id === "D09");
check("D09 authoritative unchanged after double-conflict + resolve", d09After.authoritativeValue === before);
check("50/50 finalisable", canFinalize(all).ok, canFinalize(all).blockers.join(";"));
const approved = approveAll(all, 1, ts);
check("approveAll marks all approved, values intact", approved.every((r) => r.status === "approved") && approved.find((r) => r.id === "D09").authoritativeValue === before);
check("conflict on approved record rejected", !introduceConflict(approved[0], 1, ts).accepted);

// --- Unit awareness: no USD dressing for %/hours/counts ---
const pct = DEPARTMENTS.find((d) => d.unit === "%");
const pctVal = sampleValueFor(pct);
check("percentage metric stays a percentage", pctVal > 0 && pctVal <= 47 && formatMetricValue(pctVal, "%").endsWith("%"), formatMetricValue(pctVal, "%"));
const hrs = DEPARTMENTS.find((d) => d.unit === "Hours");
check("hours metric formatted as hours", formatMetricValue(sampleValueFor(hrs), "Hours").includes("hours"));
const money = DEPARTMENTS.find((d) => d.unit === "Currency (USD)");
check("currency metric formatted as USD", formatMetricValue(sampleValueFor(money), "Currency (USD)").startsWith("$"));
check("every department gets a finite unit-appropriate sample", DEPARTMENTS.every((d) => Number.isFinite(sampleValueFor(d)) && sampleValueFor(d) > 0));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
