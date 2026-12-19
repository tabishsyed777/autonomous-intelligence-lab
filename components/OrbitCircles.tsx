import React from "react";

/* Orbiting decorative circles adapted from the GSAP cubic-bezier transition pen
   (choreography/mechanics reimplemented in CSS; colours use this site's theme).
   Big circles: 125s rotation, 1.6s scale-in with a 50% hold. Small circles: 150s
   rotation, 0.8s scale-in — and, on profile open, they scale away (WAAPI in ProfileSheet). */
const BIG_POS: [string, string][] = [["12%", "4%"], ["98%", "84%"], ["78%", "0%"]];
const SMALL_POS: [string, string][] = [["12%", "24%"], ["18%", "44%"], ["78%", "5%"], ["78%", "56%"], ["38%", "86%"], ["86%", "96%"]];

export default function OrbitCircles({ className = "" }: { className?: string }) {
  return (
    <div className={`orbit ${className}`} aria-hidden="true">
      <div className="orbit-rot orbit-rot-big">
        {BIG_POS.map(([t, l], i) => (
          <span key={i} className="sc-pos sc-in-b" style={{ top: t, left: l }}><span className="sc-big" /></span>
        ))}
      </div>
      <div className="orbit-rot orbit-rot-small">
        {SMALL_POS.map(([t, l], i) => (
          <span key={i} className="sc-pos sc-in-s" style={{ top: t, left: l }}><span className="sc-small sc-small-js" /></span>
        ))}
      </div>
    </div>
  );
}
