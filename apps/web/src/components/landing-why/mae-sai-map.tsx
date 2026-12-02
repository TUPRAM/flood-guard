import map from "@/lib/landing-why/mae-sai-map.json";
import type { SubdistrictFigure } from "@/lib/landing-why/figures";

import styles from "./why-landing.module.css";

type Variant = "place" | "rank" | "focus" | "mini-water" | "mini-priority";

interface MaeSaiMapProps {
  variant: Variant;
  figures: readonly SubdistrictFigure[];
  /** Accessible description of what this map shows; empty for a decorative copy. */
  label: string;
}

const KO_CHANG = "TH570903";
const SI_MUEANG_CHUM = "TH570905";
/** The shapes live in a static SVG sprite (scripts/build-landing-why-map.mjs), not in the page's HTML. */
const areaRef = (id: string) => `${map.sprite}#fg-area-${id}`;
const roadsRef = `${map.sprite}#fg-roads`;

/** Fill for flooded share of land, in the water ramp. */
export function floodedFill(share: number): string {
  if (share >= 0.5) return "var(--p4)";
  if (share >= 0.35) return "var(--p3)";
  if (share >= 0.15) return "var(--p2)";
  if (share >= 0.05) return "var(--p1)";
  return "#ffffff";
}

/** Fill for the Flood Preparedness Priority Score bands of the design guidelines. */
export function priorityFill(fpps: number): string {
  if (fpps >= 75) return "var(--p4)";
  if (fpps >= 50) return "var(--p3)";
  if (fpps >= 25) return "var(--p2)";
  return "var(--p1)";
}

/**
 * Page-wide map definitions: the filter that colours the flood layer. The shapes themselves come from the sprite and
 * carry no fill or stroke of their own, so each <use> styles them.
 */
export function MaeSaiMapDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <filter id="fg-water" colorInterpolationFilters="sRGB">
          {/* The source raster is 1-bit: white inside the flood layer, black outside. White becomes the shallow-water tone, black transparent. */}
          <feColorMatrix type="matrix" values="0 0 0 0 0.553 0 0 0 0 0.753 0 0 0 0 0.894 0.88 0 0 0 0" />
        </filter>
      </defs>
    </svg>
  );
}

function bounds(ids: readonly string[]) {
  const boxes = map.areas.filter((area) => ids.includes(area.id)).map((area) => area.bounds);
  return {
    minX: Math.min(...boxes.map((box) => box[0])), minY: Math.min(...boxes.map((box) => box[1])),
    maxX: Math.max(...boxes.map((box) => box[2])), maxY: Math.max(...boxes.map((box) => box[3])),
  };
}

const pct = (share: number) => `${Math.round(share * 100)}%`;

export function MaeSaiMap({ variant, figures, label }: MaeSaiMapProps) {
  const byId = new Map(figures.map((figure) => [figure.id, figure]));
  const mini = variant === "mini-water" || variant === "mini-priority";
  let viewBox = `0 0 ${map.width} ${map.height}`;
  if (variant === "focus") {
    const box = bounds([KO_CHANG, SI_MUEANG_CHUM]);
    const pad = 36;
    viewBox = `${Math.round(box.minX - pad)} ${Math.round(box.minY - pad)} ${Math.round(box.maxX - box.minX + pad * 2)} ${Math.round(box.maxY - box.minY + pad * 2)}`;
  }
  const a11y: React.SVGProps<SVGSVGElement> = label ? { role: "img", "aria-label": label } : { "aria-hidden": true, focusable: false };

  return (
    <svg className={styles.map} viewBox={viewBox} preserveAspectRatio={variant === "mini-water" ? "xMidYMid slice" : "xMidYMid meet"} {...a11y}>
      {map.areas.map((area) => {
        const figure = byId.get(area.id);
        const style = figure && variant === "rank"
          ? ({ "--fill-flooded": floodedFill(figure.floodedShare), "--fill-priority": priorityFill(figure.fpps) } as React.CSSProperties)
          : variant === "mini-priority" && figure ? { fill: priorityFill(figure.fpps) } : undefined;
        const focus = variant === "focus" && area.id === KO_CHANG;
        return <use key={area.id} href={areaRef(area.id)} className={`${styles.mapLand}${focus ? ` ${styles.mapFocus}` : ""}`} style={style} />;
      })}
      {variant !== "mini-priority" && (
        <image className={styles.envelope} href={map.envelope.href} x={map.envelope.x} y={map.envelope.y} width={map.envelope.width} height={map.envelope.height} preserveAspectRatio="none" filter="url(#fg-water)" />
      )}
      {!mini && <use href={roadsRef} className={styles.mapRoads} />}
      {map.areas.map((area) => <use key={`${area.id}-edge`} href={areaRef(area.id)} fill="none" stroke="#0c2740" strokeWidth={mini ? 2.4 : 1.6} strokeLinejoin="round" opacity={0.75} />)}
      {!mini && map.health.map(([x, y]) => <circle key={`${x}-${y}`} className={styles.mapHealth} cx={x} cy={y} r={variant === "focus" ? 7 : 6} />)}
      {variant === "rank" && map.areas.map((area) => {
        const figure = byId.get(area.id);
        if (!figure) return null;
        const [x, y] = area.label;
        return (
          <g key={`${area.id}-label`} aria-hidden="true">
            <text className={styles.mapLabel} x={x} y={y - 6} lang="th">{area.th}</text>
            <text className={`${styles.mapValue} ${styles.mapValueFlooded}`} x={x} y={y + 18}>{pct(figure.floodedShare)}</text>
            <text className={`${styles.mapValue} ${styles.mapValuePriority}`} x={x} y={y + 18}>{figure.fpps.toFixed(1)} · {figure.actionClass}</text>
          </g>
        );
      })}
      {variant === "place" && map.areas.map((area) => {
        const [x, y] = area.label;
        return (
          <g key={`${area.id}-label`} aria-hidden="true">
            <text className={styles.mapLabel} x={x} y={y} lang="th">{area.th}</text>
            <text className={styles.mapLabelEn} x={x} y={y + 18}>{area.en}</text>
          </g>
        );
      })}
      {variant === "focus" && (
        <>
          {[KO_CHANG, SI_MUEANG_CHUM].map((id) => {
            const area = map.areas.find((item) => item.id === id)!;
            return (
              <g key={`${id}-label`} aria-hidden="true">
                <text className={styles.mapLabel} x={area.label[0]} y={area.label[1]} lang="th">{area.th}</text>
                <text className={styles.mapLabelEn} x={area.label[0]} y={area.label[1] + 20}>{area.en}</text>
              </g>
            );
          })}
          <g className={styles.road1Marker} aria-hidden="true">
            <circle className={styles.road1Pulse} cx={map.road1[0]} cy={map.road1[1]} r={16} />
            <circle cx={map.road1[0]} cy={map.road1[1]} r={9} />
          </g>
          <g className={styles.road1Tag} aria-hidden="true">
            <rect x={map.road1[0] + 18} y={map.road1[1] - 17} width={84} height={34} rx={7} />
            <text x={map.road1[0] + 60} y={map.road1[1] + 6} textAnchor="middle">Road 1</text>
          </g>
        </>
      )}
    </svg>
  );
}

export const mapCredits = map.credits;
