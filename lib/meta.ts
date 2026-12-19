/* Shared Meta Ads scenario maths — single source for the tour, the studio and the brief.
   Fictional single month. Platform figures are claims to reconcile, never causal forecasts. */
export interface MetaInputs {
  spend: number;
  spendIncreasePct: number;
  availableUnits: number;
  expectedUnits: number;
}

export const META_DEFAULTS: MetaInputs = { spend: 4000, spendIncreasePct: 20, availableUnits: 12, expectedUnits: 10 };

export function computeMeta(inp: MetaInputs) {
  const spend = Math.max(1, inp.spend || 1);
  const impressions = 200000, clicks = 4000, matched = 100, firstTime = 80;
  const platformSales = 12000, returns = 2000, variable = 6500;
  const netSales = platformSales - returns;
  const preAdMargin = 0.35;
  const ctr = (clicks / impressions) * 100;
  const cpc = spend / clicks;
  const ctor = (matched / clicks) * 100;
  const cpo = spend / matched;
  const acq = spend / firstTime;
  const roasP = platformSales / spend;
  const roasN = netSales / spend;
  const contribBefore = netSales - variable;
  const contribAfter = contribBefore - spend;
  const beROAS = 1 / preAdMargin;
  const extraSpend = (spend * inp.spendIncreasePct) / 100;
  const extraNet = extraSpend * (netSales / spend);
  const extraContrib = extraNet * preAdMargin;
  const extraLoss = extraContrib - extraSpend; // modelled incremental estimate, shown separately — never added to contribAfter as "savings"
  const headroom = inp.availableUnits - inp.expectedUnits;
  const extraOrders = Math.round(matched * (inp.spendIncreasePct / 100));
  const shortfall = Math.max(0, extraOrders - headroom);
  return {
    impressions, clicks, matched, firstTime, platformSales, returns, variable, netSales,
    ctr, cpc, ctor, cpo, acq, roasP, roasN, contribBefore, contribAfter, beROAS,
    extraSpend, extraNet, extraContrib, extraLoss, headroom, extraOrders, shortfall, preAdMargin,
  };
}

export type MetaCalc = ReturnType<typeof computeMeta>;

/** Robert's recommendation from the evidence currently switched on. */
export function metaRecommendation(calc: MetaCalc, stockVisible: boolean, financeVisible: boolean): string {
  if (stockVisible && calc.shortfall > 0) return `Hold or revise — ${calc.shortfall}-unit stock shortfall`;
  if (financeVisible && calc.contribAfter < 0) return "Hold — contribution after ads is negative";
  if (!stockVisible && !financeVisible) return "Increase (platform evidence only — stock & finance not yet checked)";
  return "Increase is defensible on the visible evidence";
}
