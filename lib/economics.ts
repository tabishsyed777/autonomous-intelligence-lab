import type { DeptAssumptions, Department } from "./data";
import { defaultAssumptions } from "./data";

export interface GlobalRates {
  hourlyCost: number; // USD loaded
  paidHoursPerFTE: number; // per month
  inputPricePerM: number; // USD per 1M tokens
  outputPricePerM: number;
  monthlyNonModel: number; // hosting + tools + support + other
  oneTimeCost: number;
}

export const DEFAULT_RATES: GlobalRates = {
  hourlyCost: 30,
  paidHoursPerFTE: 160,
  inputPricePerM: 2,
  outputPricePerM: 8,
  monthlyNonModel: 300,
  oneTimeCost: 3000,
};

export function safe(v: number, fallback = 0): number {
  return Number.isFinite(v) ? v : fallback;
}

/** Pure calculation engine. No UI, no model calls. Formulas from the brief, section 8. */
export function deptEconomics(dept: Department, a: DeptAssumptions, rates: GlobalRates, adoptionOverride?: number) {
  const adoption = adoptionOverride !== undefined ? adoptionOverride : safe(a.adoption);
  const eligible = Math.min(1, Math.max(0, safe(a.eligible)));
  const vol = Math.max(0, safe(a.volume));
  const assistedVol = vol * eligible * Math.min(1, Math.max(0, adoption));
  const baselineHours = (vol * safe(a.manualMinutes)) / 60;
  const afterHours =
    ((vol - assistedVol) * safe(a.manualMinutes) +
      assistedVol * (safe(a.reviewMinutes) + safe(a.reworkProb) * safe(a.fixMinutes))) /
      60 +
    Math.max(0, safe(a.supervisionHours));
  const hoursFreed = baselineHours - afterHours;
  const calls = Math.round(assistedVol); // one model call per assisted task
  const inputTokens = calls * Math.max(0, safe(a.inputTokensPerCall));
  const outputTokens = calls * Math.max(0, safe(a.outputTokensPerCall));
  const inputCost = (inputTokens * rates.inputPricePerM) / 1_000_000;
  const outputCost = (outputTokens * rates.outputPricePerM) / 1_000_000;
  return {
    baselineHours,
    afterHours,
    hoursFreed,
    effortReduction: baselineHours > 0 ? hoursFreed / baselineHours : 0,
    assistedVol,
    calls,
    inputTokens,
    outputTokens,
    inputCost,
    outputCost,
    modelCost: inputCost + outputCost,
    valueAtRate: hoursFreed * rates.hourlyCost,
  };
}

export interface ScenarioTotals {
  baselineHours: number;
  afterHours: number;
  hoursFreed: number;
  effortReduction: number;
  calls: number;
  inputTokens: number;
  outputTokens: number;
  modelCost: number;
  monthlyOperating: number;
  deptCount: number;
}

export function scenarioTotals(
  depts: Department[],
  getA: (d: Department) => DeptAssumptions,
  rates: GlobalRates,
  adoptionOverride?: number
): ScenarioTotals {
  let t: ScenarioTotals = { baselineHours: 0, afterHours: 0, hoursFreed: 0, effortReduction: 0, calls: 0, inputTokens: 0, outputTokens: 0, modelCost: 0, monthlyOperating: 0, deptCount: depts.length };
  for (const d of depts) {
    const e = deptEconomics(d, getA(d), rates, adoptionOverride);
    t.baselineHours += e.baselineHours;
    t.afterHours += e.afterHours;
    t.hoursFreed += e.hoursFreed;
    t.calls += e.calls;
    t.inputTokens += e.inputTokens;
    t.outputTokens += e.outputTokens;
    t.modelCost += e.modelCost;
  }
  t.monthlyOperating = t.modelCost + (depts.length ? rates.monthlyNonModel : 0);
  t.effortReduction = t.baselineHours > 0 ? t.hoursFreed / t.baselineHours : 0;
  return t;
}

/** ROBERT/Manager/reporting overhead is included inside workflow totals above (supervision + calls),
 *  so it is never added a second time here. */
export function cashScenario(monthlyRemoved: number, rates: GlobalRates, modelCost: number) {
  const operating = modelCost + rates.monthlyNonModel;
  const monthlyNet = monthlyRemoved - operating;
  const firstYear = monthlyNet * 12 - rates.oneTimeCost;
  let paybackMonth: number | null = null;
  let cum = -rates.oneTimeCost;
  for (let m = 1; m <= 24; m++) {
    cum += monthlyNet;
    if (cum >= 0) { paybackMonth = m; break; }
  }
  return { operating, monthlyNet, firstYear, paybackMonth };
}

export const fmtUSD = (v: number, cents = true) =>
  (Number.isFinite(v) ? v : 0).toLocaleString("en-US", {
    style: "currency", currency: "USD", minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0,
  });
export const fmtNum = (v: number, dp = 0) =>
  Number.isFinite(v) ? v.toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp }) : "Not available";
export const fmtPct = (v: number, dp = 2) => (Number.isFinite(v) ? `${(v * 100).toFixed(dp)}%` : "Not available");
export const fmtTokensM = (v: number) => `${(v / 1_000_000).toFixed(2)}M`;

export { defaultAssumptions };
