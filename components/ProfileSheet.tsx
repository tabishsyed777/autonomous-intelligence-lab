"use client";
import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useLab, enabledDepts } from "@/lib/store";
import { PROFILES, profileByUid, sampleRecord, type AgentProfileInfo } from "@/lib/profiles";
import { DEPARTMENTS, DIVISIONS } from "@/lib/data";
import { deptEconomics, scenarioTotals, fmtUSD, fmtNum, fmtPct, fmtTokensM } from "@/lib/economics";
import RobotArt from "./RobotArt";
import OrbitCircles from "./OrbitCircles";

interface SheetCtx {
  openProfile: (uid: string, trigger?: HTMLElement | null) => void;
  closeProfile: () => void;
  activeUid: string | null;
}
const Ctx = createContext<SheetCtx>({ openProfile: () => {}, closeProfile: () => {}, activeUid: null });
export const useProfileSheet = () => useContext(Ctx);

export function ProfileSheetProvider({ children }: { children: React.ReactNode }) {
  const [activeUid, setActiveUid] = useState<string | null>(null);
  const origin = useRef<{ trigger: HTMLElement | null; scrollY: number }>({ trigger: null, scrollY: 0 });

  const closing = useRef<Animation | null>(null);
  const panel = useRef<HTMLElement | null>(null);

  const openProfile = useCallback((uid: string, trigger?: HTMLElement | null) => {
    closing.current?.cancel();
    closing.current = null;
    if (!panel.current) origin.current = { trigger: trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null), scrollY: window.scrollY };
    setActiveUid(uid);
  }, []);
  // One animation per mount. Changing siblings keeps the original return target.
  const attach = useCallback((node: HTMLElement | null) => {
    panel.current = node;
    if (node) { expandProfile(node, origin.current.trigger, false); animateSmallCircles(node.closest(".sheet-backdrop"), false); }
  }, []);

  const closeProfile = useCallback(() => {
    const node = panel.current;
    if (!node || closing.current) return;
    const saved = origin.current;
    const finish = () => {
      closing.current = null;
      if (panel.current !== node) return;
      setActiveUid(null);
      // The ref clears on unmount, which may land a frame after setActiveUid.
      // Retry briefly until unmounted, then restore scroll + focus to the trigger.
      // If a new profile opened meanwhile (panel.current set), give up quietly.
      const restore = (attempts: number) => {
        if (panel.current) {
          if (attempts < 30) requestAnimationFrame(() => restore(attempts + 1));
          return;
        }
        if (!saved.trigger?.isConnected) return;
        window.scrollTo({top: saved.scrollY, behavior: "instant"});
        saved.trigger.focus({preventScroll: true});
      };
      requestAnimationFrame(() => restore(0));
    };
    animateSmallCircles(node.closest(".sheet-backdrop"), true);
    const exit = expandProfile(node, saved.trigger, true);
    if (!exit) return finish();
    closing.current = exit;
    exit.onfinish = finish;
  }, []);

  const leaveForLink = useCallback(() => {
    closing.current?.cancel();
    closing.current = null;
    setActiveUid(null);
  }, []);

  const value = useMemo(() => ({ openProfile, closeProfile, activeUid }), [openProfile, closeProfile, activeUid]);
  return (
    <Ctx.Provider value={value}>
      {children}
      {activeUid && <Sheet attach={attach} leave={leaveForLink} uid={activeUid} onClose={closeProfile} onOpen={openProfile} />}
    </Ctx.Provider>
  );
}

function siblingsOf(p: AgentProfileInfo): AgentProfileInfo[] {
  if (p.deptId) return PROFILES.filter((x) => x.deptId && x.division === p.division);
  if (p.group === "reference") return PROFILES.filter((x) => x.group === "reference");
  return PROFILES.filter((x) => x.group === "business" && !x.deptId);
}

function Sheet({ attach, leave, uid, onClose, onOpen }: { attach: (node: HTMLElement | null) => void; leave: () => void; uid: string; onClose: () => void; onOpen: (u: string, t?: HTMLElement | null) => void }) {
  const lab = useLab();
  const profile = profileByUid(uid);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  const enabled = enabledDepts(lab.enabledIds);
  const totals = useMemo(() => scenarioTotals(enabled, (d) => lab.getAssumptions(d), lab.rates), [enabled, lab]);
  if (!profile) return null;
  const d = profile.dept;
  const sibs = siblingsOf(profile);
  const idx = sibs.findIndex((s) => s.uid === uid);
  const prev = sibs[(idx - 1 + sibs.length) % sibs.length];
  const next = sibs[(idx + 1) % sibs.length];
  const e = d ? deptEconomics(d, lab.getAssumptions(d), lab.rates) : null;
  const isEnabled = d ? lab.enabledIds.includes(d.id) : profile.group === "business";
  const stateChip = profile.group === "reference" ? "Reference-only" : d ? (isEnabled ? "Enabled in scenario" : "Preview") : "Preview — counted inside workflow totals";
  const copyLink = async () => {
    const url = `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH || ""}/map/?agent=${encodeURIComponent(uid)}`;
    try { await navigator.clipboard.writeText(url); } catch { /* clipboard unavailable */ }
    setCopied(true); setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="sheet-backdrop" role="presentation" onClick={onClose}>
      <OrbitCircles className="sheet-circles" />
      <aside ref={attach} className="profile-sheet" style={{animation:"none", transformOrigin:"top left", position:"relative"}} role="dialog" aria-modal="true" aria-label={`${profile.name} profile`} onClick={(ev) => ev.stopPropagation()}>
        <div className="sheet-head">
          <RobotArt kind={profile.kind === "specialist" ? "specialist" : profile.kind} division={profile.division} engravedId={profile.deptId ?? profile.name.toUpperCase().slice(0, 6)} channel={profile.channel} size={72} title={profile.name} />
          <div style={{ minWidth: 0 }}>
            <p className="eyebrow" style={{ margin: 0 }}>{profile.deptId ?? profile.uid} · {profile.group === "reference" ? "Portfolio reference" : "Business team"}</p>
            <h2 style={{ margin: "2px 0" }}>{profile.name}</h2>
            <p className="small" style={{ margin: 0 }}>{profile.role}</p>
            <p style={{ marginTop: 6 }}><span className="pill" aria-label={`Figure state: ${stateChip}`}>{stateChip}</span></p>
          </div>
          <button type="button" ref={closeRef} className="btn btn-small sheet-close" onClick={onClose} aria-label="Close profile">✕ Close</button>
        </div>

        <div className="sheet-nav" aria-label="Profile navigation">
          <button type="button" className="btn btn-small" onClick={(ev) => onOpen(prev.uid, ev.currentTarget)}>← {prev.name}</button>
          <span className="small muted">{idx + 1} / {sibs.length}{profile.deptId ? " in division" : ""}</span>
          <button type="button" className="btn btn-small" onClick={(ev) => onOpen(next.uid, ev.currentTarget)}>{next.name} →</button>
        </div>

        <dl className="sheet-facts">
          <div><dt>Purpose</dt><dd>{profile.purpose}</dd></div>
          <div><dt>Deliverable</dt><dd>{profile.deliverable}</dd></div>
          <div><dt>Accountable reviewer</dt><dd>{profile.reviewer}</dd></div>
          <div><dt>Authority</dt><dd>{profile.authority}</dd></div>
          <div><dt>Monthly allocation</dt><dd>{d && e ? `${fmtUSD(e.modelCost)} model + shared-infrastructure share (see Budget)` : profile.kind === "coordinator" || profile.kind === "robert" || profile.kind === "manager" || profile.kind === "reporting" ? `Role share counted once inside the enabled totals (${fmtUSD(totals.modelCost)}/mo model across ${enabled.length} workflows) — never added on top` : "—"}</dd></div>
        </dl>

        {d && (
          <>
            <h3>Workflow</h3>
            <p><strong>Trigger:</strong> {d.trigger}. <strong>Frequency:</strong> {d.period.toLowerCase()}. <strong>Source records:</strong> {d.sources}.</p>
            <p><strong>Old manual process:</strong> {d.manualProcess}</p>
            <p><strong>Agent steps:</strong> {d.agentSteps}</p>
            <p><strong>Dependencies:</strong> {d.dependents}. <strong>Metric:</strong> {d.formula} ({d.unit}, {d.period}, {d.direction.toLowerCase()}).</p>
            <p className="small"><strong>Example result (before → after):</strong> {sampleRecord(d).after}</p>
            <h3>Budget</h3>
            {e && (
              <div className="table-scroll"><table><tbody>
                <tr><th>Tasks / month</th><td className="num">{fmtNum(lab.getAssumptions(d).volume)}</td><th>Eligibility × adoption</th><td className="num">{fmtPct(lab.getAssumptions(d).eligible, 0)} × {fmtPct(lab.getAssumptions(d).adoption, 0)}</td></tr>
                <tr><th>Manual baseline</th><td className="num">{fmtNum(e.baselineHours, 1)} h/mo ({fmtNum(lab.getAssumptions(d).manualMinutes, 1)} min/task)</td><th>With agent</th><td className="num">{fmtNum(e.afterHours, 1)} h/mo · freed {fmtNum(e.hoursFreed, 1)} h</td></tr>
                <tr><th>Review burden</th><td className="num">{fmtNum(lab.getAssumptions(d).reviewMinutes, 1)} min + rework {fmtPct(lab.getAssumptions(d).reworkProb, 0)}×{fmtNum(lab.getAssumptions(d).fixMinutes, 0)} min</td><th>Supervision</th><td className="num">{fmtNum(lab.getAssumptions(d).supervisionHours, 1)} h/mo</td></tr>
                <tr><th>Calls / tokens</th><td className="num">{fmtNum(e.calls)} calls · {fmtTokensM(e.inputTokens)} in / {fmtTokensM(e.outputTokens)} out</td><th>Rates</th><td className="num">${lab.rates.inputPricePerM}/M in · ${lab.rates.outputPricePerM}/M out</td></tr>
                <tr><th>Model charges</th><td className="num">{fmtUSD(e.modelCost)}/mo · {fmtUSD(e.modelCost * 12)}/yr</td><th>Shared infra allocation</th><td className="num">{fmtUSD(totals.inputTokens + totals.outputTokens > 0 ? lab.rates.monthlyNonModel * ((e.inputTokens + e.outputTokens) / (totals.inputTokens + totals.outputTokens)) : 0)}/mo by token share</td></tr>
                <tr><th>One-time setup share</th><td className="num">{fmtUSD(enabled.length ? lab.rates.oneTimeCost / Math.max(1, enabled.length) : lab.rates.oneTimeCost)} (even share across enabled workflows)</td><th>Staffing effect</th><td className="num">{fmtNum(e.hoursFreed / lab.rates.paidHoursPerFTE, 2)} FTE capacity — not a payroll change</td></tr>
              </tbody></table></div>
            )}
            <p className="small muted">Model charges are separate from any media spend. Allocation basis: shared non-model costs ($300/mo at defaults) follow each workflow&apos;s token share; one-time setup is split evenly across enabled workflows. Robert/Manager/Reporting calls are counted once inside these workflow totals — a role share must never be added to its parent total.</p>
            <h3>Evidence</h3>
            <p className="small"><strong>Approval boundary:</strong> {d.approvalBoundary} <strong>Why an agent:</strong> {d.rationale} <strong>Deterministic rule suffices for:</strong> {d.deterministicNote}</p>
            <h3>Exceptions</h3>
            <p className="small"><strong>Failure case:</strong> {d.exception} <strong>Recovery:</strong> {d.recovery}</p>
          </>
        )}
        {!d && (
          <>
            <h3>Workflow</h3><p>{profile.purpose} {profile.kind === "coordinator" ? "Submissions are validated (schema, period, currency, units, owner, freshness), deduplicated on department + period + metric + entity + revision, and reconciled by metric ownership before rollup." : ""}</p>
            <h3>Budget</h3>
            <p className="small">Enabled-set totals right now: {fmtNum(totals.baselineHours, 0)} → {fmtNum(totals.afterHours, 0)} h/mo · model {fmtUSD(totals.modelCost)}/mo · non-model {fmtUSD(lab.rates.monthlyNonModel)}/mo · one-time {fmtUSD(lab.rates.oneTimeCost)}. This role&apos;s calls (coordination, oversight or reporting) are included once inside those totals — shown here as a preview share, <strong>never added to the parent total</strong>.</p>
            <h3>Evidence &amp; exceptions</h3>
            <p className="small">Source-linked figures only; generated text cannot overwrite measured totals. If this component fails: {profile.kind === "manager" ? "oversight is marked unavailable and final approval is blocked" : profile.kind === "reporting" ? "a deterministic template with no generated commentary is used" : profile.kind === "robert" ? "job state is preserved and resumed from the last confirmed step" : "the submission is marked missing/invalid and the gap is reported (e.g. 49/50), never treated as zero"}.</p>
          </>
        )}

        <div className="sheet-actions">
          {d && <Link href={`/explore/${d.id}`} className="btn btn-primary btn-small" onClick={leave}>Open full workflow page</Link>}
          <button type="button" className="btn btn-small" onClick={copyLink}>{copied ? "✓ Link copied" : "⧉ Copy profile link"}</button>
          <Link href={profile.deptId ? `/explore#${profile.division}` : "/map"} className="btn btn-small btn-ghost" onClick={leave}>Back to {profile.deptId ? "directory" : "network"}</Link>
        </div>
        <p className="small muted" style={{ marginTop: 10 }}>Business view: 50 specialists · 5 coordinators · Robert · Manager · Reporting (+ Tabish, architect) · Portfolio reference view: Robert · Manager · X · Instagram · LinkedIn · GitHub · Portfolio — shared names keep distinct identifiers ({profile.uid}).</p>
      </aside>
    </div>
  );
}

export function useOpenProfileOnQuery() {
  const { openProfile } = useProfileSheet();
  React.useEffect(() => {
    const m = window.location.search.match(/[?&]agent=([^&]+)/);
    if (m) openProfile(decodeURIComponent(m[1]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

function expandProfile(node: HTMLElement, trigger: HTMLElement | null, reverse: boolean) {
  if (!node.animate || document.documentElement.dataset.motion === "paused" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;

  // Measure the final layout without a partially played opening transform.
  node.getAnimations().forEach(animation => animation.cancel());
  const end = node.getBoundingClientRect();
  const from = trigger?.isConnected ? trigger.getBoundingClientRect() : null;
  const visible = from && from.width && from.height && from.right > 0 &&
    from.bottom > 0 && from.left < innerWidth && from.top < innerHeight &&
    trigger !== document.body && end.width && end.height;
  const start = visible && from
    ? `translate(${from.left - end.left}px, ${from.top - end.top}px) scale(${from.width / end.width}, ${from.height / end.height})`
    : "translate(18px, 0)";
  return node.animate([
    {transform: start, opacity: 0, borderRadius: "28px"},
    {transform: "none", opacity: 1, borderRadius: "0px"}
  ], {
    // CodePen KNabaJ choreography: 0.8s container expansion with its exact bezier easings.
    duration: 800,
    direction: reverse ? "reverse" : "normal",
    easing: reverse ? "cubic-bezier(.815,.035,.350,.930)" : "cubic-bezier(.930,.035,.350,.815)",
    fill: reverse ? "forwards" : "none"
  });
}

/* CodePen choreography: small circles scale to 0 over 0.4s as the panel opens,
   and scale back over 0.4s (delayed, pen-close ease) as it returns. */
function animateSmallCircles(root: Element | null, reverse: boolean) {
  if (!root || document.documentElement.dataset.motion === "paused" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  root.querySelectorAll(".sc-small-js").forEach((el) => {
    (el as HTMLElement).animate(
      reverse ? [{ transform: "scale(0)" }, { transform: "scale(1)" }] : [{ transform: "scale(1)" }, { transform: "scale(0)" }],
      {
        duration: 400,
        delay: reverse ? 400 : 0,
        easing: reverse ? "cubic-bezier(.815,.035,.350,.930)" : "cubic-bezier(.930,.035,.350,.815)",
        fill: "both",
      },
    );
  });
}
