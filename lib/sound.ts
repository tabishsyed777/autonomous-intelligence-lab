"use client";
/* Quiet original WebAudio cues. Created lazily on user gesture, stopped when
   hidden/muted/leaving. Every cue has a visible equivalent in the UI. */
let ctx: AudioContext | null = null;
let active: OscillatorNode[] = [];
let enabled = false;

export function setSoundEnabled(v: boolean) {
  enabled = v;
  if (!v) stopAll();
}

function ensureCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function stopAll() {
  for (const o of active) { try { o.stop(); } catch { /* already stopped */ } }
  active = [];
}

function tone(freq: number, start: number, dur: number, gainPeak = 0.05) {
  const c = ensureCtx();
  if (!c || !enabled || document.hidden) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "sine";
  o.frequency.value = freq;
  const t0 = c.currentTime + start;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gainPeak, t0 + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
  active.push(o);
  o.onended = () => { active = active.filter((x) => x !== o); };
}

/** Entry chord (three soft notes). */
export function playEntryChord() { tone(261.63, 0, 0.9, 0.045); tone(392, 0.08, 0.9, 0.04); tone(523.25, 0.16, 1.0, 0.035); }
/** Short handoff tone between agents. */
export function playHandoff() { tone(440, 0, 0.28, 0.04); tone(587.33, 0.09, 0.3, 0.032); }
/** Soft resolution note at the end of the tour. */
export function playResolution() { tone(523.25, 0, 0.8, 0.04); tone(659.25, 0.12, 0.9, 0.032); }

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopAll(); });
  window.addEventListener("pagehide", stopAll);
}
