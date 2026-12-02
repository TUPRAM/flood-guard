/**
 * Figures for the "Why FloodGuard" landing.
 *
 * Subdistrict scores are read from the published case file (case SE1), so the landing never restates them by hand.
 * The district-wide counts below come from repository documents; `figures.test.ts` checks each one against its source
 * text, so a change in the analysis that is not carried here fails the tests.
 */
import se1 from "../../../public/planning-overlays/mae-sai-2024/se1.json";

export type RankKey = "flooded" | "priority";

export interface SubdistrictFigure {
  id: string;
  en: string;
  th: string;
  /** Flood Preparedness Priority Score, 0-100, rounded to one decimal. */
  fpps: number;
  actionClass: "A" | "B" | "C" | "D" | "E";
  confidence: string;
  /** Share of the subdistrict's non-permanent-water land inside the flood layer, 0-1. */
  floodedShare: number;
  /** Share of residents whose cell centre lies inside the flood layer, 0-1. */
  exposedShare: number;
  /** The five FPPS parts, each 0-100, rounded to whole numbers. */
  parts: { floodLikelihood: number; exposure: number; accessGap: number; roadCriticality: number; vulnerability: number };
}

interface Se1Row {
  unit_id: string;
  unit_name_en: string;
  unit_name_th: string;
  fpps_0_100: number;
  action_class: string;
  confidence: { confidence_class: string };
  components: {
    flood_likelihood_0_100: { flooded_share: number; value_0_100: number };
    exposure_0_100: { exposed_share: number; value_0_100: number };
    access_gap_0_100: { value_0_100: number };
    road_criticality_0_100: { value_0_100: number };
    vulnerability_context_0_100: { value_0_100: number };
  };
}

const ACTION_CLASSES = new Set(["A", "B", "C", "D", "E"]);

/** The eight Mae Sai subdistricts of case SE1, in file order. */
export function subdistrictFigures(rows: readonly Se1Row[] = se1.rows as Se1Row[]): SubdistrictFigure[] {
  return rows.map((row) => {
    if (!ACTION_CLASSES.has(row.action_class)) throw new Error(`Unknown action class ${row.action_class} for ${row.unit_id}`);
    return {
      id: row.unit_id,
      en: row.unit_name_en,
      th: row.unit_name_th,
      fpps: Math.round(row.fpps_0_100 * 10) / 10,
      actionClass: row.action_class as SubdistrictFigure["actionClass"],
      confidence: row.confidence.confidence_class,
      floodedShare: row.components.flood_likelihood_0_100.flooded_share,
      exposedShare: row.components.exposure_0_100.exposed_share,
      parts: {
        floodLikelihood: Math.round(row.components.flood_likelihood_0_100.value_0_100),
        exposure: Math.round(row.components.exposure_0_100.value_0_100),
        accessGap: Math.round(row.components.access_gap_0_100.value_0_100),
        roadCriticality: Math.round(row.components.road_criticality_0_100.value_0_100),
        vulnerability: Math.round(row.components.vulnerability_context_0_100.value_0_100),
      },
    };
  });
}

/**
 * Order subdistricts by flooded land or by priority score, highest first; ties fall back to the unit id so the
 * order is stable. Returns a map from unit id to its 0-based position.
 */
export function rankPositions(figures: readonly SubdistrictFigure[], key: RankKey): Map<string, number> {
  const value = (figure: SubdistrictFigure) => (key === "flooded" ? figure.floodedShare : figure.fpps);
  const ordered = [...figures].sort((a, b) => value(b) - value(a) || a.id.localeCompare(b.id));
  return new Map(ordered.map((figure, index) => [figure.id, index]));
}

/** Case SE1 metadata shown next to the ranking. */
export const caseSe1 = {
  title: se1.case.title_en,
  sourceTimestamp: se1.source_timestamp,
  operationalStatus: se1.operational_status,
  officialWarning: se1.official_warning,
};

/** District-wide and Ko Chang figures, each with the document it comes from. */
export const districtFigures = {
  floodShareOfDisasters: {
    floods: 1046,
    events: 1755,
    source: "AHA Centre, disaster events recorded in ASEAN, 1 January to 29 December 2024",
  },
  residents: { value: 81837, source: "docs/flood_input_comparison.md" },
  residentsInsideFloodLayer: { value: 17930, source: "docs/flood_input_comparison.md" },
  residentsLosingEveryRoute: { value: 21710, source: "docs/flood_input_comparison.md" },
  floodInputSpread: { low: 210, high: 66810, source: "docs/flood_input_comparison.md" },
  koChang: {
    residentsWithRoute: 5972,
    regainWithRoad1: { strict: 3670, central: 3369, permissive: 2876 },
    road1: "OpenStreetMap way 206803562, an unnamed road in Si Mueang Chum, about 1.24 km",
    source: "docs/ko_chang_road_check.md",
  },
  weightingShareKoChangFirst: { value: 0.912, draws: 200000, source: "docs/fpps_weight_sensitivity.md" },
} as const;

/** Whole-percent share, for display. */
export const percent = (part: number, whole: number) => Math.round((part / whole) * 100);
