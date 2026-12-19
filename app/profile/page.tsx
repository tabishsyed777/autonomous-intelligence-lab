"use client";
import React from "react";
import Link from "next/link";
import { useLab } from "@/lib/store";
import { DEPARTMENTS, RETAILER_IDS } from "@/lib/data";
import { NumInput, Field } from "@/components/ui";

export default function ProfilePage() {
  const lab = useLab();
  const p = lab.profile;
  const restore = () => {
    if (p.preset === "enterprise") lab.setProfile({ name: "50-department organisation (enterprise reporting preset)", annualRevenue: 50000000, employees: 1200, hourlyCost: 30, paidHoursPerFTE: 160, reportingFrequency: "Monthly cycle", currency: "USD" });
    else if (p.preset === "custom") lab.setProfile({ name: "My company (custom scenario)", annualRevenue: 1000000, employees: 10, hourlyCost: 30, paidHoursPerFTE: 160, reportingFrequency: "Monthly", currency: "USD" });
    else lab.setProfile({ name: "Illustrative $1M retailer", annualRevenue: 1000000, employees: 10, hourlyCost: 30, paidHoursPerFTE: 160, reportingFrequency: "Monthly", currency: "USD", systems: "Accounting package, ad platform, e-commerce store, email / CRM (fictional)" });
    lab.logEvent("Profile restored to defaults", "Business profile reset to the fictional preset values.", "Assumed");
  };

  return (
    <>
      <p className="eyebrow">Business profile · Illustrative simulation</p>
      <h1>Your company, in numbers you control</h1>
      <p className="lead">A $1M top line alone cannot determine salaries, profits or automation potential. Set the figures that describe <em>your</em> business — everything else recalculates. Values stay in your browser (local state only, fictional or aggregate values).</p>
      <p className="small muted">Presets keep independent state: retailer, custom company and enterprise reporting never overwrite each other, and enterprise expenses are never applied to the retailer.</p>

      <div className="tabs" role="tablist" aria-label="Preset">
        {(["retailer", "custom", "enterprise"] as const).map((preset) => (
          <button key={preset} type="button" className="tab-btn" role="tab" aria-selected={p.preset === preset} onClick={() => lab.setPreset(preset)}>
            {preset === "retailer" ? "🏪 $1M retailer" : preset === "custom" ? "✎ Custom company" : "🏢 50-department enterprise"}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="form-grid">
          <Field label="Company / preset name"><input type="text" value={p.name} onChange={(e) => lab.setProfile({ name: e.target.value })} aria-label="Company name" /></Field>
          <Field label="Annual revenue" hint="Net revenue for the year, in the currency below."><NumInput value={p.annualRevenue} step={10000} ariaLabel="Annual revenue" onChange={(v) => lab.setProfile({ annualRevenue: v })} /></Field>
          <Field label="Currency" hint="USD by default. Changing currency needs a matching set of prices or explicit conversion rates — this lab keeps USD for its fictional prices.">
            <select value={p.currency} onChange={(e) => lab.setProfile({ currency: e.target.value })} aria-label="Currency">
              <option>USD</option><option>EUR</option><option>GBP</option><option>INR</option>
            </select>
          </Field>
          <Field label="Employees (headcount)" hint="One person can own multiple functions in the retailer preset."><NumInput value={p.employees} ariaLabel="Employees" onChange={(v) => lab.setProfile({ employees: Math.max(0, Math.round(v)) })} /></Field>
          <Field label="Average loaded hourly cost ($)" hint="Salary + employer costs ÷ paid hours. The retailer illustration uses $30."><NumInput value={lab.rates.hourlyCost} onChange={(v) => lab.setRates({ hourlyCost: v })} ariaLabel="Loaded hourly cost" /></Field>
          <Field label="Paid hours per FTE / month" hint="160 in the illustration."><NumInput value={p.paidHoursPerFTE} onChange={(v) => lab.setProfile({ paidHoursPerFTE: v })} ariaLabel="Paid hours per FTE" /></Field>
          <Field label="Reporting frequency">
            <select value={p.reportingFrequency} onChange={(e) => lab.setProfile({ reportingFrequency: e.target.value })} aria-label="Reporting frequency">
              <option>Weekly</option><option>Monthly</option><option>Monthly cycle</option><option>Quarterly</option>
            </select>
          </Field>
          <Field label="Existing systems (fictional in this lab)"><input type="text" value={p.systems} onChange={(e) => lab.setProfile({ systems: e.target.value })} aria-label="Existing systems" /></Field>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
          <button type="button" className="btn" onClick={restore}>Restore defaults</button>
          <Link href="/calculator" className="btn btn-primary">See the effect in the calculator</Link>
          <Link href="/demo?step=0" className="btn btn-ghost">Back to guided demo, scene 1</Link>
        </div>
      </div>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Functions in this company</h2>
        <p className="small">Add or remove functions for a custom scenario. Removing a function removes its costs from the calculator and brief — reading a department page never enables its costs.</p>
        <div className="grid3">
          {DEPARTMENTS.map((d) => (
            <label key={d.id} className="checkline">
              <input type="checkbox" checked={lab.enabledIds.includes(d.id)} onChange={() => lab.toggleEnabled(d.id)} aria-label={`Include ${d.name} in scenario`} />
              <span><strong>{d.id}</strong> {d.name} {RETAILER_IDS.includes(d.id) ? <span className="pill pill-submitted">Retailer</span> : null}<br /><span className="small muted">{d.workflow}</span></span>
            </label>
          ))}
        </div>
        <p className="small" style={{ marginTop: 12 }}>
          <button type="button" className="btn btn-small" onClick={() => lab.setEnabled([...RETAILER_IDS])}>Retailer preset (10 functions)</button>{" "}
          <button type="button" className="btn btn-small" onClick={() => lab.setEnabled(DEPARTMENTS.map((d) => d.id))}>All 50 departments</button>{" "}
          <button type="button" className="btn btn-small" onClick={() => lab.setEnabled([])}>Clear all</button>
        </p>
        <p className="small muted">Shared staff: departments share the same people on payroll. {p.employees} employees cover {lab.enabledIds.length} selected functions — time freed is capacity shared by those people, not new headcount, and this lab never recommends specific employees for removal.</p>
      </section>
    </>
  );
}
