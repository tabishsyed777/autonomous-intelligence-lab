"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useLab } from "@/lib/store";
import { META_DEFAULTS, computeMeta, metaRecommendation } from "@/lib/meta";
import { fmtUSD, fmtNum } from "@/lib/economics";
import { loadPrefs, savePrefs, PREFS_EVENT, prefersReducedMotion, type UiPrefs } from "@/lib/prefs";
import { playEntryChord, playHandoff, playResolution, setSoundEnabled } from "@/lib/sound";
import Hierarchy from "./Hierarchy";
import RobotArt from "./RobotArt";


import { useProfileSheet } from "./ProfileSheet";
import { NumInput } from "./ui";

const SCENES = [
  { id: "robert", num: "01 / 06", agentUid: "robert:business", kind: "robert" as const, accent: "#0064E0", engraved: "ROBERT", caption: "Robert coordinates — specialists bring independent facts; the owner decides." },
  { id: "meta-ads", num: "02 / 06", agentUid: "dept:D12", kind: "specialist" as const, accent: "#0064E0", engraved: "D12", caption: "D12 Meta Ads reports what the platform claims. Attribution is a claim to reconcile, not proof." },
  { id: "inventory", num: "03 / 06", agentUid: "dept:D32", kind: "specialist" as const, accent: "#0284C7", engraved: "D32", caption: "D32 Inventory reserves committed stock before promotions — here, only two units are free." },
  { id: "finance", num: "04 / 06", agentUid: "dept:D01", kind: "specialist" as const, accent: "#0F8A5F", engraved: "D01", caption: "D01 Financial control reconciles sales to costs. The campaign loses $500 after ads on these figures." },
  { id: "manager", num: "05 / 06", agentUid: "manager:business", kind: "manager" as const, accent: "#5B4BBE", engraved: "MANAGER", caption: "Manager checks the evidence independently and blocks approval while critical flags remain." },
  { id: "reporting", num: "06 / 06", agentUid: "reporting:business", kind: "reporting" as const, accent: "#4B5C6B", engraved: "REPORTING", caption: "Reporting assembles the brief from validated totals. Robert presents it; the owner signs off." },
] as const;

const CONTEXTUAL = [
  { label: "Open the Meta Ads studio →", href: "/meta-ads" },
  { label: "Continue in the studio →", href: "/meta-ads" },
  { label: "D32 Inventory evidence →", href: "/explore/D32" },
  { label: "D01 finance evidence →", href: "/explore/D01" },
  { label: "Evidence & controls →", href: "/evidence" },
  { label: "Open owner brief →", href: "/brief" },
];

export default function Tour({ skipEntry = false, initialStep = 0 }: { skipEntry?: boolean; initialStep?: number }) {
  const lab = useLab();
  const { openProfile } = useProfileSheet();
  const [prefs, setPrefsState] = useState<UiPrefs>({ sound: false, motionPaused: false, entered: false, textMode: false });
  const [leaving, setLeaving] = useState(false);
  const [active, setActive] = useState(Math.min(5, Math.max(0, initialStep)));
  const [spend, setSpend] = useState(META_DEFAULTS.spend);
  const [increasePct, setIncreasePct] = useState(META_DEFAULTS.spendIncreasePct);
  const [available, setAvailable] = useState(META_DEFAULTS.availableUnits);
  const [expected, setExpected] = useState(META_DEFAULTS.expectedUnits);
  const [choice, setChoice] = useState("");
  const [stockResolvedNote, setStockResolvedNote] = useState("");
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const firstRender = useRef(true);
  const recSavedFor = useRef("");

  useEffect(() => {
    const apply = (p: UiPrefs) => { setPrefsState(p); setSoundEnabled(p.sound); };
    apply(loadPrefs());
    const on = (e: Event) => apply((e as CustomEvent<UiPrefs>).detail);
    window.addEventListener(PREFS_EVENT, on);
    return () => window.removeEventListener(PREFS_EVENT, on);
  }, []);

  const [started, start] = useState(false);
  const entered = skipEntry || started;
  const motionOff = prefs.motionPaused || prefersReducedMotion();

  const calc = useMemo(() => computeMeta({ spend, spendIncreasePct: increasePct, availableUnits: available, expectedUnits: expected }), [spend, increasePct, available, expected]);
  const recommendation = metaRecommendation(calc, true, true);
  const firstChoice = choice || lab.ownerDecision;

  useEffect(() => {
    if (!entered || initialStep <= 0) return;
    const idx = Math.min(5, Math.max(0, initialStep));
    setActive(idx);
    const timers = [60, 300, 700].map((ms) => setTimeout(() => {
      sectionRefs.current[idx]?.scrollIntoView({ behavior: "auto", block: "start" });
    }, ms));
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entered, initialStep]);

  useEffect(() => {
    if (!entered) return;
    const obs = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (en.isIntersecting) {
          const idx = Number((en.target as HTMLElement).dataset.index);
          setActive((prev) => {
            if (prev !== idx && !firstRender.current) {
              if (idx === 5) playResolution(); else playHandoff();
            }
            return idx;
          });
        }
      }
    }, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
    sectionRefs.current.forEach((el) => el && obs.observe(el));
    firstRender.current = false;
    return () => obs.disconnect();
  }, [entered]);

  useEffect(() => {
    if (active === 5 && recSavedFor.current !== recommendation) {
      recSavedFor.current = recommendation;
      lab.setRobertDecision(recommendation);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, recommendation]);

  const goTo = useCallback((i: number) => {
    const idx = Math.max(0, Math.min(5, i));
    setActive(idx);
    sectionRefs.current[idx]?.scrollIntoView({ behavior: motionOff ? "auto" : "smooth", block: "start" });
  }, [motionOff]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!entered) return;
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (document.querySelector(".profile-sheet")) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); goTo(active + 1); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); goTo(active - 1); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [entered, active, goTo]);

  const enter = (mode: "silent" | "sound" | "text") => {
    const patch: Partial<UiPrefs> = { entered: true, textMode: mode === "text", sound: mode === "sound" ? true : prefs.sound };
    // CodePen choreography: the inset entry frame expands to full (0.8s, pen ease),
    // then lifts away as the tour arrives. Reduced-motion/text entry is instant.
    if (motionOff || mode === "text") {
      start(true); window.scrollTo({top:0,behavior:"instant"}); savePrefs(patch);
      if (mode === "sound") setTimeout(() => playEntryChord(), 30);
      return;
    }
    setLeaving(true);
    setTimeout(() => {
      start(true); window.scrollTo({top:0,behavior:"instant"}); savePrefs(patch);
      setLeaving(false);
      if (mode === "sound") playEntryChord();
    }, 450);
  };

  const choose = (v: string) => {
    setChoice(v);
    if (!lab.ownerDecision) {
      lab.setOwnerDecision(v);
      lab.logEvent("Tour opening answer saved", `Owner's first answer: ${v} (kept for comparison in scene 6).`, "Decision");
    }
  };

  const resolveStock = () => {
    const needed = calc.shortfall;
    setAvailable((a) => a + needed);
    setStockResolvedNote(`Stock resolved by reserving ${needed} additional unit(s) in this scenario (available now ${available + needed}). The margin flag below remains — it is a separate, independent check.`);
    lab.logEvent("Stock flag addressed in tour scenario", `Reserved ${needed} units in the fictional example. Contribution flag unchanged.`, "Derived");
  };

  if (!entered) {
    return (
      <section className={`frontTree${leaving ? " entering" : ""}`} aria-label="Entry">
        <div className="treeHero">
        <div className="pitch">
          <p className="eyebrow">The $1M Business Lab</p>
          <h1>One decision.<br/><span>Fifty specialists.</span></h1>
          <p className="support">Would you spend another $800 on ads? Follow the evidence from marketing, inventory and finance before you decide.</p>
        </div>
        <div className="entryFoot">
        <div className="entry-actions">
          <button type="button" className="btn btn-primary" onClick={() => enter("silent")}>Start the tour <span aria-hidden="true">→</span></button>
          <Link href="/map" className="btn">Explore agents</Link>
        </div>
        <div className="entryExtras"><button onClick={()=>enter("sound")}>Start with sound</button> · <button onClick={()=>enter("text")}>Read the text version</button></div>
        <p className="entry-disclosure">Fictional $1M retailer · No live transactions</p>
        </div>
        </div>
        <Hierarchy/>
      </section>
    );
  }

  const scene = SCENES[active];
  const unitsShown = Math.min(24, Math.max(0, available));
  const stockBlocked = calc.shortfall > 0;
  const marginBlocked = calc.contribAfter < 0;

  return (
    <>
      <div className="tour-head">
        <p className="eyebrow" style={{ margin: 0 }}>GUIDED TOUR · ILLUSTRATIVE SIMULATION</p>
        <span className="step-num">{scene.num}</span>
        <span className="small muted">Would you spend another {fmtUSD(calc.extraSpend, false)} on this campaign?</span>
      </div>
      <h1 style={{ fontSize: "clamp(30px,4.5vw,48px)", margin: "6px 0 18px" }}>One decision. Fifty specialists.</h1>

      <div className="tour-grid" data-textmode={prefs.textMode ? "true" : undefined}>
        <div className="tour-copy">
          <section ref={(el) => { sectionRefs.current[0] = el; }} data-index={0} id="scene-robert" className="tour-scene" aria-label="Scene 1: Robert">
            <p className="step-num">01 / 06 — ROBERT</p>
            <h2>Would you increase ad spend by {increasePct}%?</h2>
            <p>Current spend <strong>{fmtUSD(spend)}</strong>/month. The proposal adds <strong>{fmtUSD(calc.extraSpend)}</strong>. Your first answer is saved and compared with Robert&apos;s recommendation at the end — the recommendation does not change your answer.</p>
            <div className="form-grid">
              <label className="field"><span className="field-label">Current monthly spend ($)</span><NumInput value={spend} step={100} onChange={setSpend} ariaLabel="Current spend" /></label>
              <label className="field"><span className="field-label">Proposed increase (%)</span><NumInput value={increasePct} onChange={setIncreasePct} ariaLabel="Proposed increase percent" /></label>
            </div>
            <div className="choice-row" role="group" aria-label="Owner decision">
              <button type="button" className="choice-btn" aria-pressed={choice.startsWith("Increase")} onClick={() => choose(`Increase ad spend by ${increasePct}%`)}>Increase<br /><span className="small muted">Spend the extra {fmtUSD(calc.extraSpend, false)}.</span></button>
              <button type="button" className="choice-btn" aria-pressed={choice.startsWith("Hold")} onClick={() => choose("Hold spend")}>Hold<br /><span className="small muted">Keep spend at {fmtUSD(spend, false)}.</span></button>
              <button type="button" className="choice-btn" aria-pressed={choice.startsWith("Need")} onClick={() => choose("Need more evidence")}>Need more evidence<br /><span className="small muted">Show me stock and margin first.</span></button>
            </div>
            {choice && <p className="small">Your answer: <strong>{choice}</strong> — saved. Scroll on: the $800 proposal now travels to the marketing branch.</p>}
            <p className="small muted">Figures are editable and flow through this tour, the Meta Ads studio and the owner brief from one shared calculation.</p>
          </section>

          <section ref={(el) => { sectionRefs.current[1] = el; }} data-index={1} id="scene-meta-ads" className="tour-scene" aria-label="Scene 2: Meta Ads">
            <p className="step-num">02 / 06 — D12 META ADS</p>
            <h2>The platform reports {calc.roasP.toFixed(1)}× return.</h2>
            <p>{fmtUSD(calc.platformSales)} attributed sales ÷ {fmtUSD(spend)} spend = <strong>{calc.roasP.toFixed(1)}× platform ROAS</strong> (200,000 impressions · 4,000 clicks · {calc.matched} matched orders, {calc.firstTime} first-time).</p>
            <details className="evidence-box"><summary>Open the campaign hierarchy — and what attribution means</summary>
              <p><strong>Portfolio → ad account → campaign → ad set → ad.</strong> Objective at campaign level; audience, placement and schedule at ad-set level; creative, copy and destination at ad level. Budget ownership sits at the configured campaign or ad-set level. Platform attribution is a claim to reconcile against matched orders — not proof of incremental sales.</p>
            </details>
            <p>At unchanged economics the proposal implies <strong>{calc.extraOrders} additional orders</strong>. That forecast now meets Inventory.</p>
          </section>

          <section ref={(el) => { sectionRefs.current[2] = el; }} data-index={2} id="scene-inventory" className="tour-scene" aria-label="Scene 3: Inventory">
            <p className="step-num">03 / 06 — D32 INVENTORY</p>
            <h2>Only {Math.max(0, calc.headroom)} units are free.</h2>
            <p>{available} available − {expected} already expected to sell before replenishment = <strong>{calc.headroom} units of headroom</strong>. The plan needs {calc.extraOrders} more units (one per incremental order): an <strong>{calc.shortfall}-unit shortfall</strong>.</p>
            <div className="stock-units" aria-label="Stock units: committed and free">
              {Array.from({ length: unitsShown }, (_, i) => (
                <span key={i} className={`stock-unit ${i < expected ? "committed" : "free"}`} title={i < expected ? "Committed" : "Free"}>{i < expected ? "•" : "○"}</span>
              ))}
              {calc.shortfall > 0 && Array.from({ length: Math.min(18, calc.shortfall) }, (_, i) => (
                <span key={`s${i}`} className="stock-unit" style={{ borderColor: "#C81E1E", color: "#C81E1E", background: "#FEF2F2" }} title="Shortfall">✕</span>
              ))}
            </div>
            <p className="small muted">Dim = committed · cyan ring = free · ✕ = shortfall units the plan cannot fulfil.</p>
            <div className="form-grid">
              <label className="field"><span className="field-label">Units available</span><NumInput value={available} onChange={setAvailable} ariaLabel="Units available" /></label>
              <label className="field"><span className="field-label">Units expected to sell</span><NumInput value={expected} onChange={setExpected} ariaLabel="Units expected" /></label>
            </div>
            <p className="small">Change the stock and watch the shortfall — and later, Manager&apos;s flag — respond. Two illuminated units hold position (the free units) while the order ledger moves forward.</p>
          </section>

          <section ref={(el) => { sectionRefs.current[3] = el; }} data-index={3} id="scene-finance" className="tour-scene" aria-label="Scene 4: Financial control">
            <p className="step-num">04 / 06 — D01 FINANCIAL CONTROL</p>
            <h2>What remains after costs?</h2>
            <div className="table-scroll"><table>
              <tbody>
                <tr><td>Platform-attributed sales</td><td className="num">{fmtUSD(calc.platformSales)}</td></tr>
                <tr><td>Less returns &amp; adjustments</td><td className="num">−{fmtUSD(calc.returns)}</td></tr>
                <tr><td>Reconciled net sales</td><td className="num"><strong>{fmtUSD(calc.netSales)}</strong></td></tr>
                <tr><td>Less variable costs (excl. ads)</td><td className="num">−{fmtUSD(calc.variable)}</td></tr>
                <tr><td>Less ad spend</td><td className="num">−{fmtUSD(spend)}</td></tr>
                <tr><td><strong>Contribution after ads</strong></td><td className="num"><span className="bad"><strong>{fmtUSD(calc.contribAfter)}</strong></span></td></tr>
              </tbody></table></div>
            <p>Break-even net-sales ROAS at a {Math.round(calc.preAdMargin * 100)}% pre-ad margin is ≈{calc.beROAS.toFixed(2)}×; reconciled ROAS is {calc.roasN.toFixed(1)}×.</p>
            <div className="callout"><strong>Separate estimate, not added to the loss above:</strong> at unchanged economics the extra {fmtUSD(calc.extraSpend)} buys {fmtUSD(calc.extraNet)} net sales but only {fmtUSD(calc.extraContrib)} pre-ad contribution — a modelled incremental effect of <strong>{fmtUSD(calc.extraLoss)}</strong> before any stock constraint. The current −$500 and this −$100 potential are shown side by side, never summed as “savings”.</div>
          </section>

          <section ref={(el) => { sectionRefs.current[4] = el; }} data-index={4} id="scene-manager" className="tour-scene" aria-label="Scene 5: Manager">
            <p className="step-num">05 / 06 — MANAGER</p>
            <h2>Which conditions block approval?</h2>
            <p>Manager checks independently of the teams who produced the numbers. Resolve the stock flag alone — the margin flag remains.</p>
            <div className={`flag-card ${stockBlocked ? "blocked" : "clear"}`}>
              <p style={{ margin: 0 }}><strong>{stockBlocked ? "▲ Stock flag — BLOCKING" : "✓ Stock flag — clear"}</strong></p>
              <p className="small">Source: D32 Inventory snapshot ({available} available, {expected} committed, {calc.extraOrders} needed) · Owner: Inventory planner · Next action: {stockBlocked ? "reserve units or revise the proposal" : "none — headroom covers the plan"}</p>
              {stockBlocked && <button type="button" className="btn btn-small btn-primary" onClick={resolveStock}>Resolve stock alone in this scenario</button>}
              {stockResolvedNote && <p className="small">{stockResolvedNote}</p>}
            </div>
            <div className={`flag-card ${marginBlocked ? "blocked" : "clear"}`}>
              <p style={{ margin: 0 }}><strong>{marginBlocked ? "▲ Margin flag — BLOCKING" : "✓ Margin flag — clear"}</strong></p>
              <p className="small">Source: D01 reconciliation (contribution after ads {fmtUSD(calc.contribAfter)}) · Owner: Financial controller · Next action: {marginBlocked ? "hold or revise spend — resolving stock does not clear this flag" : "none"}</p>
            </div>
            <p className="small muted">Sales and costs now align in an evidence strip for review: every flag names its source, owner and next action.</p>
          </section>

          <section ref={(el) => { sectionRefs.current[5] = el; }} data-index={5} id="scene-reporting" className="tour-scene" aria-label="Scene 6: Reporting and Robert">
            <p className="step-num">06 / 06 — REPORTING &amp; ROBERT</p>
            <h2>Hold or revise the increase.</h2>
            <div className="grid2">
              <div className="card" style={{ margin: 0 }}><h3>Your original answer</h3><p><strong>{firstChoice || "Not recorded — go back to scene 01"}</strong></p></div>
              <div className="card" style={{ margin: 0 }}><h3>Robert&apos;s current recommendation</h3><p><strong>{recommendation}</strong></p></div>
            </div>
            <h3>Remaining risks</h3>
            <ul>
              {stockBlocked && <li>Stock shortfall of {calc.shortfall} units against the unconstrained plan.</li>}
              {marginBlocked && <li>Contribution after ads is {fmtUSD(calc.contribAfter)}; the incremental +{increasePct}% is modelled at {fmtUSD(calc.extraLoss)} before stock effects.</li>}
              <li>Platform attribution remains a claim to reconcile; figures are a fictional month, not a causal forecast.</li>
              <li>D50&apos;s leadership action register stays separate from final assembly — this brief is assembled from validated totals only.</li>
            </ul>
            <p><strong>Who can approve:</strong> the budget owner (spend) and the business owner (final sign-off). Robert recommends; Manager blocks while flags remain; no spend has changed.</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" className="btn" onClick={() => goTo(0)}>Change assumptions</button>
              <Link href="/brief" className="btn btn-primary">Open owner brief</Link>
              <Link href="/map" className="btn">Explore the team</Link>
            </div>
          </section>
        </div>

        {!prefs.textMode && (
          <div className="tour-stage" aria-live="polite">
            <div className="stage-card" style={{ ["--stage-accent" as string]: scene.accent }}>
              <svg className="stage-paths" viewBox="0 0 600 60" aria-hidden="true" style={{ width: "100%", height: 44 }}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <path key={i} d={`M300 52 Q ${120 + i * 90} -10 ${60 + i * 120} 46`} fill="none" stroke={i === active % 5 ? scene.accent : "#CBD5E1"} strokeWidth="1.6" strokeDasharray={i === 4 ? "5 5" : undefined} />
                ))}
                <circle cx="300" cy="52" r="5" fill={scene.accent} />
              </svg>
              <button type="button" className="portrait-btn" key={scene.id} onClick={(ev) => openProfile(scene.agentUid, ev.currentTarget)} aria-label={`Open ${scene.engraved} profile (pauses the story)`}>
                {active===0?<span className="robert-lens"><img src={(process.env.NEXT_PUBLIC_BASE_PATH || "") + "/robert.webp"} alt="Robert" width="240" /></span>:<RobotArt kind={scene.kind} accent={scene.accent} engravedId={scene.engraved} division={active === 1 ? "marketing" : active === 2 ? "operations" : active === 3 ? "finance" : undefined} size={240} title={`${scene.engraved} portrait`} />}
              </button>
              <p className="step-num" style={{ margin: "4px 0 0" }}>{scene.num} — {scene.engraved}</p>
              <p className="stage-caption">{scene.caption} <span className="muted">(Select the portrait for the full profile.)</span></p>
              <p className="small muted" style={{ marginTop: 6 }}>{fmtUSD(spend, false)} spend · +{fmtUSD(calc.extraSpend, false)} proposed · contribution {fmtUSD(calc.contribAfter)} · headroom {calc.headroom} units</p>
            </div>
          </div>
        )}
      </div>

      <div className="tour-controls" role="navigation" aria-label="Tour controls">
        <button type="button" className="btn btn-small" onClick={() => goTo(active - 1)} disabled={active === 0}>← Back</button>
        <div className="step-links">
          {SCENES.map((s, i) => (
            <button key={s.id} type="button" aria-current={i === active ? "true" : undefined} onClick={() => goTo(i)} aria-label={`Go to scene ${i + 1}: ${s.id}`}>{String(i + 1).padStart(2, "0")}</button>
          ))}
        </div>
        <button type="button" className="btn btn-small btn-primary" onClick={() => goTo(active + 1)} disabled={active === 5}>Next →</button>
        <button type="button" className="btn btn-small btn-ghost" onClick={() => savePrefs({ textMode: !prefs.textMode })} aria-pressed={prefs.textMode}>{prefs.textMode ? "Portrait view" : "Text version"}</button>
        <button type="button" className="btn btn-small btn-ghost" onClick={() => goTo(0)}>↺ Replay</button>
        <span className="spacer" />
        <Link href={CONTEXTUAL[active].href} className="btn btn-small">{CONTEXTUAL[active].label}</Link>
        <Link href="/explore" className="btn-open-lab">Open lab</Link>
      </div>
      <p className="small muted">Keyboard: ← → move between scenes (ignored while typing or when a profile is open). Scrolling selects the nearest scene; the wheel is never trapped. Presenter links: <code>/demo?step=0…5</code> bypass the entry screen.</p>
    </>
  );
}
