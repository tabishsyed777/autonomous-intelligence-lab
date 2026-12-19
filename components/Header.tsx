"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { searchProfiles, type AgentProfileInfo } from "@/lib/profiles";
import { loadPrefs, savePrefs, PREFS_EVENT, prefersReducedMotion, type UiPrefs } from "@/lib/prefs";
import { setSoundEnabled } from "@/lib/sound";
import { useProfileSheet } from "./ProfileSheet";

export function Mark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="brand-mark">
      {[0, 72, 144, 216, 288].map((deg) => {
        const rad = ((deg - 90) * Math.PI) / 180;
        const x1 = 24 + 7 * Math.cos(rad), y1 = 24 + 7 * Math.sin(rad);
        const x2 = 24 + 19 * Math.cos(rad), y2 = 24 + 19 * Math.sin(rad);
        return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0064E0" strokeWidth="2.3" strokeLinecap="round" />;
      })}
      <circle cx="24" cy="24" r="4.5" fill="#1C2B33" />
    </svg>
  );
}

export default function Header() {
  const rawPath = usePathname() ?? "/";
  const pathname = rawPath.length > 1 ? rawPath.replace(/\/$/, "") : rawPath;
  const labMode = pathname !== "/" && pathname !== "/demo";
  const { openProfile } = useProfileSheet();
  const [prefs, setPrefs] = useState<UiPrefs>({ sound: false, motionPaused: false, entered: false, textMode: false });
  const [q, setQ] = useState("");
  const [results, setResults] = useState<AgentProfileInfo[]>([]);
  const [highlight, setHighlight] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const apply = (p: UiPrefs) => {
      setPrefs(p);
      setSoundEnabled(p.sound);
      document.documentElement.dataset.motion = p.motionPaused || prefersReducedMotion() ? "paused" : "on";
    };
    apply(loadPrefs());
    const onPrefs = (e: Event) => apply((e as CustomEvent<UiPrefs>).detail);
    window.addEventListener(PREFS_EVENT, onPrefs);
    const onClick = (e: MouseEvent) => { if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false); };
    document.addEventListener("mousedown", onClick);
    return () => { window.removeEventListener(PREFS_EVENT, onPrefs); document.removeEventListener("mousedown", onClick); };
  }, []);

  const toggleSound = () => savePrefs({ sound: !prefs.sound });
  const toggleMotion = () => savePrefs({ motionPaused: !prefs.motionPaused });

  const onSearch = (v: string) => { setQ(v); setResults(searchProfiles(v)); setHighlight(0); setSearchOpen(true); };
  const pick = (p: AgentProfileInfo, trigger?: HTMLElement | null) => { setSearchOpen(false); setQ(""); openProfile(p.uid, trigger); };
  const onSearchKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setHighlight((h) => Math.min(results.length - 1, h + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHighlight((h) => Math.max(0, h - 1)); }
    else if (e.key === "Enter" && results[highlight]) { e.preventDefault(); pick(results[highlight], e.currentTarget as HTMLElement); }
    else if (e.key === "Escape") { setSearchOpen(false); }
  };

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href="/" aria-label="Autonomous Intelligence — home and tour">
          <Mark />
          <span>Autonomous Intelligence<small>By Tabish Syed</small></span>
        </Link>
        <span className="sim-label" role="note">Illustrative simulation</span>

        <div className="header-tools">
          <div className="agent-search" ref={searchRef}>
            <label className="sr-only" htmlFor="agent-search-input">Search agents by ID, name, task, division or metric</label>
            <input id="agent-search-input" type="search" placeholder="Search agents…" value={q} onChange={(e) => onSearch(e.target.value)} onKeyDown={onSearchKey} onFocus={() => q && setSearchOpen(true)} autoComplete="off" aria-expanded={searchOpen} role="combobox" aria-controls="agent-results" aria-activedescendant={results[highlight] ? `agent-result-${highlight}` : undefined} />
            {searchOpen && results.length > 0 && (
              <ul className="search-results" id="agent-results" role="listbox" aria-label="Agent results">
                {results.map((p, i) => (
                  <li key={p.uid} id={`agent-result-${i}`} role="option" aria-selected={i === highlight}>
                    <button type="button" onMouseEnter={() => setHighlight(i)} onClick={(ev) => pick(p, ev.currentTarget)}>
                      <strong>{p.deptId ?? p.uid}</strong> {p.name} <span className="muted">— {p.dept?.workflow ?? p.role}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button type="button" className="btn btn-small header-toggle" aria-pressed={prefs.sound} onClick={toggleSound} title="Toggle quiet tour sounds">{prefs.sound ? "Sound on" : "Sound off"}</button>
          <button type="button" className="btn btn-small header-toggle" aria-pressed={prefs.motionPaused} onClick={toggleMotion} title="Pause or resume motion">{prefs.motionPaused ? "Resume motion" : "Pause motion"}</button>
          <Link aria-current={pathname==="/explore"?"page":undefined} href="/explore" className="btn-open-lab">Open lab ↗</Link>
        </div>
      </div>
      {labMode && (
        <nav className="lab-nav wrap" aria-label="Lab">
          <Link href="/">← Return to tour</Link>
          <Link aria-current={pathname==="/explore"?"page":undefined} href="/explore">Explore</Link>
          <Link aria-current={pathname==="/map"?"page":undefined} href="/map">Agent Map</Link>
          <Link aria-current={pathname==="/calculator"?"page":undefined} href="/calculator">Calculator</Link>
          <Link aria-current={pathname==="/brief"?"page":undefined} href="/brief">Owner Brief</Link>
          <Link aria-current={pathname==="/meta-ads"?"page":undefined} href="/meta-ads">Meta Ads Studio</Link>
          <Link aria-current={pathname==="/reporting"?"page":undefined} href="/reporting">Reporting Room</Link>
          <Link aria-current={pathname==="/profile"?"page":undefined} href="/profile">Profile</Link>
          <Link aria-current={pathname==="/evidence"?"page":undefined} href="/evidence">Evidence</Link>
          <Link aria-current={pathname==="/stories"?"page":undefined} href="/stories">Stories</Link>
          <Link aria-current={pathname==="/about"?"page":undefined} href="/about">About</Link>
        </nav>
      )}
    </header>
  );
}
