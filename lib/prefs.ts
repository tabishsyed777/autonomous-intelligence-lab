"use client";
/* Local-only UI preferences (navigation state only — never client figures). */
export interface UiPrefs { sound: boolean; motionPaused: boolean; entered: boolean; textMode: boolean; }
const KEY = "ai-lab-ui-v1";
export const PREFS_EVENT = "ai-lab-prefs";

const defaults: UiPrefs = { sound: false, motionPaused: false, entered: false, textMode: false };

export function loadPrefs(): UiPrefs {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...defaults };
    return { ...defaults, ...(JSON.parse(raw) as Partial<UiPrefs>) };
  } catch { return { ...defaults }; }
}

export function savePrefs(p: Partial<UiPrefs>) {
  try {
    const next = { ...loadPrefs(), ...p };
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(PREFS_EVENT, { detail: next }));
  } catch { /* private mode */ }
}

export function prefersReducedMotion(): boolean {
  try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; }
}
