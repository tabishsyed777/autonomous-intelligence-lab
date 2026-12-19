import React from "react";
import Link from "next/link";
import Tour from "@/components/Tour";

export default function Home() {
  return (
    <>
      <Tour />
      <section aria-label="The lab behind the tour" className="labIntro">
        <p className="eyebrow">Inside the simulation</p>
        <h2>The lab behind the tour</h2>
        <p>A founder is asked whether to spend another $800 on a campaign. Follow the evidence from Robert to Meta Ads, Inventory and Finance — then revisit your choice. Nothing here is a running company.</p><p>Everything the tour touches stays live in the lab — same data, same safeguards, no entry screen required there.</p>
        <div className="grid3">
          <div className="card"><h3>Meta Ads studio</h3><p className="small">Split view of campaign, ad set and ad; attribution matched to orders, inventory and margin.</p><Link href="/meta-ads" className="btn btn-small">Open studio</Link></div>
          <div className="card"><h3>Agent network &amp; directory</h3><p className="small">Fifty specialists, five coordinators, Robert, Manager and Reporting — plus the portfolio reference team.</p><Link href="/map" className="btn btn-small">Open network</Link> <Link href="/explore" className="btn btn-small btn-ghost">Directory</Link></div>
          <div className="card"><h3>Numbers</h3><p className="small">Calculator, reporting room, evidence, stories and the printable owner brief.</p><Link href="/calculator" className="btn btn-small">Calculator</Link> <Link href="/reporting" className="btn btn-small btn-ghost">Reporting</Link> <Link href="/brief" className="btn btn-small btn-ghost">Owner brief</Link></div>
        </div>
        <p className="small muted">At retailer defaults the same formula everywhere gives: 400 hours → 195 assisted (205 freed), model $20/mo + $300 shared costs, $3,000 setup, first-year cash −$6,840 with no expense removed — dynamic figures appear only where the underlying scenario supports them.</p>
      </section>
    </>
  );
}
