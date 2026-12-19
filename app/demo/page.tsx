"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import Tour from "@/components/Tour";

/** Presenter entry: same six-scene component as the front door, entry screen bypassed.
 *  Scene deep links: /demo?step=0 … 5. Original choice, replay and exit preserved. */
export default function DemoPage() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const m = window.location.search.match(/step=(\d)/);
    if (m) setStep(Math.min(5, parseInt(m[1], 10)));
  }, []);
  return (
    <>
      <p className="small muted no-print">Presenter mode — direct demo link (entry bypassed). Shareable scenes: <code>/demo?step=0</code> … <code>/demo?step=5</code> · <Link href="/">Exit to tour start</Link> · <Link href="/explore">Open lab</Link></p>
      <Tour key={step} skipEntry initialStep={step} />
    </>
  );
}
