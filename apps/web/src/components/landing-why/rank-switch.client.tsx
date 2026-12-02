"use client";

import { useState, type ReactNode } from "react";

import type { RankKey } from "@/lib/landing-why/figures";

import styles from "./why-landing.module.css";

/**
 * Switches the turning-point section between ordering the subdistricts by flooded land and by FloodGuard priority.
 * Everything it switches is server-rendered for both orders; this only sets `data-mode`, so the section reads
 * correctly (in flooded-land order) without JavaScript.
 */
export function RankSwitch({ heading, children }: { heading: ReactNode; children: ReactNode }) {
  const [mode, setMode] = useState<RankKey>("flooded");
  return (
    <div data-mode={mode === "flooded" ? "flooded" : "priority"}>
      <div className={styles.rankHead}>
        {heading}
        <div className={styles.switch} role="group" aria-label="Order the eight subdistricts by">
          <button type="button" aria-pressed={mode === "flooded"} onClick={() => setMode("flooded")}>By flooded land</button>
          <button type="button" aria-pressed={mode === "priority"} onClick={() => setMode("priority")}>By FloodGuard priority</button>
        </div>
      </div>
      {children}
    </div>
  );
}
