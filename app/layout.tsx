import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import "@fontsource/hanken-grotesk/300.css";
import "@fontsource/hanken-grotesk/400.css";
import "@fontsource/hanken-grotesk/500.css";
import "@fontsource/hanken-grotesk/600.css";
import "@fontsource/hanken-grotesk/700.css";
import "./globals.css";
import { LabProvider } from "@/lib/store";
import Header from "@/components/Header";
import { ProfileSheetProvider } from "@/components/ProfileSheet";
import ScrollFX from "@/components/ScrollFX";

export const metadata: Metadata = {
  title: "Autonomous Intelligence — One decision. Fifty specialists.",
  description: "Would you spend another $800 on this campaign? Follow one business question through Tabish Syed's AI team — an illustrative simulation with a fictional $1M retailer. No live transactions.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LabProvider>
          <ProfileSheetProvider>
            <ScrollFX />
            <Header />
            <main className="wrap">{children}<section id="founder" aria-labelledby="founder-name">
  <img src={(process.env.NEXT_PUBLIC_BASE_PATH || "") + "/founder.jpg"} width="158" height="158" loading="lazy" alt="Tabish Syed" />
  <div><span className="bio-label">About the Founder</span>
    <h2 id="founder-name">Tabish Syed</h2>
    <div className="bio-title">AI Agent Architect<br />Founder of Autonomous Intelligence Lab</div>
    <a className="project-mail" href="mailto:tabishsyed05@gmail.com?subject=Autonomous%20Intelligence%20Lab%20enquiry">Discuss an AI workflow <span aria-hidden="true">↗</span></a>
  </div>
  <div className="bio-links">
    <a href="tel:+917875012501"><b>Phone</b><span>+91 78750 12501</span></a>
    <a href="mailto:tabishsyed05@gmail.com"><b>Email</b><span>tabishsyed05@gmail.com</span></a>
    <a href="https://www.linkedin.com/in/tabish-syed-52970325b/" target="_blank" rel="noopener noreferrer"><b>LinkedIn</b><span>tabish-syed-52970325b ↗</span></a>
  </div>
</section>
</main>
            <footer className="site-footer">
              <div className="wrap">
                <p>
                  Architecture by <strong>Tabish Syed</strong>, AI Agent Architect and creator of AgentOps HQ.{" "}
                  <a href="https://tabishsyed777.github.io/tabz-/" target="_blank" rel="noopener noreferrer">Tabish Syed portfolio ↗</a> ·{" "}
                  <a href="https://github.com/tabishsyed777/AgentOps-by-tabz-" target="_blank" rel="noopener noreferrer">AgentOps HQ on GitHub ↗</a> ·{" "}
                  <a href="https://github.com/tabishsyed777/GENESIS-AI" target="_blank" rel="noopener noreferrer">GENESIS AI on GitHub ↗</a>
                </p>
                <p className="small">Illustrative simulation only. All companies, figures and records are fictional teaching examples — sample amounts are distinct from measured outcomes. No live data, no testimonials, no activity feed. Nothing here moves money, posts ads, or changes staffing.</p>
                <p className="small"><Link href="/evidence">Evidence and controls</Link> · <Link href="/about">About and methodology</Link> · <Link href="/profile">Business profile</Link> · <Link href="/stories">Connected stories</Link> · <Link href="/demo">Guided tour</Link></p>
              </div>
            </footer>
          </ProfileSheetProvider>
        </LabProvider>
      </body>
    </html>
  );
}
