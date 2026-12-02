# Landing: "Why FloodGuard"

The competition root (`/`) is the problem-first landing chosen on 2 December 2026
(direction 6 of the landing study). It replaces the illustrated scroll story,
whose code stays in `apps/web/src/components/landing-v1/` but is no longer
mounted. Design rules: `docs/design-guidelines.md` (one blue palette).

## What the page says, in order

| Act | Anchor | Message | Figures and their source |
| --- | --- | --- | --- |
| Why | `#why` | About 6 in 10 disasters recorded in ASEAN in 2024 were floods. Warnings say when, flood maps say where; FloodGuard answers what now. | 1,046 of 1,755 events, AHA Centre, 1 Jan to 29 Dec 2024 |
| I The gap | `#gap` | When and where exist; "what now?" is missing. | none |
| II Mae Sai | `#mae-sai` | About 1 in 5 residents lived inside the 2024 flood layer, and more people lost every road route than were flooded. | 17,930 inside, 21,710 lose every route, 81,837 residents: `docs/flood_input_comparison.md` (season layer, district only, central level) |
| III Turning point | `#turning-point` | Ordered by flooded land, Mae Sai town is first; ordered by priority, Ko Chang is. | Scores, classes and flooded shares read at build time from `public/planning-overlays/mae-sai-2024/se1.json`; 91.2% of 200,000 weightings: `docs/fpps_weight_sensitivity.md` |
| IV Road 1 | `#road-1` | Keeping one road open gives 56% of Ko Chang's residents a route back. | 3,369 of 5,972 (strict 3,670, permissive 2,876), OSM way 206803562: `docs/ko_chang_road_check.md` |
| V Three views | `#three-views` | One flood map with a view for residents, planners and analysts, each linked to its workspace. | Simplified mockups drawn for the page, labelled as such |
| VI Limits | `#limits` | How a priority is made, what every number assumes, what FloodGuard does not claim. | 210 to 66,810 residents depending only on the flood map: `docs/flood_input_comparison.md` |
| Next | `#next` | Check Road 1 with the people who know it; links to Public, Planning, Studio. | none |

Every figure is already published in this repository; the landing adds none.
`apps/web/src/lib/landing-why/figures.test.ts` checks each hard-coded number
against the text of its source document, so a change in the analysis that is
not carried to the landing fails the tests.

## How the page guides the reader

Borrowed from akaiito.ai's acts, tickers and recurring app mockups, in the
FloodGuard palette:

- **Numbered acts** (I to VI), each opening with its question.
- **The scroll rail** (after pram-portfolio.com) replaces the native
  scrollbar on devices with a mouse: one segment per act, as long as the act's
  share of the page, each filling as the reader moves through it. Hovering the
  rail shows the act labels (click one to jump; the current one is bold), the
  rail can be dragged like a scrollbar, and it switches to light ink over the
  navy bands (`data-ground="dark"`). It repeats the header navigation, so it is
  hidden from assistive technology. Touch screens keep their native scrollbar
  and get a thin progress bar along the top.
- **Recurring app mockups**: in act V a sticky stage swaps the Public phone,
  the Planning window and the Studio record as the reader passes each question.
- **A ticker** between the hero and act I repeats the place, the scale and the
  two honesty lines (not real-time, not an official warning).

A route line drawn through the page as the reader scrolled was tried and
removed on 2 December 2026 at the owner's request: it distracted from the
content.

Everything is server-rendered. Without JavaScript the ranking shows the
flooded-land order with its note, the three mockups stand in a column, and the
rail stays hidden with the native scrollbar in place: the rail switches itself
on (`html[data-fg-rail="on"]`) only once its script runs.

The map geometry is defined once per page (`MaeSaiMapDefs`) and every map draws
it with SVG `<use>`: the landing's HTML is part of the blocking offline
installation, which has a 12 MB budget.

## The map

`apps/web/scripts/build-landing-why-map.mjs` writes
`apps/web/src/lib/landing-why/mae-sai-map.json` from files already in
`public/studies/mae-sai-2024-timeline/r5/`: the HDX COD-AB tambon boundaries,
OpenStreetMap trunk and primary roads and health facilities, and the bounds of
the UNOSAT/GISTDA product 4009 raster. The page draws the existing
`unosat4009/envelope.png` inside those bounds (an SVG colour filter turns its
white cells into the shallow-water tone); the layer is not copied or changed.
Credits are shown under the map. Road 1 is drawn at the approximate position
given in `docs/ko_chang_road_check.md`.

Rebuild after any change to those inputs:

```text
node apps/web/scripts/build-landing-why-map.mjs
```

## Not done yet

- Thai version of the landing (the workspaces are bilingual; this page is
  English only, like the one it replaces).
- The smoke scripts written for the artwork landing
  (`landing-smoke.mjs`, `landing-browser-smoke.mjs`,
  `landing-continuous-smoke.mjs`, `desktop-landing-smoke.mjs`) check the old
  page and are not part of `verify:frontend`; retire or rewrite them.
- The root still mounts `LandingArtworkCache`, so after first paint the
  service worker saves the old illustrated artwork, which this page no longer
  shows. It is kept so the offline pipeline and its checks
  (`sw.js`, `write-offline-assets.mjs`, `profile-artifact-smoke.mjs`,
  `browser-offline-smoke.mjs`, `landing-offline-policy.test.mjs`) behave as
  before; retiring the artwork list is its own change.
