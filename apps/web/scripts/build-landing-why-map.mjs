#!/usr/bin/env node
/**
 * Build the small Mae Sai map that the "Why FloodGuard" landing draws as inline SVG.
 *
 * Inputs (all already published in this repository, each with its own credit and licence):
 *   - public/studies/mae-sai-2024-timeline/r5/tambons.geojson   HDX Thailand COD-AB tambon boundaries
 *   - public/studies/mae-sai-2024-timeline/r5/roads.geojson     OpenStreetMap roads (trunk and primary kept)
 *   - public/studies/mae-sai-2024-timeline/r5/facilities.geojson OpenStreetMap health facilities
 *   - public/studies/mae-sai-2024-timeline/r5/unosat4009/envelope.json  bounds of the UNOSAT/GISTDA 4009 raster
 *
 * Output: public/landing-why/mae-sai-map.svg (the shapes, as an SVG sprite) and src/lib/landing-why/mae-sai-map.json
 * (labels, bounds and placements), in Web Mercator coordinates scaled to a 1000-unit-wide frame.
 * The flood layer itself is not copied: the page draws the existing envelope.png inside its published bounds.
 *
 * Usage: node scripts/build-landing-why-map.mjs
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const read = (path) => JSON.parse(readFileSync(root(path), "utf8"));
const study = "public/studies/mae-sai-2024-timeline/r5";

const tambons = read(`${study}/tambons.geojson`);
const roads = read(`${study}/roads.geojson`);
const facilities = read(`${study}/facilities.geojson`);
const envelope = read(`${study}/unosat4009/envelope.json`);

const WIDTH = 1000;
const PAD = 16;
const mercY = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const rad = (lon) => (lon * Math.PI) / 180;

let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
for (const feature of tambons.features) {
  for (const [lon, lat] of feature.geometry.coordinates[0]) {
    const x = rad(lon), y = mercY(lat);
    minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
}
const scale = (WIDTH - PAD * 2) / (maxX - minX);
const height = Math.round((maxY - minY) * scale + PAD * 2);
const project = ([lon, lat]) => [PAD + (rad(lon) - minX) * scale, PAD + (maxY - mercY(lat)) * scale];
const round = (value) => Math.round(value * 10) / 10;

/** Douglas-Peucker simplification on projected points. */
function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const [ax, ay] = points[0], [bx, by] = points[points.length - 1];
  let index = 0, distance = 0;
  for (let i = 1; i < points.length - 1; i += 1) {
    const [px, py] = points[i];
    const dx = bx - ax, dy = by - ay;
    const length = Math.hypot(dx, dy) || 1;
    const d = Math.abs(dy * px - dx * py + bx * ay - by * ax) / length;
    if (d > distance) { distance = d; index = i; }
  }
  if (distance <= tolerance) return [points[0], points[points.length - 1]];
  return [...simplify(points.slice(0, index + 1), tolerance).slice(0, -1), ...simplify(points.slice(index), tolerance)];
}
/** A closed ring starts and ends on the same point, so simplify it as two halves split at the farthest point. */
function simplifyRing(ring, tolerance) {
  const [sx, sy] = ring[0];
  let far = 1, best = -1;
  ring.forEach(([x, y], index) => { const d = Math.hypot(x - sx, y - sy); if (d > best) { best = d; far = index; } });
  return [...simplify(ring.slice(0, far + 1), tolerance).slice(0, -1), ...simplify(ring.slice(far), tolerance)];
}
/** [minX, minY, maxX, maxY] of a path written by pathOf. */
function boundsOf(d) {
  const values = [...d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)]);
  return [Math.min(...values.map(([x]) => x)), Math.min(...values.map(([, y]) => y)), Math.max(...values.map(([x]) => x)), Math.max(...values.map(([, y]) => y))].map(round);
}
const pathOf = (points, close) => points.map(([x, y], i) => `${i ? "L" : "M"}${round(x)} ${round(y)}`).join("") + (close ? "Z" : "");

const areas = tambons.features.map((feature) => {
  const ring = feature.geometry.coordinates[0].map(project);
  const simple = simplifyRing(ring, 1.8);
  if (simple.length < 8) throw new Error(`${feature.properties.id} collapsed to ${simple.length} points`);
  // Label point: the mean of the simplified ring, good enough for these compact shapes.
  const cx = simple.reduce((sum, [x]) => sum + x, 0) / simple.length;
  const cy = simple.reduce((sum, [, y]) => sum + y, 0) / simple.length;
  return { id: feature.properties.id, en: feature.properties.en, th: feature.properties.th, d: pathOf(simple, true), label: [round(cx), round(cy)] };
});

const majorRoads = roads.features
  .filter((feature) => feature.properties.c === "trunk" || feature.properties.c === "primary")
  .map((feature) => simplify(feature.geometry.coordinates.map(project), 1.4))
  .filter((points) => points.length > 1)
  .map((points) => pathOf(points, false))
  .join("");

const health = facilities.features
  .filter((feature) => feature.properties.type === "healthcare")
  .map((feature) => project(feature.geometry.coordinates).map(round));

const [[south, west], [north, east]] = envelope.raster.bounds;
const [x0, y0] = project([west, north]);
const [x1, y1] = project([east, south]);

// Road 1, from docs/ko_chang_road_check.md: OSM way 206803562, no name, near 20.3969 N, 99.9482 E.
const road1 = project([99.9482, 20.3969]).map(round);

// The shapes go to a static SVG sprite that the page references with <use>, so they are not part of the landing's
// HTML (which counts toward the blocking offline installation). The JSON keeps labels, bounds and placements.
const SPRITE = "/landing-why/mae-sai-map.svg";
const sprite = `<svg xmlns="http://www.w3.org/2000/svg"><!-- Generated by scripts/build-landing-why-map.mjs. ${tambons.features.length} HDX Thailand COD-AB tambons; OpenStreetMap trunk and primary roads (ODbL). --><defs>${
  areas.map((area) => `<path id="fg-area-${area.id}" d="${area.d}"/>`).join("")
}<path id="fg-roads" d="${majorRoads}"/></defs></svg>\n`;
mkdirSync(root("public/landing-why"), { recursive: true });
writeFileSync(root(`public${SPRITE}`), sprite);

const output = {
  generated_by: "scripts/build-landing-why-map.mjs",
  projection: "Web Mercator, scaled to a 1000-unit-wide frame",
  width: WIDTH,
  height,
  sprite: SPRITE,
  areas: areas.map(({ id, en, th, label, d }) => ({ id, en, th, label, bounds: boundsOf(d) })),
  health,
  road1,
  envelope: {
    href: `/studies/mae-sai-2024-timeline/r5/unosat4009/${envelope.raster.file}`,
    x: round(x0), y: round(y0), width: round(x1 - x0), height: round(y1 - y0),
    credit: envelope.map_credit,
  },
  credits: [
    "Tambon boundaries: HDX Thailand COD-AB",
    "Roads and health facilities: © OpenStreetMap contributors (ODbL)",
    `Flood layer: ${envelope.credit} (CC BY-SA 4.0), used as provided`,
  ],
};

writeFileSync(root("src/lib/landing-why/mae-sai-map.json"), `${JSON.stringify(output)}\n`);
console.log(`mae-sai-map.json: ${areas.length} areas, ${majorRoads.length} road path chars, ${health.length} health points, frame ${WIDTH}x${height}`);
