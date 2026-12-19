"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

type FxKind = "heading" | "card" | "branch" | "table" | "row" | "callout";

const FX_RULES: { kind: FxKind; selector: string; stepMs: number; maxDelayMs: number }[] = [
  { kind: "heading", selector: ".treeLevel, main.wrap h2:not(.sr-only)", stepMs: 40, maxDelayMs: 120 },
  { kind: "branch", selector: ".branches .branch", stepMs: 65, maxDelayMs: 420 },
  { kind: "card", selector: ".labIntro .card, main.wrap > .card, main.wrap .grid2 > .card, main.wrap .grid3 > .card, .flag-card, .org-node, .choice-btn, .agentOpen, .agentStats > div, .branch-grid > .card, .specialist-btn", stepMs: 75, maxDelayMs: 420 },
  { kind: "table", selector: ".teams table, main.wrap .table-scroll", stepMs: 70, maxDelayMs: 360 },
  { kind: "callout", selector: ".callout, .evidence-box, .labIntro, .tour-scene", stepMs: 55, maxDelayMs: 220 },
  { kind: "row", selector: ".teams tbody tr, main.wrap table tbody tr", stepMs: 26, maxDelayMs: 320 },
];

const isMotionOff = () =>
  document.documentElement.dataset.motion === "paused" ||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function ScrollFX() {
  const pathname = usePathname();

  // Continuous 60fps scroll-linked CSS properties for parallax & progress bar
  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, y / max));
      const heroScroll = Math.min(1, Math.max(0, y / 520));
      const root = document.documentElement;
      root.style.setProperty("--scroll-progress", progress.toFixed(4));
      root.style.setProperty("--scroll-y", `${Math.min(y, 2400).toFixed(1)}px`);
      root.style.setProperty("--hero-scroll", heroScroll.toFixed(4));
      root.style.setProperty("--bg-drift", `${(-y * 0.14).toFixed(1)}px`);
      const h = document.querySelector<HTMLElement>(".site-header");
      if (h) h.dataset.scrolled = y > 10 ? "true" : "false";
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  // Strong, staggered scroll-triggered reveals (with smooth replay when scrolling back down)
  useEffect(() => {
    if (isMotionOff() || typeof IntersectionObserver === "undefined") {
      document.querySelectorAll<HTMLElement>(".fx-reveal").forEach((el) => {
        el.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const vh = window.innerHeight || 900;
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            el.classList.add("is-visible");
          } else if (entry.boundingClientRect.top > vh + 80) {
            // Reset elements that exited below the viewport so scrolling back down replays the transition
            el.classList.remove("is-visible");
          }
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -30px 0px" }
    );

    const register = () => {
      const vh = window.innerHeight || 900;
      const off = isMotionOff();

      for (const rule of FX_RULES) {
        const nodes = document.querySelectorAll<HTMLElement>(rule.selector);
        nodes.forEach((el, idx) => {
          if (el.dataset.fxBound === "1") return;
          // Avoid nesting heavy card transitions on containers already bound as callout/section
          el.dataset.fxBound = "1";
          el.dataset.fx = rule.kind;
          el.classList.add("fx-reveal");

          const siblingIdx = el.parentElement
            ? Array.from(el.parentElement.children).indexOf(el)
            : idx;
          const delay = Math.min(rule.maxDelayMs, Math.max(0, siblingIdx) * rule.stepMs);
          el.style.setProperty("--fx-delay", `${delay}ms`);

          if (off) {
            el.classList.add("is-visible");
            return;
          }

          const rect = el.getBoundingClientRect();
          if (rect.top < vh * 0.94 && rect.bottom > 0) {
            // Give above-the-fold items a quick frame so they enter cleanly with no stuck blank state
            requestAnimationFrame(() => el.classList.add("is-visible"));
          } else if (rect.bottom <= 0) {
            el.classList.add("is-visible");
          }
          observer.observe(el);
        });
      }
    };

    register();
    const t1 = window.setTimeout(register, 120);
    const t2 = window.setTimeout(register, 420);
    const mo = new MutationObserver(() => register());
    const main = document.querySelector("main.wrap");
    if (main) mo.observe(main, { childList: true, subtree: true });

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      mo.disconnect();
      observer.disconnect();
    };
  }, [pathname]);

  return <div className="scroll-progress" aria-hidden="true" />;
}
