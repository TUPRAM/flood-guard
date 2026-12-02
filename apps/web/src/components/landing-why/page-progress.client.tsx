"use client";

import { useEffect, useRef, useState } from "react";

import styles from "./why-landing.module.css";

export interface PageAct { id: string; label: string; }

/**
 * The page's scroll rail, in place of the native scrollbar on devices with a mouse: one segment per act, as long as
 * the act's share of the page, each filling as the reader moves through it. Hovering the rail shows the act labels
 * (click one to jump), and the rail can be dragged like a scrollbar. Over a navy band it switches to its light ink.
 * Touch devices keep their native scrollbar and get a thin progress bar along the top.
 *
 * The rail repeats the header navigation, so it is hidden from assistive technology and kept out of the tab order.
 */
export function PageProgress({ acts }: { acts: readonly PageAct[] }) {
  const railRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const segmentRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    // Switch the rail on (and the native scrollbar off) only now that this script runs.
    document.documentElement.dataset.fgRail = "on";
    let frame = 0;
    const update = () => {
      frame = 0;
      const viewport = window.innerHeight;
      const total = document.documentElement.scrollHeight;
      const maxScroll = Math.max(1, total - viewport);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
      // A point that runs from the top of the page to its bottom as the page scrolls, so the last act fills too.
      const point = window.scrollY + viewport * progress;
      const sections = acts.map((act) => document.getElementById(act.id));
      const tops = sections.map((section) => (section ? section.getBoundingClientRect().top + window.scrollY : 0));
      let current = 0;
      sections.forEach((section, index) => {
        const segment = segmentRefs.current[index];
        if (!section || !segment) return;
        const top = index === 0 ? 0 : tops[index];
        const bottom = index + 1 < tops.length ? tops[index + 1] : total;
        const height = Math.max(1, bottom - top);
        segment.style.flexGrow = String(height / total);
        segment.style.setProperty("--fill", Math.min(1, Math.max(0, (point - top) / height)).toFixed(4));
        if (point >= top) current = index;
      });
      segmentRefs.current.forEach((segment, index) => { if (segment) segment.dataset.current = String(index === current); });
      // Light ink when the band behind the rail's middle is navy.
      const rail = railRef.current;
      if (rail) {
        const behind = document.elementsFromPoint(window.innerWidth - 4, viewport / 2).find((element) => !rail.contains(element));
        rail.dataset.ground = behind?.closest("[data-ground='dark']") ? "dark" : "light";
      }
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      delete document.documentElement.dataset.fgRail;
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [acts]);

  // Dragging the track scrolls the page like a scrollbar thumb.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const scrollTo = (clientY: number) => {
      const rect = track.getBoundingClientRect();
      const share = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
      window.scrollTo({ top: share * (document.documentElement.scrollHeight - window.innerHeight), behavior: "instant" as ScrollBehavior });
    };
    let active = false;
    const down = (event: PointerEvent) => {
      if ((event.target as HTMLElement).closest("button")) return;
      active = true;
      setDragging(true);
      track.setPointerCapture(event.pointerId);
      scrollTo(event.clientY);
      event.preventDefault();
    };
    const move = (event: PointerEvent) => { if (active) scrollTo(event.clientY); };
    const up = () => { active = false; setDragging(false); };
    track.addEventListener("pointerdown", down);
    track.addEventListener("pointermove", move);
    track.addEventListener("pointerup", up);
    track.addEventListener("pointercancel", up);
    return () => {
      track.removeEventListener("pointerdown", down);
      track.removeEventListener("pointermove", move);
      track.removeEventListener("pointerup", up);
      track.removeEventListener("pointercancel", up);
    };
  }, []);

  const jump = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <>
      <nav ref={railRef} className={styles.rail} aria-hidden="true" data-dragging={dragging} data-ground="light">
        <ol ref={trackRef} className={styles.railTrack}>
          {acts.map((act, index) => (
            <li key={act.id} ref={(node) => { segmentRefs.current[index] = node; }} className={styles.railSegment} data-current={index === 0}>
              <button type="button" tabIndex={-1} className={styles.railLabel} onClick={() => jump(act.id)}>{act.label}</button>
            </li>
          ))}
        </ol>
      </nav>
      <div ref={barRef} className={styles.progress} aria-hidden="true" />
    </>
  );
}
