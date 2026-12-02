"use client";

import { useEffect, useRef } from "react";

import styles from "./why-landing.module.css";

export interface PageAct { id: string; label: string; }

/**
 * Where the reader is in the story: a water gauge on the right on wide screens (its fill rises as the page scrolls,
 * and each tick links to an act), and a thin progress bar along the top on smaller screens.
 */
export function PageProgress({ acts }: { acts: readonly PageAct[] }) {
  const fillRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const viewport = window.innerHeight;
      const scrollable = document.documentElement.scrollHeight - viewport;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      if (fillRef.current) fillRef.current.style.height = `calc(${progress * 100}% - 8px)`;
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
      let current = 0;
      acts.forEach((act, index) => {
        const element = document.getElementById(act.id);
        if (element && element.getBoundingClientRect().top <= viewport * 0.5) current = index;
      });
      linkRefs.current.forEach((link, index) => {
        if (!link) return;
        if (index === current) link.setAttribute("aria-current", "step");
        else link.removeAttribute("aria-current");
      });
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [acts]);

  return (
    <>
      <nav className={styles.gauge} aria-label="Sections of this page">
        <span ref={fillRef} className={styles.gaugeFill} aria-hidden="true" />
        <ol>
          {acts.map((act, index) => (
            <li key={act.id}>
              <a ref={(node) => { linkRefs.current[index] = node; }} href={`#${act.id}`}><span>{act.label}</span></a>
            </li>
          ))}
        </ol>
      </nav>
      <div ref={barRef} className={styles.progress} aria-hidden="true" />
    </>
  );
}
