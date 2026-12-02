"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Enhances the "three views" section: the resident, planner and analyst steps each have a mockup, and the one in view
 * is the active one.
 *
 * - Fixed desktop mode (html[data-fg-fixed]): the section is pinned for three screens of scrolling; the active step
 *   follows the scroll progress through it, and clicking a step scrolls to its share of the section.
 * - Otherwise: the step crossing the middle of the window is active (the sticky stage beside the steps).
 * Without JavaScript the three mockups stay in a column.
 */
export function ViewsStage({ className, children }: { className: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const steps = [...element.querySelectorAll<HTMLElement>("[data-view-step]")];
    const panels = [...element.querySelectorAll<HTMLElement>("[data-view-panel]")];
    const keys = steps.map((step) => step.dataset.viewStep ?? "");
    const activate = (key: string) => {
      for (const step of steps) step.dataset.active = String(step.dataset.viewStep === key);
      for (const panel of panels) panel.dataset.active = String(panel.dataset.viewPanel === key);
    };
    element.dataset.enhanced = "true";
    const fixed = () => document.documentElement.hasAttribute("data-fg-fixed");
    const section = element.closest("section");
    const pin = section?.querySelector<HTMLElement>("[data-view-pin]") ?? null;

    // Pinned (fixed desktop mode): progress through the section picks the step. Everything is measured with
    // getBoundingClientRect, and turned into scroll pixels with the page's own ratio, so it holds under CSS zoom.
    const headerBottom = () => document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
    const pinnedProgress = () => {
      if (!section || !pin) return 0;
      const travel = section.getBoundingClientRect().height - pin.getBoundingClientRect().height;
      return travel > 0 ? Math.min(1, Math.max(0, (headerBottom() - section.getBoundingClientRect().top) / travel)) : 0;
    };
    // Cheap (a few rectangles), so it runs in the scroll event itself and never lags a frame behind.
    const onScroll = () => {
      if (!fixed()) return;
      const index = Math.min(keys.length - 1, Math.floor(pinnedProgress() * keys.length));
      if (steps[index]?.dataset.active !== "true") activate(keys[index]);
    };
    const onClick = (event: MouseEvent) => {
      if (!fixed() || !section || !pin) return;
      const target = event.target as HTMLElement;
      const step = target.closest<HTMLElement>("[data-view-step]");
      if (!step || target.closest("a")) return;
      const index = keys.indexOf(step.dataset.viewStep ?? "");
      const travel = section.getBoundingClientRect().height - pin.getBoundingClientRect().height;
      // Distance on screen from the pinned start to the middle of this step's share, then in scroll pixels.
      const onScreen = section.getBoundingClientRect().top - headerBottom() + travel * ((index + 0.5) / keys.length);
      const pagePerScreen = document.documentElement.scrollHeight / Math.max(1, document.documentElement.getBoundingClientRect().height);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: window.scrollY + onScreen * pagePerScreen, behavior: reduce ? "auto" : "smooth" });
    };

    // Not pinned: the step crossing the middle of the window.
    const observer = new IntersectionObserver((entries) => {
      if (fixed()) return;
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      const key = (visible?.target as HTMLElement | undefined)?.dataset.viewStep;
      if (key) activate(key);
    }, { rootMargin: "-40% 0px -40% 0px", threshold: [0, 0.25, 0.5, 1] });
    steps.forEach((step) => observer.observe(step));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    element.addEventListener("click", onClick);
    onScroll();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      element.removeEventListener("click", onClick);
    };
  }, []);

  return <div ref={root} className={className}>{children}</div>;
}
