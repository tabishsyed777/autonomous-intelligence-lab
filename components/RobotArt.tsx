"use client";
import React, { useId } from "react";
import { DIVISION_ACCENTS, type DivisionId } from "@/lib/data";

export type RobotKind = "robert" | "manager" | "reporting" | "coordinator" | "specialist" | "channel" | "tabish";

interface Props {
  kind: RobotKind;
  accent?: string;
  division?: DivisionId;
  engravedId?: string;
  channel?: string; // for reference-mode accessories: X / Instagram / LinkedIn / GitHub / Portfolio
  size?: number;
  title?: string;
}

/** One family of original brushed-metal portraits: dark glass, restrained illuminated
 *  visor, consistent three-quarter feel via offset highlights. Robert: five-segment iris.
 *  Manager: scanning slit. Reporting: stacked translucent display. Specialists carry the
 *  division accent, its instrument glyph, and an engraved ID. */
export default function RobotArt({ kind, accent, division, engravedId, channel, size = 180, title }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const acc = accent ?? (division ? DIVISION_ACCENTS[division].accent : "#0064E0");
  const grad = `metal${uid}`;
  const glass = `glass${uid}`;
  const instrument = division ? DIVISION_ACCENTS[division].instrument : null;

  return (
    <svg className="robot-art" width={size} height={size * 1.12} viewBox="0 0 200 224" role="img" aria-label={title ?? engravedId ?? kind}>
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d7dde8" /><stop offset="38%" stopColor="#8b95a9" /><stop offset="62%" stopColor="#5c6579" /><stop offset="100%" stopColor="#c3cad9" />
        </linearGradient>
        <linearGradient id={glass} x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor="#1b2438" /><stop offset="55%" stopColor="#070b16" /><stop offset="100%" stopColor="#101828" />
        </linearGradient>
      </defs>

      {/* antennae / silhouette per kind */}
      {kind === "robert" && (<><line x1="100" y1="18" x2="100" y2="34" stroke={acc} strokeWidth="4" strokeLinecap="round" /><circle cx="100" cy="14" r="6" fill={acc} /></>)}
      {kind === "manager" && (<><rect x="86" y="10" width="28" height="18" rx="4" fill={`url(#${grad})`} stroke="#0b0f1c" /><line x1="92" y1="19" x2="108" y2="19" stroke={acc} strokeWidth="3" strokeLinecap="round" /></>)}
      {kind === "coordinator" && (<><path d="M70 30 L58 10 M130 30 L142 10" stroke={acc} strokeWidth="4" strokeLinecap="round" /><circle cx="57" cy="9" r="4.5" fill={acc} /><circle cx="143" cy="9" r="4.5" fill={acc} /></>)}
      {kind === "reporting" && (<><rect x="82" y="6" width="36" height="26" rx="4" fill="#0e1626" stroke={acc} strokeWidth="2" /><rect x="87" y="11" width="26" height="4" fill={acc} opacity="0.9" /><rect x="87" y="18" width="18" height="4" fill={acc} opacity="0.55" /><rect x="87" y="25" width="22" height="4" fill={acc} opacity="0.3" /></>)}
      {kind === "channel" && channel === "Instagram" && <rect x="78" y="6" width="44" height="26" rx="9" fill="none" stroke={acc} strokeWidth="4" />}
      {kind === "channel" && channel === "LinkedIn" && <rect x="78" y="8" width="44" height="24" rx="4" fill={acc} opacity="0.85" />}
      {kind === "channel" && channel === "GitHub" && <circle cx="100" cy="19" r="11" fill="none" stroke={acc} strokeWidth="4" />}
      {kind === "channel" && channel === "X" && <path d="M84 8 L116 30 M116 8 L84 30" stroke={acc} strokeWidth="5" strokeLinecap="round" />}
      {kind === "channel" && channel === "Portfolio" && <path d="M100 30 L82 12 L118 12 Z" fill="none" stroke={acc} strokeWidth="4" strokeLinejoin="round" />}

      {/* head */}
      <rect x="38" y="34" width="124" height="104" rx="26" fill={`url(#${grad})`} stroke="#0b0f1c" strokeWidth="2" />
      <rect x="50" y="46" width="100" height="68" rx="18" fill={`url(#${glass})`} stroke="#000" strokeWidth="1.5" />
      <path d="M58 52 L86 52 L66 104 L54 104 Z" fill="#ffffff" opacity="0.07" />

      {/* visor morphologies */}
      {kind === "robert" && (
        <g>
          <circle cx="82" cy="80" r="13" fill="none" stroke={acc} strokeWidth="2.5" />
          <circle cx="118" cy="80" r="13" fill="none" stroke={acc} strokeWidth="2.5" />
          <circle cx="82" cy="80" r="4" fill={acc} /><circle cx="118" cy="80" r="4" fill={acc} />
          {[0, 72, 144, 216, 288].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return <circle key={deg} cx={82 + 10 * Math.cos(rad)} cy={80 + 10 * Math.sin(rad)} r="2" fill="#F4F1EB" />;
          })}
          {[0, 72, 144, 216, 288].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return <circle key={deg} cx={118 + 10 * Math.cos(rad)} cy={80 + 10 * Math.sin(rad)} r="2" fill="#F4F1EB" />;
          })}
          <rect x="86" y="100" width="28" height="3.5" rx="1.75" fill={acc} opacity="0.85" />
        </g>
      )}
      {kind === "manager" && (
        <g>
          <rect x="62" y="76" width="76" height="7" rx="3.5" fill="#0a0f1e" stroke={acc} strokeWidth="1.5" />
          <rect className="scan-dot" x="66" y="78" width="10" height="3" rx="1.5" fill={acc} />
          <rect x="88" y="98" width="24" height="3" rx="1.5" fill={acc} opacity="0.7" />
        </g>
      )}
      {(kind === "reporting" || kind === "tabish") && (
        <g>
          <rect x="64" y="62" width="72" height="8" rx="2" fill={acc} opacity="0.9" />
          <rect x="64" y="74" width="52" height="6" rx="2" fill={acc} opacity="0.55" />
          <rect x="64" y="84" width="62" height="6" rx="2" fill={acc} opacity="0.32" />
          <circle cx="82" cy="102" r="3" fill={acc} /><circle cx="97" cy="102" r="3" fill={acc} opacity="0.6" /><circle cx="112" cy="102" r="3" fill={acc} opacity="0.35" />
        </g>
      )}
      {(kind === "specialist" || kind === "coordinator" || kind === "channel") && (
        <g>
          <circle cx="80" cy="80" r="7" fill={acc} /><circle cx="120" cy="80" r="7" fill={acc} />
          <circle cx="80" cy="80" r="2.6" fill="#070911" /><circle cx="120" cy="80" r="2.6" fill="#070911" />
          <rect x="88" y="100" width="24" height="3" rx="1.5" fill={acc} opacity="0.75" />
        </g>
      )}

      {/* ears */}
      <rect x="30" y="76" width="10" height="26" rx="4" fill={`url(#${grad})`} stroke="#0b0f1c" />
      <rect x="160" y="76" width="10" height="26" rx="4" fill={`url(#${grad})`} stroke="#0b0f1c" />
      <circle cx="35" cy="89" r="2.6" fill={acc} /><circle cx="165" cy="89" r="2.6" fill={acc} />

      {/* neck + shoulders / chest */}
      <rect x="86" y="138" width="28" height="12" fill="#3c4457" />
      <path d="M48 150 L152 150 L166 196 Q100 210 34 196 Z" fill={`url(#${grad})`} stroke="#0b0f1c" strokeWidth="2" />
      <rect x="72" y="160" width="56" height="30" rx="8" fill="#0d1424" stroke="#000" strokeWidth="1.2" />

      {/* division instrument glyph (small, specific, animates only with motion on) */}
      {instrument === "ledger" && (<g className="instr" stroke={acc} strokeWidth="3" strokeLinecap="round"><line className="instr-a" x1="80" y1="170" x2="104" y2="170" /><line className="instr-b" x1="80" y1="180" x2="120" y2="180" /></g>)}
      {instrument === "lens" && (<g className="instr"><circle cx="100" cy="175" r="10" fill="none" stroke={acc} strokeWidth="3" className="instr-a" /><circle cx="100" cy="175" r="3.5" fill={acc} /></g>)}
      {instrument === "converge" && (<g className="instr" stroke={acc} strokeWidth="3" strokeLinecap="round"><path className="instr-a" d="M82 164 L100 178" /><path className="instr-b" d="M118 164 L100 178" /><path d="M100 178 L100 186" /></g>)}
      {instrument === "stock" && (<g className="instr" fill={acc}><rect className="instr-a" x="82" y="166" width="10" height="10" rx="2" /><rect className="instr-b" x="96" y="166" width="10" height="10" rx="2" /><rect className="instr-c" x="110" y="166" width="10" height="10" rx="2" opacity="0.55" /></g>)}
      {instrument === "shield" && (<g className="instr" stroke={acc} strokeWidth="3" fill="none"><path className="instr-a" d="M100 163 L114 169 L114 179 Q114 187 100 190 Q86 187 86 179 L86 169 Z" /><path className="instr-b" d="M100 163 L100 190" /></g>)}
      {!instrument && <circle cx="100" cy="175" r="6" fill={acc} />}

      {/* engraved ID + division badge */}
      {engravedId && <text x="100" y="218" textAnchor="middle" fontSize="11" letterSpacing="1.8" fill="#5C6B78" fontFamily="'Hanken Grotesk', 'Helvetica Neue', Arial, sans-serif" fontWeight="600">{engravedId}</text>}
      {division && <circle cx="146" cy="162" r="9" fill={acc} stroke="#0b0f1c" strokeWidth="1.5" />}
      {division && <text x="146" y="166" textAnchor="middle" fontSize="10" fontWeight="800" fill="#070911">{division === "finance" ? "F" : division === "marketing" ? "M" : division === "sales" ? "S" : division === "operations" ? "O" : "P"}</text>}
    </svg>
  );
}
