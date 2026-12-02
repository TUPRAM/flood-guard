# FloodGuard Design Guidelines

Site-wide design dictionary for every page of the FloodGuard web app
(`apps/web`). First written 2 December 2026 from the code at `3a2ffea`
(master after PR #70) and from the live site at
https://flood-guard-tau.vercel.app/. Revised the same day after the owner's
decision to use **one blue palette on every page**.

Nothing here is a generic style. Every value is taken from code that already
ships, or from a rule the repo already writes down. Where the code disagrees
with itself, this guide picks one value and says which existing value it kept.
Those picks are marked **Proposed**; they are not yet in the code, and §15
says how to get them there.

The browsable version of this guide, with live component previews, is the
private Design System artifact "FloodGuard"
(https://claude.ai/artifact/KipaNmb1cdZyk1bTVQcjkN). Keep the two in step.

## 0. How to use this guide

### 0.1 Sources

Where two sources disagree, the higher one wins:

1. `AGENTS.md`: the product mission, FPPS weights, the A–E action classes, and
   the rule that every output carries a timestamp, a confidence and its
   assumptions.
2. `docs/positioning-and-claims.md`: what the site may and may not claim.
3. This guide: the rules of look and wording.
4. Surface specs that go into more detail for one page:
   - `docs/visual-system.md`: landing scene, state vocabulary, approval
     boundary. Its palette section (warm paper, teal) is superseded by §3.
   - `docs/command_exercise_layout.md`: Command replay layout, tokens, type
     sizes, breakpoints, marker grammar.
   - `docs/journey-cinematic-story.md`: journey art direction.
   - `docs/landing-desktop-v3.md` and `docs/landing-v4-implementation.md`:
     landing scene contracts.
5. The CSS as it stands. It is evidence of what ships, not a rule.

### 0.2 Status labels

| Label | Meaning |
|---|---|
| **Rule** | Applies everywhere now. New code must follow it, and old code that breaks it is a bug. |
| **Decided** | The owner has decided it; the code still has to follow (§15). |
| **As built** | What the code does today. It is recorded so nobody has to dig for it. |
| **Proposed** | A unification this guide recommends. It is not in the code, and someone has to agree to it before it goes in. |
| **Open** | A decision only the owner can make. See §14. |

## 1. Product character

### 1.1 What FloodGuard is (Rule)

FloodGuard turns flood extent or flood probability into local decisions: who
is exposed, which roads may be cut, who loses access to care, and which
subdistrict to look at first. It is a **preparedness and rapid post-event
prioritisation tool**.

Every design choice has to keep that framing. The site must never look or
read like a live sensor, an official warning service, or a rescue dispatch
system.

### 1.2 Design principles

Each principle comes from a rule already in the repo.

1. **Evidence before emphasis.** A finding is always shown with its reason,
   its uncertainty and a reviewable next step. The design never makes a
   number look more certain than its confidence. (From the state vocabulary
   in `visual-system.md`, and AGENTS.md technical principle 3.)
2. **Exposure is not access.** The signature idea of the product is that *a
   place can stay dry while its usual connection is cut*. Layouts and
   illustrations should make the connection visible, not only the water.
3. **Say what kind of thing it is.** Each thing on screen is labelled as
   illustrative, a historical candidate, modelled, or reported, at the point
   where it is shown, not in a footnote. (From `positioning-and-claims.md`.)
4. **Colour is never the only signal.** Every state also has a shape, a dash
   pattern, a letter or a word.
5. **Plain, high-contrast surfaces for data.** Dense results sit on `canvas`
   or `surface`. No decorative gradients, no nested cards.
6. **Works offline, without WebGL, and without JavaScript.** All meaning is
   available as static content. Animation is an enhancement.
7. **Bilingual by default.** Every font stack carries Thai glyphs, and line
   heights allow for Thai marks.

### 1.3 Audiences and surfaces

| Surface | Route | Audience | Job |
|---|---|---|---|
| Landing | `/` (competition profile) | Judges, partners, first-time visitors | Explain what FloodGuard does, then route people to a workspace |
| Public preparedness | `/public/` (and `/` on the public-production build) | Households and communities | Check my area, prepare, find contacts, SOS |
| Planning | `/command/` | Planners and coordinators | Replay Mae Sai, rank subdistricts, review access |
| Studio | `/studio/` | Researchers and reviewers | Inspect studies, evidence, limits |
| Journey | `/journey/` | Pitch and storytelling | A cinematic 3D walk through one story |
| Policy and Journal | `/policy/`, `/journal/` | Reviewers, QR visitors | Methods, references |

All surfaces use one palette, one type system and one radius scale (§2–§5).

## 2. One palette (Decided, 2 December 2026)

The owner chose the blue palette of the workspaces for the whole website. The
landing's warm paper (#faf8f2) and teal (#006f78) are retired, so every page
shares one shape and colour, and the shield logo appears on every page.

The code still holds four colour families. Each maps onto the one palette:

| Family today | Defined in | Before | After |
|---|---|---|---|
| Root legacy teal | `globals.css:1-28` (`:root`) | paper `#f4f8f7`, ink `#102a34`, teal `#087f78`, navy `#073b4c` | `canvas`, `ink`, `accent`, `surface-inverse` |
| Story warm paper (retired) | `landing-v1/landing.module.css:2-8`, `journey/journey.module.css:2-8`, `policy-page.module.css:2-6`, `journal-page.module.css` | paper `#faf8f2`, ink `#152b29`, teal `#006f78`, blue `#197c9a`, amber `#9a5d0c` | `canvas`, `ink`, `accent`, `connection`, `assumed` |
| Workspace blue | `globals.css:614-629` (`.command-page, .studio-page`), `.public-page --public-*` (`:195`), `command-workspace.module.css:2-16` | paper `#eff3ff`, ink `#0c2740` / `#17253b`, accent `#08519c` / `#2454b8` | `canvas`, `ink`, `accent` |
| FG design system | `globals.css:1009-1085` (`--fg-*`, scoped to `.public-page`) | canvas `#eff4fb`, ink `#0f172a`, primary `#0f4c81` | promoted to `:root`; ink becomes navy `#0c2740` |

The Command exercise's own `--c-*` set (`mae-sai-command-exercise.module.css:16-48`)
stays as a specialisation; its values already match.

## 3. Colour

### 3.1 Brand

| Token | Value | Notes |
|---|---|---|
| Brand blue | `#0f4c81` (`accent`, `--fg-primary-700`) | The shield logo colour. 8.86:1 on white and 8.01:1 on canvas. Safe for text, icons and filled buttons with white text. |
| Logo | `apps/web/public/floodguard-logo.png` | A blue outlined shield with a breaking wave inside. 36–38px in headers, never under 24px. |
| Brand lockup | Shield, then "FloodGuard" in Manrope 800 | On every page (Decided, Q2). In workspaces the workspace name sits beneath in small caps ("PLANNING WORKSPACE"). |
| Retired | The text-only "FloodGuard." wordmark with a teal full stop | `landing-v1/landing.module.css:27-28` |

**Rule.** The logo is never recoloured, stretched or put on a busy
illustration without a plain `surface` plate. There is no white version yet;
on navy, set it on a small `surface` plate.

### 3.2 UI tokens

| Token | Value | Use | Contrast |
|---|---|---|---|
| `canvas` | `#eff4fb` | Page ground on every page | |
| `surface` | `#ffffff` | Cards, panels, dialogs, header, map labels | |
| `surface-sunken` | `#f1f5f9` | Record cards, table group rows, step circles, control tracks | |
| `accent-soft` | `#e6f1fb` | Selected navigation item and rows, icon discs | |
| `ink` | `#0c2740` | Headings and body | 13.77 on canvas, 15.22 on white |
| `ink-muted` | `#42566b` | Supporting copy | 6.85 on canvas |
| `ink-quiet` | `#526a82` | Captions, status lines | 5.08 on canvas, 5.61 on white |
| `line` | `#cdd9e6` | Borders | |
| `hairline` | `#e2e8f0` | Rules inside cards and tables | |
| `accent` | `#0f4c81` | Primary action, active navigation, links, selection | 8.01 on canvas |
| `accent-hover` | `#0a3760` | Hover and pressed | |
| `accent-text` | `#17679f` | Eyebrows, small accent text | 5.47 on canvas |
| `on-accent` | `#ffffff` | Text on accent | 8.86 |
| `focus-ring` | `#0f4c81` | 3px focus outline on light grounds | 8.01 on canvas |
| `surface-inverse` | `#0c2740` | Navy bands: exercise banner, hero or closing band, footer | |
| `surface-inverse-2` | `#06243f` | Insets inside a navy band | |
| `ink-inverse` | `#ffffff` | Text on navy | 15.22 |
| `ink-inverse-muted` | `#bdd7e7` | Supporting text on navy | 10.17 |
| `focus-ring-inverse` | `#8dc0e4` | Focus on navy | 7.82 |

### 3.3 Brand scales (As built, `--fg-*`)

| Step | Primary | Secondary (orange) | Tertiary (red) | Neutral (slate) |
|---|---|---|---|---|
| 900 | `#06243f` | | | `#0f172a` |
| 800 | `#0a3760` | | | |
| 700 | `#0f4c81` (base) | `#c2560c` (text-safe, 4.54:1) | `#b01c1c` | `#334155` |
| 600 | `#17679f` (6.04:1) | `#ea6a0f` | | `#475569` (7.58:1) |
| 500 | `#2f86c4` (= deep water) | `#f97316` (base, 2.80:1: **not** for text) | `#dc2626` (4.83:1) | `#64748b` (4.76:1) |
| 400 | | | | `#94a3b8` (disabled and decoration only) |
| 300 | `#8dc0e4` (= shallow water) | | | `#cbd5e1` |
| 200 | | | | `#e2e8f0` |
| 100 | `#d7e8f6` | `#ffe8d5` | `#fbdcdc` | `#f1f5f9` |
| 50 | `#eef4fb` | `#fff5ec` | `#fef3f3` | |

**Rule.** `#f97316` is a **fill**, never text or thin lines on white. For
orange text use step 700.

### 3.4 Data and semantic colours (Rule; shared by every surface)

Data colours are separate from the UI palette and do not change with it.

#### Water and flood

| Meaning | Value | Encoding beyond colour | Source |
|---|---|---|---|
| Modelled water, shallow (under 0.3 m) | `#8dc0e4` | Lighter tone | `flood-timeline-command-map.ts:27` |
| Modelled water, deep (0.3 m or more) and river channel | `#2f86c4` | Darker tone | same |
| Depth ramp (five steps) | `#9ecae1`, `#6baed6`, `#3182bd`, `#08519c`, `#08306b` | Legend with values | `flood-timeline.ts:1579` |
| Peak water extent | Wash rgba(47,134,196,0.10), outline `#2f6fb5` dashed | Dashed outline | `public-practice-layer.ts:50` |
| Low confidence | Colour blended 65% toward `#e2e6ec`, plus a 45° hatch | **Hatch** | `flood-timeline.ts:2008` |
| Season envelope (hindsight) | Ink stripes rgba(18,38,45,0.52) with a white edge | Hatch direction | `flood-timeline-command-map.ts:43` |

Because the two water tones equal `--fg-primary-300` and `--fg-primary-500`,
the UI never uses those two blues next to a map.

#### Roads and access

| Meaning | Value | Line style | Source |
|---|---|---|---|
| Dry or open road | `#98a3a4` | Solid, thin (context only; never means safe) | `mae-sai-command-map.tsx:132` |
| Wet road (modelled) | `#b86e00` on a white casing | **Dashed** | `COMMAND_WET_ROAD` |
| Impassable road | `#c62f24`; red is used for nothing else on a map | Solid, heavier, white casing | Command |
| Unmodelled road | `#98a3a4` | Dotted (1 5) | Command |
| Usual connection (illustrations) | `#0f4c81` (`connection`), white halo | Solid, 3–4px | Decided (was `#197c9a`) |
| Assumed interruption (illustrations) | `#b86e00` (`assumed` = `road-wet`), white halo | **Dashed** 11 7 (7 4 on phones) | Decided (was four ambers, D11) |

Hours cut off (`flood-timeline.ts:2394`): none `#7d8ba0` (weight 1), under
6 h `#f0a04b` (2.2), 6–24 h `#e0632a` (2.6), 24–48 h `#c62828` (3), 48 h or
more `#6d0f1a` (3.4). Weight grows with colour, so the ramp reads in
greyscale.

Time-track phases (`mae-sai-flood-timeline.tsx:370`): dry `#d6dee9`, onset
`#f6c453`, peak `#d7301f`, receding `#f29e4c`, gone `#9cc9b3`, always with
the phase name.

#### Line grammar (Rule)

- **Solid** means reported or observed.
- **Dashed** means modelled or assumed.
- **Dotted** means not modelled or unknown.

#### Action classes A–E (Proposed single palette, Q3)

| Class | Name (AGENTS.md) | Colour | Contrast on white |
|---|---|---|---|
| A | Protect Lives Now | `#b42318` | 6.57 |
| B | Keep Routes Open | `#c65d16` | 4.22 |
| C | Protect Essential Services | `#b88700` | 3.23 (fill only, letter in ink) |
| D | Build Resilience | `#25766d` | 5.40 |
| E | Monitor and Verify | `#5d6b78` | 5.47 |

From `lib/scenario-presentation.ts:12`; also the palette of the finals deck.
**Rule:** an action class always shows its letter. **Proposed:** retire
`PUBLIC_ACTION_CLASS_COLORS` in `geo-map.tsx:184` (a blue ramp with an amber
E). On an all-blue site a blue class ramp would read as brand colour.

#### FPPS and score bands, 0–100 (As built)

| Band | Priority (sequential) | Risk (traffic light, public only) |
|---|---|---|
| 75 or more | `#08519c` | `#dc2626` (outline `#991b1b`) |
| 50–74 | `#3182bd` | `#f97316` (outline `#c2560c`) |
| 25–49 | `#6baed6` | `#eab308` (outline `#a16207`) |
| Under 25 | `#bdd7e7` | `#16a34a` (outline `#15803d`) |

**Rule.** Every displayed score carries its band edges in the legend, plus a
confidence word (ScoreBlock, §7.6).

#### Scenario deltas and exercise incidents (As built)

Scenario tones: improves `#0f8a7b`, neutral `#6b7785`, worsens `#c43d4d`,
unavailable `#8b96a3` (`scenario-presentation.ts:20`). Exercise incidents use
Okabe–Ito, deliberately not medical-triage colours: life at risk `#D55E00`,
urgent `#E69F00`, information `#0072B2`, closed `#c3cacb`; exercise tag
`#f4b860` on navy (8.60:1); reported shelter `#17616e`.

#### Interface states (As built)

| State | Background | Border | Text | Contrast |
|---|---|---|---|---|
| Ready or calm | `#dff3ef` | `#9ed1c5` | `#075d57` | 6.71 |
| Caution, assumed, low confidence | `#fff3cd` | `#efd29b` | `#6f4d00` | 6.92 |
| Blocked or error | `#fee4e2` | `#efb2aa` | `#8e2119` | 7.31 |
| Info or evidence notice | `#eff8f6` | `#bdd9d5` | ink | 14.08 |
| Illustrative badge | `#f7e0b5` | | `#69440f` | 6.69 |

#### What amber and red mean (Rule)

Amber means **assumed, uncertain, or needs checking**; never verified
urgency. Red means **impassable**, **error**, or **class A**; never
decoration or a brand accent.

### 3.5 Contrast rules

- Body text at least 4.5:1; large text (24px, or 18.66px bold) and UI strokes
  at least 3:1.
- Fills only, never text: `#f97316`, `#f59e0b`, `#eab308`, `#6baed6`,
  `#bdd7e7`, `#98a3a4`, `#b88700`, `#8dc0e4`, and the phase colours.
- Every UI text pair in §3.2 passes; checked 2 December 2026.
- The current global focus ring `#31b9ca` is 2.35:1 on white and fails (D6).

## 4. Typography

### 4.1 Faces

All self-hosted via `@fontsource` and imported in `layout.tsx`.

| Role | Face | Stack (Rule: Thai is always second) |
|---|---|---|
| Headlines everywhere, the landing included; figures | Manrope Variable | `--fg-font-headline` |
| Body and UI | Inter Variable | `--fg-font-body` |
| Data lines, source lines, key caps | JetBrains Mono Variable | `--fg-font-label` |
| Thai | Noto Sans Thai Variable | Inside every stack |

To remove: **Plus Jakarta Sans** (base font of `.public-page` and
`.command-page`), **IBM Plex Mono** (used in `landing/landing.module.css`,
never loaded), and the undefined `var(--font-sans)`, `var(--font-mono)`,
`var(--font-body)` (D7). The landing's Inter-only heavy headlines are retired:
headlines are Manrope on every page.

### 4.2 Type scale

**Display group** (landing, journey, policy, studio titles):

| Token | Size | Weight / tracking / leading | Use |
|---|---|---|---|
| `display` | 72px, `clamp(2.5rem, 5vw, 4.5rem)`; 40px on phones | Manrope 800 / −0.04em / 1.02 | One hero headline per page |
| `title` | 48px, `clamp(2rem, 3.4vw, 3rem)`; 32px on phones | Manrope 800 / −0.035em / 1.08 | Page or chapter title |
| `section-title` | 40px, `clamp(28px, 3vw, 40px)` | Manrope 750 / −0.035em / 1.12, balance | Section h2 |
| `card-title` | 22px, `clamp(18px, 1.6vw, 22px)` | Manrope 700 / −0.02em / 1.25 | Card, tile, step h3 |
| `lead` | 20px; 17px on phones | Inter 400 / 1.5 | Paragraph under a title, `ink-muted`, within `measure` |
| `body-long` | 16px | Inter 400 / 1.7 | Reading text |
| `eyebrow` | 12px uppercase | Inter 700 / +0.07em | Label above a title, `accent-text` |

**Workspace group** (from `command_exercise_layout.md` §7, measured in the
browser): `ws-hero` 26px, `ws-figure` 19px (both Manrope), `ws-title` 16px,
`ws-strong` 14px, `ws-body` 13px, `ws-control` 12px, `ws-caption` **11px
floor**; `label-mono` 11px JetBrains Mono +0.08em.

**Rules.**
- 11px is the floor for anything a person has to read. Today 224
  declarations go below it (D9). Map attribution is the only exception.
- Tabular numbers wherever numbers line up or change over time. A unit after
  a figure is about 0.6 of its size.
- Line height 1.4 for English UI, 1.5 for Thai UI, 1.7 for Thai tags and
  chips; 1.5–1.7 for long reading text.
- Negative tracking only at 20px and above; uppercase labels +0.06–0.09em.
  Thai is never letter-spaced or uppercased.

## 5. Space, radius, elevation, grid

### 5.1 Spacing (Rule)

`space-1` 4px, `space-2` 8, `space-3` 12, `space-4` 16, `space-5` 24,
`space-6` 32, `space-7` 48, `space-8` 64 (from `globals.css:22-27` and the
Command `--c-*` tokens; 7 and 8 added). Panel padding 16px (12px on tablet),
8px between panels, 12px to the window edge, 44px minimum target
(`tap-min`), `public-column` 680px, `measure` 560px.

### 5.2 Grid and layout (Proposed)

- Landing and reading pages: 12 columns inside `container` 1240px (range
  1200–1320px); gutters 24px on tablet and desktop, 16px on phones; side
  padding 32px on desktop, 16px on phones.
- Text and media split 5 + 7 or 6 + 6; feature grids 3 or 4 across on
  desktop, 2 on tablet, 1 on phones.
- 64–112px between landing sections; 48px from a section header to its
  content; 24px between cards.
- Workspaces keep their layouts: Public's single 680px column; Command's
  420px left column, map, 340px right card and 88px time dock; Studio's
  centred reading column with two-column study cards.

### 5.3 Radius (Rule: one scale)

`--fg-radius-xs` 3px tags, `-sm` 6px chips, badges and map labels, `-md` 8px
buttons, inputs and the header, `-lg` 12px cards, panels and tiles, `-xl`
16px sheets, image frames and contained bands, `-pill` 999px. A nested corner
is the outer radius minus the padding. The landing's own 4/5/7/14px radii are
retired.

### 5.4 Elevation

| Token | Value | Use |
|---|---|---|
| `shadow-header` | `0 4px 16px rgb(12 39 64 / 6%)` | Floating page header |
| `--fg-shadow-sm` | `0 2px 8px rgb(15 23 42 / 8%)` | Resting card over a map or image |
| `--fg-shadow-md` | `0 8px 24px rgb(15 23 42 / 12%)` | Popovers, legends, map tools |
| `--fg-shadow-lg` | `0 16px 40px rgb(15 23 42 / 16%)` | Sheets and dialogs |

**Rule:** shadows are for things that float. Cards in page flow use a 1px
`line` border.

### 5.5 Inverse bands (Proposed)

A page may have one or two navy bands (`surface-inverse`): the hero or the
closing call to action, and the footer. The exercise banner is the workspace
form of the same idea. Titles in `ink-inverse`, supporting text in
`ink-inverse-muted`, buttons in their inverse forms, focus in
`focus-ring-inverse`. Never put maps, tables, charts or long text on navy;
never stack two bands.

## 6. Breakpoints (Proposed)

| Name | Query | Already used for |
|---|---|---|
| `phone` | `max-width: 599px` | Landing phone layout |
| `narrow` | `max-width: 899px` | Command short form; header links collapse |
| `tablet` | `max-width: 1099px` | Landing stacked layout (also `max-height: 759px`) |
| `ws-tablet` | `max-width: 1180px` | Command and Studio tablet layout |
| `wide` | `min-width: 1600px` | Large display type |
| `xwide` | `min-width: 1800px` | Extra-large stage |

**Rule:** write `max-width: N-1px` or `min-width: Npx`, never both 899 and
900, and mirror JavaScript media queries from one exported constant.

## 7. Component dictionary

Each component has a live preview and a guideline in the design book. In
short:

### 7.1 Navigation

- **Page header** (landing and reading pages): shield and "FloodGuard",
  section links, language toggle, one primary CTA. 64px tall, sticky,
  `surface`, 1px `line`, `fg-radius-md`, `shadow-header`. Replaces the
  wordmark-only header of `landing-v1/landing.module.css:26-37`.
- **Workspace header**: shield, product and workspace name, Public / Planning
  / Studio switcher (current one in `accent-soft` with `accent` text), EN /
  ไทย toggle as the last item.
- **Workspace card**: audience line, title, description, link row. Three
  across, 1px `line`, no shadow.
- **Chapter navigation**: only if the remade landing keeps chapters.

### 7.2 Actions

| Variant | Spec |
|---|---|
| Primary | `accent` fill, `on-accent` text, `fg-radius-md`, at least 44px |
| Secondary | `surface` fill, 1px `line`, `ink` text |
| Text | `accent` text, no box, 44px tall |
| Tool | 44px circle, `surface`, `fg-shadow-md` |
| Danger (SOS) | `--fg-tertiary-500`, press and hold, separate confirmation |
| On navy | Primary becomes a `surface` button with `ink` text; secondary a ghost with an `ink-inverse-muted` border |

**Rules:** one primary per view; ↗ for links that open another workspace,
→ for steps within a page; never under 44px (D8). **Chips** are 36px
toggles in a 44px row; pressed is `accent-soft` with `accent` border and text.

### 7.3 Status

- **Badge** (non-interactive, describes the evidence): amber
  `#f7e0b5`/`#69440f` for illustrative or not verified; neutral `surface`
  with a `line` edge for historical candidate or report only.
- **State pill**: ready, caution, blocked, always with a word.

### 7.4 Evidence

- **Finding card** (the core pattern): eyebrow, finding, one-sentence
  explanation, then Basis, Reason, Uncertainty, Next check, then a status
  footer. `surface`, 1px `line`, `fg-radius-lg`, title in Manrope.
- **Evidence card**: key–value rows of observation time, source, confidence,
  permitted use, then a plain limitation; `surface-sunken`.
- **Evidence notice**: info, caution or blocked tone; a bold claim and an
  explanation naming the source and time.
- **Exercise banner**: `surface-inverse`, amber "EXERCISE REPLAY" tag,
  "reconstructed, not real-time", "not an official warning". Required on any
  page that replays a past event.

### 7.5 Layout (intentional additions)

- **Section header**: eyebrow, `section-title`, one `lead` paragraph within
  `measure`. Fixes a pattern the landing repeats with different values.
- **Inverse band**: §5.5.
- **Feature tile**: title, a small true-to-product visual (a dashed road, a
  class tag, a pill — never an icon or stock art), one sentence; at most one
  navy tile per grid.

### 7.6 Data

- **Stat tile**: Manrope 26px tabular figure, label under it, a confidence
  pill once per group, source time nearby.
- **Score block** (intentional addition): FPPS figure, the four-band bar with
  a marker, the action-class tag, a confidence pill and a `label-mono` source
  line, together. A score never appears alone.
- **Time scrubber** (intentional addition): the Command time dock in small
  form; phase bands with their names, the unknown future hatched and labelled
  "not yet known at this hour", a navy playhead, 44px controls.
- **Action class tag**: letter tile in the class colour plus the name.
- **Timestamp line** (Rule): every output shows its source time, source and
  confidence: "Sentinel-1, 15 September 2024, 23:16 UTC · Confidence low".

### 7.7 Map

- **Legend**: each mark exactly as drawn; band edges in units; 296px,
  `surface`, `fg-shadow-md`.
- **Map label**: `surface`, 1px `connection` border, `fg-radius-sm`;
  affected labels take the `assumed` border and a second line saying it is
  assumed; a selected label is an `accent` fill. Labels are projected from
  the scene or map objects, never placed at guessed screen positions.

### 7.8 Global utilities

Skip link (44px, top-left on focus); availability pill ("Online · app pages
saved offline", hides itself on map pages); Reduce motion control (44px).

## 8. Maps and cartography

1. Basemaps are quiet: OpenStreetMap or OpenTopoMap under a `#dfe5ec` veil at
   42%, so data colours lead.
2. Layer order, bottom to top: basemap, veil, water, roads (on a white casing
   when wet or cut), area outlines, markers, labels, interface
   (`command_exercise_layout.md` §5).
3. Thai place names first, English beneath and smaller.
4. Attribution is always visible; the one exception to the 11px floor.
5. Study area outline dashed `#5f6f73`; outside it, "outside the district ·
   not modelled".
6. Never imply a safe route: a grey road means "not modelled as wet".
7. Map chrome uses `surface`, `ink` and `accent` only, never the two water
   blues.

## 9. Motion

| Use | Duration | Easing | Source |
|---|---|---|---|
| Colour, hover, pressed | 120ms | ease | Command |
| Panel or popover opens | 160ms | ease-out, rise 6–12px | Command `commandRise` |
| Scene fade out / in | 160ms / 200ms | ease-in / ease-out | `landing-v1/landing.module.css:139` |
| Section reveal on scroll | 520–700ms | `cubic-bezier(.2,.7,.2,1)` | Journey |
| Image cross-fade between states | 900ms | ease | Timeline |
| Replay playback | 1 or 4 replay hours per second | linear | Command time dock |

**Rules:** opt in with `@media (prefers-reduced-motion: no-preference)`;
offer a "Reduce motion" control on scroll-driven pages; content is visible at
rest before any animation; motion explains a change of state, never ambient
decoration; nothing flashes more than three times a second.

## 10. Data visualisation (Rule)

- Charts use data tokens only (water, depth, priority, class, cut, scenario,
  phase), never the UI accent, so brand blue never reads as a value.
- Label series directly; a legend only for maps and more than four series.
- Tabular numbers; round to what the data supports and write "~" for
  modelled counts (~2,600).
- Every chart or figure group has a source line in `label-mono` and
  `ink-quiet`: source, date or replay hour, scenario, confidence.
- Ramps give band edges in units; low confidence is a hatch, not only a paler
  colour.

## 11. Illustration and imagery

The painted neighbourhood keeps its natural colours under the blue UI:
plaster walls, terracotta and slate roofs, muted greens and paddy. Water in
the art keeps to two looks:

- the everyday river is a muted teal-green (plate `w0`);
- floodwater is a muddy brown (plates `w1` and `w2`).

Frame the art on `canvas` or `surface` at `fg-radius-xl`. Never tint it blue,
wash it, or draw the data blues on it; overlays use the blue tokens.
Characters are calm and at work, never in distress. Product imagery is a real
screen capture only. The warm decor SVGs (botanical sprig, contours) are
retired with the warm palette unless re-coloured to `line`. Open (Q6):
whether to re-grade the plates slightly cooler.

## 12. Accessibility checklist (Rule)

- Targets at least 44 × 44px; on `pointer: coarse`, table rows at least 44px.
- Visible 3px focus outline: `focus-ring` on light grounds,
  `focus-ring-inverse` on navy.
- Colour is never the only carrier of meaning.
- At 200% text the landing switches to its enlarged layout
  (`data-fg-text-enlarged`); keep that behaviour in the remake.
- Every scene has a static fallback and a `noscript` image.
- `lang="th"` on Thai runs.
- Text at least 11px.

## 13. Content, voice and states

### 13.1 Voice

Plain, calm, specific. Short declarative headlines. Speak about connections
and decisions, not disaster: no fear imagery, sirens or red alarm screens.
Second person on Public; neutral and professional on Planning and Studio.
No emoji. Sentence case; uppercase only for eyebrows and tags.

### 13.2 Wording rules

| Say | Never say |
|---|---|
| "historical candidate", "planning review", "reconstructed, not real-time" | "live", "real-time detection", "early warning" |
| "modelled", "assumed interruption", "may be affected" | "closed", "blocked" (unless reported) |
| "to verify", "needs checking", "not verified" | "verified", "confirmed safe", "safe route" |
| "illustrative scenario" (at the point of display) | Any invented real quantity in illustrations |
| "Not an official warning system" (in the footer) | "official", "agency-endorsed" |
| States: new, acknowledged, assigned, done, dropped | "verified" as a state |

### 13.3 Empty, loading, error states

- **Empty:** what will appear and how ("No reports for this area yet. Reports
  you send appear here.").
- **Loading:** name the thing ("Loading the Mae Sai replay…"); placeholders
  in `surface-sunken`, not a lone spinner; after three seconds, say what is
  slow.
- **Offline:** "You are offline. Saved pages and the replay still work."
  (caution tone, not an error).
- **Error:** what failed, what still works, what to do. No apologies, no
  codes in the main line.
- **Not available:** state the limit as a fact ("Scenario comparison is not
  included in this published view.").

### 13.4 Bilingual layout

- The language toggle is always in the header: last item in workspaces, just
  before the CTA on the landing and reading pages.
- Thai first on maps; one language at a time in running UI.
- Leave 15–25% more width for Thai labels; let them wrap, never truncate.
- Thai text is written and checked by the assistant and labelled as not yet
  reviewed by a native speaker.

### 13.5 Dictionary of terms

| Term | Meaning | How it looks |
|---|---|---|
| **FPPS** | Flood Preparedness Priority Score, 0–100: 0.30 likelihood + 0.25 exposure + 0.20 access gap + 0.15 road criticality + 0.10 vulnerability | Score block |
| **Action class A–E** | A Protect Lives Now · B Keep Routes Open · C Protect Essential Services · D Build Resilience · E Monitor and Verify | Letter tag in class colour |
| **Evacuation Equity Gap** | Access loss for vulnerable groups compared with everyone else | Ratio with a comparison bar; never colour alone |
| **Access loss** | A place that can no longer reach its usual service | Dashed amber connection |
| **Baseline** | Dry everyday state | Solid blue connection, dry streets |
| **Flood evidence** | Observed or modelled water | Water tones on maps; muddy water in art |
| **Assumed disruption** | A link treated as cut for planning; not observed | Dashed amber line and a text label |
| **Finding** | Finding, reason, uncertainty, next check | Finding card |
| **Illustrative** | Synthetic teaching scene | Amber badge, plus a caption on the scene |
| **Historical candidate** | A real past event package, not validated | Neutral badge "Historical candidate · Non-operational" |
| **Modelled / Reported** | Computed / received from people | Dashed / solid |
| **Exercise** | A training replay | Amber `EX` tag and a navy banner |
| **Confidence** | Low / Medium / High | A word, plus a hatch when low |

## 14. Decisions

### 14.1 Decided

| # | Question | Decision |
|---|---|---|
| Q1 | Accent of the landing and reading pages | **Blue everywhere** (owner, 2 December 2026). The warm paper and teal palette is removed. |
| Q2 | Shield on the landing | **Yes.** Follows from Q1's "uniform shape and colour". The teal-dot wordmark is retired. |

### 14.2 Open

| # | Question | Options | Recommendation |
|---|---|---|---|
| Q3 | Action-class palette | (a) red-to-slate, as on staff maps and in the deck; (b) blue ramp, as on public maps | (a); on a blue site a blue ramp reads as brand colour |
| Q4 | Promote `--fg-*` to `:root`, then migrate surface by surface | Now / later | Now, starting with the landing |
| Q5 | Plus Jakarta Sans | Remove / keep | Remove |
| Q6 | Re-grade the illustration plates slightly cooler | Yes / no | Try one plate on `canvas` first; never tint blue |

## 15. Design debt and migration

The audit covered 39 CSS modules, `public-theme.css` and `globals.css`: 1,711
hex literals, 679 distinct. **No CSS module uses the `--fg-*` colour
tokens.**

| # | Issue | Where | Fix | Status |
|---|---|---|---|---|
| D1 | Two action-class palettes; class E grey on staff maps, amber on public | `scenario-presentation.ts:12`, `geo-map.tsx:184` | One palette | Open (Q3) |
| D2 | `--teal` means five colours across surfaces | landing-v1, policy, `:root`, `command-workspace:8`, `globals:621` | `accent` `#0f4c81` | Decided |
| D3 | Two Command navies, `#0c2740` and `#17253b` | `globals:615`, `command-workspace:2` | `ink` `#0c2740` | Decided |
| D4 | At least six danger reds | `#b3261e`, `#b42318`, `#c62f24`, `#c62828`, `#dc2626`, `#9b2c20` | Impassable `#c62f24`; error and class A `#b42318` | Open |
| D5 | Wet road `#b86e00` dashed in Command, `#e8a526` solid in the timeline (also its focus colour) | `mae-sai-flood-timeline.tsx:355` | `road-wet` dashed | Open |
| D6 | Focus rings in ten colours; global `#31b9ca` fails at 2.35:1 | `globals.css:38` and 30 modules | `focus-ring`, `focus-ring-inverse` | Open |
| D7 | IBM Plex Mono not loaded; undefined font variables; Plus Jakarta Sans | `landing/landing.module.css`, seven modules, `globals:209,629` | `--fg-font-*` | Open (Q5) |
| D8 | Tap targets of 40, 36, 32 and 28px | `mae-sai-flood-timeline.module.css:208,211,370` and others | At least 44px | Open |
| D9 | 224 font sizes under 11px | evidence-library, landing, public-theme, timeline | 11px floor | Open |
| D10 | About 40 breakpoints, off-by-one pairs | 124 `@media` rules | §6 set | Open |
| D11 | Four ambers for "assumed disruption" | landing `#9a4309`, landing-v1 `#9a5d0c`, stage `#a46410`, 3D `#9b5f08` | `assumed` = `#b86e00` | Decided |
| D12 | Studio has two palettes | studio-workspace / studio-library | The one palette | Decided |
| D13 | Landing and workspaces read as two brands | Live site | Blue everywhere, shield on every page | Decided (Q1, Q2) |
| D14 | `commandCardRise` pasted twice | `mae-sai-command-inspector.module.css:87-101` | Delete one | Open |
| D15 | PWA colours belong to no current family | `layout.tsx`, `manifest.webmanifest` | `theme_color` `#0c2740`, `background_color` `#eff4fb` | Decided |

### Migration order

One surface per pull request; check each with `qa:visual` and the landing
smoke tests. Paths are under `apps/web/src/`.

1. **Tokens and fonts.** In `app/globals.css`, move the `--fg-*` block from
   `.public-page` to `:root` and add the semantic tokens of §3.2 and the data
   tokens; keep the old names (`--paper`, `--teal`, `--navy`) as aliases
   until the end. Replace the global focus ring (line 38). Remove Plus
   Jakarta Sans from `app/layout.tsx` and from `.public-page` and
   `.command-page`. Set `themeColor` and the manifest colours (D15).
2. **Landing** (`components/landing-v1/`): delete the local tokens at
   `landing.module.css:2-8`; route `#197c9a`/`#126981` → `--connection`,
   affected `#9a5d0c`/`#a46410` → `--assumed`, halos and cards → `--surface`;
   headings to Manrope; shield header with language toggle. If the landing is
   remade instead, build it on the tokens and retire these files.
3. **Journey** (`journey/journey.module.css:2-8`); keep
   `stage/materials.ts` as it is.
4. **Policy and journal** (`policy-page.module.css:2-6`,
   `policy-brief.module.css`, `journal-page.module.css`; amber focus
   `#aa610d` → `--focus-ring`).
5. **Studio**: dark teal `#073b4c`/`#087f76` → `--surface-inverse`/`--accent`
   in `studio-workspace`, `studio-candidate-report`, `model-registry-panel`,
   `qualified-evidence-foundation-panel`; undefined font variables in
   `studio-library`, `studio-proof-panel`, `validation-check`, `c2s-study`,
   `evidence-library`, `candidate-case-context`,
   `planning-candidate-overview`.
6. **Command and timeline**: drop the local `--ink:#17253b` and
   `--teal:#2454b8` in `command-workspace.module.css:2-16` and
   `workspace-header.module.css`; in `mae-sai-flood-timeline.*` use
   `--road-wet` dashed, `--road-cut`, `--focus-ring`; point the `--c-*` set
   at the root tokens.
7. **Public**: `app/public-theme.css` ink `#0f172a` → `--ink`; decide Q3 for
   `geo-map.tsx:184`.
8. **Clean-up**: delete the alias names; grep `*.module.css` for hex until
   only data colours remain.

## 16. Changing this guide

- When a token or rule changes, update this file in the same PR as the code
  change, and the design book artifact with it.
- Surface specs (`visual-system.md`, `command_exercise_layout.md`) may go
  further, but must not contradict §3.4 (data colours), §12
  (accessibility) or §13 (wording).
