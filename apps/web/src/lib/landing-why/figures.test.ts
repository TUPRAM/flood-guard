import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import map from "./mae-sai-map.json";
import { districtFigures, percent, rankPositions, subdistrictFigures } from "./figures";

const doc = (path: string) => readFileSync(fileURLToPath(new URL(`../../../../../${path}`, import.meta.url)), "utf8");
const thousands = (value: number) => value.toLocaleString("en-US");

describe("landing subdistrict figures", () => {
  const figures = subdistrictFigures();
  const byName = new Map(figures.map((figure) => [figure.en, figure]));

  it("reads all eight Mae Sai subdistricts from case SE1", () => {
    expect(figures).toHaveLength(8);
    expect(byName.get("Ko Chang")).toMatchObject({ fpps: 78.5, actionClass: "B" });
    expect(byName.get("Mae Sai")).toMatchObject({ fpps: 70.7, actionClass: "D" });
    // The hero phone shows Ko Chang's parts: every resident with a route loses it, about a third live in the water.
    expect(byName.get("Ko Chang")!.parts).toMatchObject({ accessGap: 100, roadCriticality: 100, exposure: 37 });
    for (const figure of figures) {
      const { floodLikelihood, exposure, accessGap, roadCriticality, vulnerability } = figure.parts;
      const weighted = 0.3 * floodLikelihood + 0.25 * exposure + 0.2 * accessGap + 0.15 * roadCriticality + 0.1 * vulnerability;
      expect(Math.abs(weighted - figure.fpps)).toBeLessThan(1);
    }
    for (const figure of figures) {
      expect(figure.floodedShare).toBeGreaterThanOrEqual(0);
      expect(figure.floodedShare).toBeLessThanOrEqual(1);
      expect(figure.confidence).toBeTruthy();
    }
  });

  it("puts Mae Sai town first by flooded land and Ko Chang first by priority", () => {
    const flooded = rankPositions(figures, "flooded");
    const priority = rankPositions(figures, "priority");
    expect(flooded.get(byName.get("Mae Sai")!.id)).toBe(0);
    expect(priority.get(byName.get("Ko Chang")!.id)).toBe(0);
    expect(byName.get("Ko Chang")!.floodedShare).toBeLessThan(byName.get("Mae Sai")!.floodedShare);
  });

  it("gives every subdistrict a distinct position in both orders", () => {
    for (const key of ["flooded", "priority"] as const) {
      const positions = [...rankPositions(figures, key).values()].sort((a, b) => a - b);
      expect(positions).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    }
  });

  it("breaks ties by unit id", () => {
    const tied = figures.slice(0, 2).map((figure) => ({ ...figure, floodedShare: 0.5 }));
    const positions = rankPositions(tied, "flooded");
    const [first] = [...tied].sort((a, b) => a.id.localeCompare(b.id));
    expect(positions.get(first.id)).toBe(0);
  });

  it("draws a map area for every scored subdistrict", () => {
    expect(new Set(map.areas.map((area) => area.id))).toEqual(new Set(figures.map((figure) => figure.id)));
  });
});

describe("landing district figures match their source documents", () => {
  it("flood input comparison", () => {
    const text = doc("docs/flood_input_comparison.md");
    expect(text).toContain(`The district has ${thousands(districtFigures.residents.value)} modelled residents`);
    expect(text).toMatch(new RegExp(`Season layer, district only \\| 77\\.2 km² \\| ${thousands(districtFigures.residentsInsideFloodLayer.value)} \\|.*\\| ${thousands(districtFigures.residentsLosingEveryRoute.value)} \\|`));
    expect(text).toContain(`| ${thousands(districtFigures.floodInputSpread.high)} |`);
    expect(text).toContain(`| ${districtFigures.floodInputSpread.low} |`);
  });

  it("Ko Chang road check", () => {
    const text = doc("docs/ko_chang_road_check.md");
    const { residentsWithRoute, regainWithRoad1 } = districtFigures.koChang;
    for (const [level, count] of Object.entries(regainWithRoad1)) {
      expect(text).toContain(`all ${thousands(residentsWithRoute)} | ${thousands(count)} (${percent(count, residentsWithRoute)}%)`);
      expect(level).toMatch(/strict|central|permissive/);
    }
    expect(text).toContain("way 206803562");
  });

  it("weight sensitivity", () => {
    expect(doc("docs/fpps_weight_sensitivity.md")).toContain(`| Ko Chang is first | ${(districtFigures.weightingShareKoChangFirst.value * 100).toFixed(1)}% |`);
  });

  it("rounds the shares the page states in words", () => {
    const { floods, events } = districtFigures.floodShareOfDisasters;
    expect(Math.round((floods / events) * 10)).toBe(6);
    expect(Math.round(districtFigures.residents.value / districtFigures.residentsInsideFloodLayer.value)).toBe(5);
  });
});
