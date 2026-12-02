"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Lets a block rise into view the first time it is scrolled to. Visible from the start without JavaScript, when the
 * reader asks for reduced motion, and when the block is already on screen at load, so nothing is ever hidden at rest.
 */
export function Reveal({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (element.getBoundingClientRect().top < window.innerHeight * 0.85) {
      element.dataset.reveal = "shown";
      return;
    }
    element.dataset.reveal = "hidden";
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        element.dataset.reveal = "shown";
        observer.disconnect();
      }
    }, { rootMargin: "0px 0px -18% 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={className}>{children}</div>;
}
