"use client";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { DEPARTMENTS, RETAILER_IDS, defaultAssumptions, type DeptAssumptions, type Department } from "./data";
import { DEFAULT_RATES, type GlobalRates } from "./economics";

export interface Profile {
  preset: "retailer" | "custom" | "enterprise";
  name: string;
  annualRevenue: number;
  currency: string;
  employees: number;
  hourlyCost: number;
  paidHoursPerFTE: number;
  reportingFrequency: string;
  systems: string;
}

export interface LabEvent { id: string; time: string; label: string; detail: string; kind: "Observed" | "Derived" | "Assumed" | "Projected" | "Decision" | "Exception"; }

interface LabState {
  profile: Profile;
  enterpriseProfile: Profile;
  customProfile: Profile;
  rates: GlobalRates;
  enabledIds: string[];
  overrides: Record<string, DeptAssumptions>;
  savedIds: string[];
  compareIds: string[];
  ownerDecision: string;
  robertDecision: string;
  cashCategory: "reassign" | "contractor" | "vacancy";
  contractorHours: number;
  vacancyPayroll: number;
  cashConfirmed: boolean;
  events: LabEvent[];
  briefVersion: number;
  lastExportAt: string;
  setProfile: (p: Partial<Profile>) => void;
  setPreset: (preset: Profile["preset"]) => void;
  setRates: (r: Partial<GlobalRates>) => void;
  toggleEnabled: (id: string) => void;
  setEnabled: (ids: string[]) => void;
  getAssumptions: (d: Department) => DeptAssumptions;
  setAssumptions: (id: string, a: DeptAssumptions) => void;
  toggleSaved: (id: string) => void;
  toggleCompare: (id: string) => void;
  setOwnerDecision: (v: string) => void;
  setRobertDecision: (v: string) => void;
  setCashCategory: (v: LabState["cashCategory"]) => void;
  setContractorHours: (v: number) => void;
  setVacancyPayroll: (v: number) => void;
  setCashConfirmed: (v: boolean) => void;
  logEvent: (label: string, detail: string, kind?: LabEvent["kind"]) => void;
  bumpBrief: () => void;
  resetAll: () => void;
}

const Ctx = createContext<LabState | null>(null);
const KEY = "ai-lab-v1";

const defaultProfile: Profile = { preset: "retailer", name: "Illustrative $1M retailer", annualRevenue: 1000000, currency: "USD", employees: 10, hourlyCost: 30, paidHoursPerFTE: 160, reportingFrequency: "Monthly", systems: "Accounting package, ad platform, e-commerce store, email / CRM (fictional)" };
const enterpriseProfileDefault: Profile = { ...defaultProfile, preset: "enterprise", name: "50-department organisation (enterprise reporting preset)", annualRevenue: 50000000, currency: "USD", employees: 1200, reportingFrequency: "Monthly cycle" };
const customProfileDefault: Profile = { ...defaultProfile, preset: "custom", name: "My company (custom scenario)", annualRevenue: 1000000, employees: 10 };

function load(): Partial<LabState> & Record<string, unknown> {
  try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : {}; } catch { return {}; }
}

export function LabProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [profile, setProfileState] = useState<Profile>(defaultProfile);
  const [retailerProfile, setRetailerProfile] = useState<Profile>(defaultProfile);
  const [enterpriseProfile, setEnterpriseProfile] = useState<Profile>(enterpriseProfileDefault);
  const [customProfile, setCustomProfile] = useState<Profile>(customProfileDefault);
  const [rates, setRatesState] = useState<GlobalRates>(DEFAULT_RATES);
  const [enabledIds, setEnabledIds] = useState<string[]>([...RETAILER_IDS]);
  const [overrides, setOverrides] = useState<Record<string, DeptAssumptions>>({});
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [ownerDecision, setOwnerDecision] = useState("");
  const [robertDecision, setRobertDecision] = useState("");
  const [cashCategory, setCashCategory] = useState<LabState["cashCategory"]>("reassign");
  const [contractorHours, setContractorHours] = useState(40);
  const [vacancyPayroll, setVacancyPayroll] = useState(4800);
  const [cashConfirmed, setCashConfirmed] = useState(false);
  const [events, setEvents] = useState<LabEvent[]>([
    { id: "ev-0", time: "09:00", label: "Simulation loaded", detail: "Fictional $1M retailer preset with 10 enabled workflows. Sample amounts are distinct from measured outcomes.", kind: "Assumed" },
  ]);
  const [briefVersion, setBriefVersion] = useState(1);
  const [lastExportAt, setLastExportAt] = useState("");

  useEffect(() => {
    const s = load();
    if (s.profile) setProfileState(s.profile as Profile);
    if (s.retailerProfile) setRetailerProfile(s.retailerProfile as Profile);
    if (s.enterpriseProfile) setEnterpriseProfile(s.enterpriseProfile as Profile);
    if (s.customProfile) setCustomProfile(s.customProfile as Profile);
    if (s.rates) setRatesState(s.rates as GlobalRates);
    if (Array.isArray(s.enabledIds)) setEnabledIds(s.enabledIds as string[]);
    if (s.overrides) setOverrides(s.overrides as Record<string, DeptAssumptions>);
    if (Array.isArray(s.savedIds)) setSavedIds(s.savedIds as string[]);
    if (Array.isArray(s.compareIds)) setCompareIds(s.compareIds as string[]);
    if (typeof s.ownerDecision === "string") setOwnerDecision(s.ownerDecision);
    if (typeof s.robertDecision === "string") setRobertDecision(s.robertDecision);
    if (s.cashCategory) setCashCategory(s.cashCategory as LabState["cashCategory"]);
    if (typeof s.contractorHours === "number") setContractorHours(s.contractorHours);
    if (typeof s.vacancyPayroll === "number") setVacancyPayroll(s.vacancyPayroll);
    if (Array.isArray(s.events) && s.events.length) setEvents(s.events as LabEvent[]);
    if (typeof s.briefVersion === "number") setBriefVersion(s.briefVersion);
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready) return;
    const data = { profile, retailerProfile, enterpriseProfile, customProfile, rates, enabledIds, overrides, savedIds, compareIds, ownerDecision, robertDecision, cashCategory, contractorHours, vacancyPayroll, events: events.slice(0, 60), briefVersion };
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* private mode */ }
  }, [ready, profile, retailerProfile, enterpriseProfile, customProfile, rates, enabledIds, overrides, savedIds, compareIds, ownerDecision, robertDecision, cashCategory, contractorHours, vacancyPayroll, events, briefVersion]);

  const logEvent = (label: string, detail: string, kind: LabEvent["kind"] = "Decision") => {
    setEvents((prev) => [{ id: `ev-${Date.now()}`, time: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }), label, detail, kind }, ...prev].slice(0, 60));
    setBriefVersion((v) => v + 1);
  };

  const setProfile = (p: Partial<Profile>) => {
    setProfileState((cur) => ({ ...cur, ...p }));
  };

  const value: LabState = useMemo(() => ({
    profile, enterpriseProfile, customProfile, rates, enabledIds, overrides, savedIds, compareIds,
    ownerDecision, robertDecision, cashCategory, contractorHours, vacancyPayroll, cashConfirmed, events, briefVersion, lastExportAt,
    setProfile,
    setPreset: (preset) => {
      if (preset === profile.preset) return;
      // Save the active profile into its own bucket, then load the target bucket.
      // Retailer, custom and enterprise state are fully independent.
      if (profile.preset === "enterprise") setEnterpriseProfile(profile);
      else if (profile.preset === "custom") setCustomProfile(profile);
      else setRetailerProfile(profile);
      if (preset === "enterprise") setProfileState(enterpriseProfile);
      else if (preset === "custom") setProfileState(customProfile);
      else setProfileState(retailerProfile);
    },
    setRates: (r) => setRatesState((cur) => ({ ...cur, ...r })),
    toggleEnabled: (id) => { setEnabledIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]); logEvent(`Workflow ${enabledIds.includes(id) ? "removed from" : "added to"} scenario`, `${id} ${enabledIds.includes(id) ? "removed — its costs leave the calculator and brief." : "enabled — its costs now count in the calculator and brief."}`); },
    setEnabled: (ids) => setEnabledIds(ids),
    getAssumptions: (d) => overrides[d.id] ?? defaultAssumptions(d),
    setAssumptions: (id, a) => setOverrides((prev) => ({ ...prev, [id]: a })),
    toggleSaved: (id) => setSavedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]),
    toggleCompare: (id) => setCompareIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : prev.length >= 3 ? prev : [...prev, id]),
    setOwnerDecision, setRobertDecision, setCashCategory, setContractorHours, setVacancyPayroll, setCashConfirmed,
    logEvent,
    bumpBrief: () => { setBriefVersion((v) => v + 1); setLastExportAt(new Date().toISOString()); },
    resetAll: () => { try { localStorage.removeItem(KEY); } catch { /* noop */ } window.location.reload(); },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [profile, retailerProfile, enterpriseProfile, customProfile, rates, enabledIds, overrides, savedIds, compareIds, ownerDecision, robertDecision, cashCategory, contractorHours, vacancyPayroll, cashConfirmed, events, briefVersion, lastExportAt]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLab(): LabState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useLab outside provider");
  return ctx;
}

export const enabledDepts = (ids: string[]): Department[] => DEPARTMENTS.filter((d) => ids.includes(d.id));
