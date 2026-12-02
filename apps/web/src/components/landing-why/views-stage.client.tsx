"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Enhances the "three views" section: while a reader scrolls past the resident, planner and analyst steps, the
 * matching mockup is shown in the sticky stage beside them. Without JavaScript the three mockups stay in a column.
 */
export function ViewsStage({ className, children }: { className: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const steps = [...element.querySelectorAll<HTMLElement>("[data-view-step]")];
    const panels = [...element.querySelectorAll<HTMLElement>("[data-view-panel]")];
    const activate = (key: string) => {
      for (const step of steps) step.dataset.active = String(step.dataset.viewStep === key);
      for (const panel of panels) panel.dataset.active = String(panel.dataset.viewPanel === key);
    };
    element.dataset.enhanced = "true";
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      const key = (visible?.target as HTMLElement | undefined)?.dataset.viewStep;
      if (key) activate(key);
    }, { rootMargin: "-40% 0px -40% 0px", threshold: [0, 0.25, 0.5, 1] });
    steps.forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, []);

  return <div ref={root} className={className}>{children}</div>;
}
