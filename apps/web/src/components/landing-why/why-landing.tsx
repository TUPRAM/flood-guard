import type { CSSProperties, ReactNode } from "react";

import { districtFigures, percent, rankPositions, subdistrictFigures, type SubdistrictFigure } from "@/lib/landing-why/figures";

import { MaeSaiMap, MaeSaiMapDefs, mapCredits } from "./mae-sai-map";
import { PageProgress, type PageAct } from "./page-progress.client";
import { RankSwitch } from "./rank-switch.client";
import { Reveal } from "./reveal.client";
import { ViewsStage } from "./views-stage.client";
import styles from "./why.module.css";

const ACTS: PageAct[] = [
  { id: "top", label: "Start" },
  { id: "why", label: "Why" },
  { id: "gap", label: "The gap" },
  { id: "mae-sai", label: "Mae Sai" },
  { id: "turning-point", label: "Turning point" },
  { id: "road-1", label: "Road 1" },
  { id: "three-views", label: "Three views" },
  { id: "limits", label: "Limits" },
  { id: "next", label: "Next" },
];

const n = (value: number) => value.toLocaleString("en-US");

/**
 * Fixed desktop mode. On a device with a mouse or trackpad the whole landing is one 1440 px-wide design scaled to the
 * window (CSS zoom on <html>), so it keeps the same composition at every window size and every browser zoom level.
 * Sizes that depend on the window are pinned to the design (--vw is 14.4 px, --vh is the window height in design
 * pixels), the tablet and phone rules are switched off (html[data-fg-fixed]), and the opener's 1440 x 831 frame is
 * scaled to the space below the header. Touch devices keep the normal responsive page.
 *
 * It runs inline at the top of the page, so the first paint is already at the right scale, and again on resize (a
 * browser zoom is a resize). It writes to a small style element and to <html> (which the layout marks with
 * suppressHydrationWarning), not to nodes React renders here. It also switches the scroll rail on early, so the
 * native scrollbar never takes width from the design.
 */
const LANDING_FIT = `(function(){var d=document.documentElement,m=matchMedia("(hover: hover) and (pointer: fine)");function f(){var t=document.getElementById("fg-fit");if(!t){t=document.createElement("style");t.id="fg-fit";document.head.appendChild(t)}var fixed=m.matches,w=innerWidth,h=innerHeight;if(!w||!h)return;var z=fixed?w/1440:1,vh=h/z,cw=fixed?1440:d.clientWidth,s=Math.min(cw/1440,(vh-69)/831);if(fixed){d.setAttribute("data-fg-fixed","");d.setAttribute("data-fg-rail","on")}else d.removeAttribute("data-fg-fixed");t.textContent=(fixed?"html{zoom:"+z.toFixed(5)+"}":"")+":root{--fg-opener-scale:"+Math.max(.3,s).toFixed(4)+";--fg-vh:"+(vh/100).toFixed(3)+"px}"}f();addEventListener("resize",f);if(m.addEventListener)m.addEventListener("change",f)})();`;
const CLASS_STYLE = { A: styles.classA, B: styles.classB, C: styles.classC, D: styles.classD, E: styles.classE } as const;
const CLASS_NAME = { A: "Protect Lives Now", B: "Keep Routes Open", C: "Protect Essential Services", D: "Build Resilience", E: "Monitor and Verify" } as const;

/* ---------- small pieces ---------- */

function Act({ numeral, children }: { numeral: string; children: ReactNode }) {
  return <p className={`${styles.eyebrow} ${styles.act}`}><b>{numeral}</b>{children}</p>;
}

function Drop({ on }: { on: boolean }) {
  return <svg viewBox="0 0 40 52" aria-hidden="true"><path className={on ? styles.dropOn : styles.dropOff} d="M20 3C20 3 4 22 4 33a16 16 0 0 0 32 0C36 22 20 3 20 3Z" /></svg>;
}

function Person({ on }: { on: boolean }) {
  const cls = on ? styles.personOn : styles.personOff;
  return <svg viewBox="0 0 40 40" aria-hidden="true"><circle className={cls} cx="20" cy="11" r="7" /><path className={cls} d="M7 38c0-12 6-17 13-17s13 5 13 17Z" /></svg>;
}

function ClassTag({ value }: { value: SubdistrictFigure["actionClass"] }) {
  return <span className={`${styles.classTag} ${CLASS_STYLE[value]}`} title={`Class ${value}: ${CLASS_NAME[value]}`}>{value}</span>;
}

/* ---------- mockups (simplified, labelled as such) ---------- */

function PhoneMock({ figures }: { figures: SubdistrictFigure[] }) {
  return (
    <div className={styles.phone} aria-label="Simplified mockup of the Public view on a phone" role="img">
      <div className={styles.phoneScreen}>
        <div className={styles.phoneBar}><span>9:41</span><span>Mae Sai</span></div>
        <div className={styles.phoneTop}>
          <div className={styles.phoneHello}><span>Hello<small>Your area: Mae Sai</small></span><span lang="th" style={{ fontSize: 12 }}>EN · ไทย</span></div>
          <div className={styles.phoneSearch}>Search a place or address</div>
        </div>
        <div className={styles.phoneMap}>
          <MaeSaiMap variant="mini-water" figures={figures} label="" />
          <div className={styles.phoneCard}><b>2024 flood season, planning map</b>Not a warning. Water shown is the season layer, not today.</div>
        </div>
        <div className={styles.phoneTabs}><span>Home</span><span>Report</span><span>Shelter</span><span>Prepare</span><span>SOS</span></div>
      </div>
    </div>
  );
}

function WindowMock({ figures }: { figures: SubdistrictFigure[] }) {
  const ordered = [...figures].sort((a, b) => b.fpps - a.fpps);
  return (
    <div className={styles.window} aria-label="Simplified mockup of the Planning view" role="img">
      <div className={styles.windowChrome}><i /><i /><i /><span>floodguard · /command/</span></div>
      <div className={styles.windowBanner}><b>EXERCISE REPLAY</b>Mae Sai, September 2024 · reconstructed, not real-time</div>
      <div className={styles.windowBody}>
        <div className={styles.windowList}>
          <h4>Priority · case SE1</h4>
          {ordered.map((figure, index) => (
            <div key={figure.id} className={styles.windowRow}><span>{index + 1}</span><b lang="th">{figure.th}</b><ClassTag value={figure.actionClass} /><em className={styles.num}>{Math.round(figure.fpps)}</em></div>
          ))}
        </div>
        <div className={styles.windowMap}><MaeSaiMap variant="mini-priority" figures={figures} label="" /></div>
      </div>
    </div>
  );
}

function RecordMock() {
  return (
    <div className={styles.record} aria-label="Simplified mockup of a Studio evidence record" role="img">
      <header><small>Studio · evidence record</small><b>Mae Sai flood season, 2024</b></header>
      <dl>
        <dt>Flood input</dt><dd>UNOSAT/GISTDA product 4009, Aug to Oct 2024</dd>
        <dt>Field-checked</dt><dd><span className={`${styles.pill} ${styles.pillCaution}`}>No, used as provided</span></dd>
        <dt>Case SE1 confidence</dt><dd>Medium (a scenario)</dd>
        <dt>Road closures</dt><dd>Modelled, not observed</dd>
        <dt>Research models</dt><dd>Report-only, feed no score</dd>
        <dt>Operational use</dt><dd><span className={`${styles.pill} ${styles.pillBlocked}`}>Not authorised</span></dd>
      </dl>
    </div>
  );
}

/** The opener's phone: the Planning view's answer for the top-priority subdistrict, with its real score parts. */
function HeroPhone({ figures, koChang }: { figures: SubdistrictFigure[]; koChang: SubdistrictFigure }) {
  const tiles = [
    { label: "Access gap", value: koChang.parts.accessGap },
    { label: "Road criticality", value: koChang.parts.roadCriticality },
    { label: "Exposure", value: koChang.parts.exposure },
  ];
  return (
    <div className={styles.openerDevice}>
      <div
        className={styles.heroPhone}
        role="img"
        aria-label={`Simplified mockup of the FloodGuard Planning view on a phone: ${koChang.en}, priority ${koChang.fpps.toFixed(1)}, class ${koChang.actionClass} ${CLASS_NAME[koChang.actionClass]}; access gap ${koChang.parts.accessGap}, road criticality ${koChang.parts.roadCriticality}, exposure ${koChang.parts.exposure}; Road 1 to check first.`}
      >
        <div className={styles.hpScreen} aria-hidden="true">
          <div className={styles.hpBar}><span>10:06</span><span className={styles.hpLive}><i />Replay</span></div>
          <p className={styles.hpKicker}>Mae Sai · September 2024</p>
          <p className={styles.hpTitle}>Who is cut off?</p>
          <div className={styles.hpMap}><MaeSaiMap variant="mini-priority" figures={figures} label="" /></div>
          <div className={styles.hpCard}>
            <div className={styles.hpCardHead}>
              <span><b lang="th">{koChang.th}</b><small>{koChang.en} · priority 1 of 8</small></span>
              <strong className={styles.num}>{koChang.fpps.toFixed(1)}</strong>
            </div>
            <div className={styles.hpClass}><ClassTag value={koChang.actionClass} /><span>{CLASS_NAME[koChang.actionClass]}</span></div>
            <div className={styles.hpMeter}><i style={{ width: `${koChang.fpps}%` }} /></div>
          </div>
          <div className={styles.hpTiles}>
            {tiles.map((tile) => <div key={tile.label}><small>{tile.label}</small><b className={styles.num}>{tile.value}</b></div>)}
          </div>
          <div className={styles.hpCheck}><span>Road 1 · check first</span></div>
          <div className={styles.hpTabs}><span>Map</span><span className={styles.hpTabOn}>Priority</span><span>Roads</span><span>Evidence</span></div>
        </div>
      </div>
    </div>
  );
}

/* ---------- page ---------- */

export function WhyLanding() {
  const figures = subdistrictFigures();
  const byName = new Map(figures.map((figure) => [figure.en, figure]));
  const koChang = byName.get("Ko Chang")!;
  const maeSai = byName.get("Mae Sai")!;
  const floodedOrder = rankPositions(figures, "flooded");
  const priorityOrder = rankPositions(figures, "priority");
  const listOrder = [...figures].sort((a, b) => priorityOrder.get(a.id)! - priorityOrder.get(b.id)!);
  const nameList = (order: Map<string, number>) => [...figures].sort((a, b) => order.get(a.id)! - order.get(b.id)!).map((figure) => figure.en).join(", ");
  const d = districtFigures;
  const ko = d.koChang;
  const road1Central = percent(ko.regainWithRoad1.central, ko.residentsWithRoute);

  return (
    <div className={styles.page}>
      {/* Sets the fixed desktop scale before first paint (and on resize); see LANDING_FIT. */}
      <script dangerouslySetInnerHTML={{ __html: LANDING_FIT }} />
      <MaeSaiMapDefs />
      <header className={styles.header}>
        <div className={styles.wrap}>
          <a className={styles.brand} href="#top">
            {/* eslint-disable-next-line @next/next/no-img-element -- a 36px static mark; next/image adds nothing here */}
            <img src="/floodguard-logo.png" alt="" width={36} height={36} />
            <b>FloodGuard</b>
          </a>
          <nav className={styles.nav} aria-label="Main">
            <a href="#gap">Why</a>
            <a href="#mae-sai">Mae Sai</a>
            <a href="#limits">How it works</a>
            <a href="#next">Workspaces</a>
            <a href="/policy/">Policy</a>
          </nav>
          <a className={`${styles.btn} ${styles.btnPrimary}`} href="/command/">Open Planning</a>
        </div>
      </header>

      <main id="main-content" className={styles.story} data-fg-landing="why" lang="en">
        <PageProgress acts={ACTS} />

        <section id="top" className={styles.opener} data-opener aria-labelledby="top-title">
          <div className={`${styles.wrap} ${styles.openerFrame}`}>
          <div className={styles.openerGrid}>
            <div className={styles.openerCopy}>
              <h1 id="top-title" className={styles.openerTitle}>
                <span>Every flood map</span>
                <span>shows the water.</span>
                <span className={styles.openerAccent}>We show who&apos;s been cut off.</span>
              </h1>
              <p className={styles.openerLead}>FloodGuard adds people, roads and hospitals to the official flood map. It shows which homes lose their way to help, which subdistrict to look at first, and which road to check. Tested on the 2024 floods in Mae Sai, Thailand.</p>
              <div className={styles.actions}>
                <a className={`${styles.btn} ${styles.btnPrimary} ${styles.btnLarge}`} href="/command/">Open the Mae Sai replay</a>
                <a className={`${styles.btn} ${styles.btnSecondary} ${styles.btnLarge}`} href="#why">See why it matters</a>
              </div>
              <dl className={styles.openerStats}>
                <div><dt className={styles.num}>8</dt><dd>subdistricts ranked by priority</dd></div>
                <div><dt className={styles.num}>{n(d.residentsLosingEveryRoute.value)}</dt><dd>residents lost every road route</dd></div>
                <div><dt className={styles.num}>1</dt><dd>road to check first in Ko Chang</dd></div>
              </dl>
            </div>
            <HeroPhone figures={figures} koChang={koChang} />
          </div>
          </div>
        </section>

        <section id="why" className={`${styles.hero} ${styles.screen}`} aria-labelledby="why-title">
          <div className={styles.frame}>
          <Reveal className={`${styles.wrap} ${styles.reveal}`}>
            <div className={styles.heroGrid}>
              <div>
                <p className={styles.eyebrow}>Why FloodGuard exists</p>
                <span className={styles.heroBig} aria-hidden="true">6 in 10</span>
                <h2 id="why-title" className={styles.heroLine}><span className={styles.srOnly}>About 6 in 10 </span>disasters recorded in ASEAN in 2024 were floods.</h2>
                <p className={styles.lead}>Warnings say when a flood is coming. Flood maps say where the water is. FloodGuard answers the next question for a district: who must act, where, and first?</p>
              </div>
              <div>
                <div className={styles.drops} role="img" aria-label="Six of ten drops filled">
                  {Array.from({ length: 10 }, (_, index) => <Drop key={index} on={index < 6} />)}
                </div>
                <div className={styles.dropsCaption}>
                  <b className={styles.num}>{n(d.floodShareOfDisasters.floods)} of {n(d.floodShareOfDisasters.events)} recorded events</b>
                  <p className={styles.source}>{d.floodShareOfDisasters.source}</p>
                </div>
              </div>
            </div>
          </Reveal>
          </div>
        </section>

        <div className={styles.ticker} aria-hidden="true" data-ground="dark">
          <div className={styles.tickerTrack}>
            {[0, 1].map((copy) => (
              <ul key={copy}>
                <li>Mae Sai, Chiang Rai</li><li>2024 flood season</li><li><strong>{n(d.residents.value)}</strong> modelled residents</li>
                <li><strong>8</strong> subdistricts</li><li>One flood map, three views</li><li>Not real-time</li><li>Not an official warning</li>
              </ul>
            ))}
          </div>
        </div>

        <section id="gap" className={`${styles.band} ${styles.bandSurface} ${styles.screen}`} aria-labelledby="gap-title">
          <div className={styles.frame}>
          <div className={styles.wrap}>
            <div className={styles.sectionHead}>
              <Act numeral="I">The gap</Act>
              <h2 id="gap-title" className={styles.sectionTitle}>A warning says when. A flood map says where. Neither says what now.</h2>
            </div>
            <div className={styles.gaps}>
              <div className={styles.gap}><span className={styles.gapStatus}>We have</span><h3>When</h3><p>Warnings tell us when a flood is coming.</p></div>
              <div className={styles.gap}><span className={styles.gapStatus}>We have</span><h3>Where</h3><p>Flood maps show where the water is.</p></div>
              <div className={`${styles.gap} ${styles.gapMissing}`}>
                <span className={styles.gapStatus}>Missing</span><h3>What now?</h3>
                <p>Who must act, where, and first? Which homes lose their way to a hospital, even when they stay dry, and which road should someone check?</p>
              </div>
            </div>
          </div>
          </div>
        </section>

        <section id="mae-sai" className={`${styles.band} ${styles.screen}`} aria-labelledby="mae-sai-title">
          <div className={styles.frame}>
          <div className={`${styles.wrap} ${styles.place}`}>
            <div className={styles.placeCopy}>
              <Act numeral="II">Mae Sai</Act>
              <h2 id="mae-sai-title" className={styles.sectionTitle} style={{ fontSize: "clamp(30px, 3.6vw, 48px)" }}>We asked that question of Mae Sai, Thailand&apos;s northernmost district.</h2>
              <div className={styles.bigStat}>
                <strong className={styles.num}>About 1 in 5</strong>
                <p>residents lived inside the 2024 flood layer: {n(d.residentsInsideFloodLayer.value)} of {n(d.residents.value)}.</p>
                <div className={styles.people} aria-hidden="true">{[true, false, false, false, false].map((on, index) => <Person key={index} on={on} />)}</div>
              </div>
              <div className={styles.versus}>
                <div className={styles.versusWater}><strong className={styles.num}>{n(d.residentsInsideFloodLayer.value)}</strong><p>lived inside the flood layer</p></div>
                <div className={styles.versusCut}>
                  <strong className={styles.num}>{n(d.residentsLosingEveryRoute.value)}</strong>
                  <p>lost every road route to a hospital or main road</p>
                </div>
              </div>
              <p className={styles.pinRow} style={{ marginTop: 0 }}>
                <span><b>More people were cut off than were flooded.</b> Water on a map does not show who can still reach help.</span>
              </p>
              <p className={styles.source}>UNOSAT/GISTDA product 4009, Aug to Oct 2024, preliminary and not field-checked · WorldPop 2020 · OpenStreetMap roads · closure rule v1, central level · confidence low</p>
            </div>
            <figure className={styles.mapFrame}>
              <MaeSaiMap variant="place" figures={figures} label="Map of the eight Mae Sai subdistricts with the 2024 flood season layer, main roads and health facilities" />
              <figcaption className={styles.mapLegend}>
                <span><i className={styles.swatch} style={{ background: "var(--water-shallow)" }} />2024 flood season layer</span>
                <span><i className={styles.swatch} style={{ background: "#8796a6", height: 3 }} />Main road</span>
                <span><i className={styles.swatch} style={{ background: "var(--accent)", width: 12, height: 12, borderRadius: "50%" }} />Health facility</span>
                <span className={styles.source}>{mapCredits.join(" · ")}</span>
              </figcaption>
            </figure>
          </div>
          </div>
        </section>

        <section id="turning-point" data-ground="dark" className={`${styles.band} ${styles.inverse} ${styles.screen}`} aria-labelledby="turning-title">
          <div className={styles.frame}>
          <div className={styles.wrap}>
            <RankSwitch
              heading={(
                <div className={styles.sectionHead}>
                  <Act numeral="III">The turning point</Act>
                  <h2 id="turning-title" className={styles.sectionTitle}>The most flooded place was not the most urgent.</h2>
                  <p className={styles.lead}>Order the eight subdistricts two ways: by flooded land, then by priority.</p>
                </div>
              )}
            >
              <p className={styles.srOnly}>
                <span className={styles.forFlooded}>By flooded land: {nameList(floodedOrder)}.</span>
                <span className={styles.forPriority}>By FloodGuard priority: {nameList(priorityOrder)}.</span>
              </p>
              <div className={styles.rankGrid}>
                <div>
                  <ol className={styles.ranks} aria-label="Subdistricts with flooded land, priority score and action class">
                    {listOrder.map((figure) => {
                      const style = {
                        "--pos-flooded": floodedOrder.get(figure.id),
                        "--pos-priority": priorityOrder.get(figure.id),
                        "--bar-flooded": `${Math.min(100, (figure.floodedShare / 0.6) * 100)}%`,
                        "--bar-priority": `${figure.fpps}%`,
                      } as CSSProperties;
                      const key = figure.id === koChang.id || figure.id === maeSai.id;
                      return (
                        <li key={figure.id} style={style} className={key ? styles.rankKey : undefined}>
                          <span className={styles.rankPos} data-flooded={floodedOrder.get(figure.id)! + 1} data-priority={priorityOrder.get(figure.id)! + 1} aria-hidden="true" />
                          <span className={styles.rankName}><b lang="th">{figure.th}</b><small>{figure.en}</small></span>
                          <span className={styles.rankBar} aria-hidden="true"><i /></span>
                          <span className={`${styles.rankValue} ${styles.num}`} data-flooded={`${Math.round(figure.floodedShare * 100)}%`} data-priority={figure.fpps.toFixed(1)} aria-hidden="true" />
                          <span className={styles.srOnly}>{Math.round(figure.floodedShare * 100)}% of land flooded, priority score {figure.fpps.toFixed(1)}, class {figure.actionClass} {CLASS_NAME[figure.actionClass]}.</span>
                          <ClassTag value={figure.actionClass} />
                        </li>
                      );
                    })}
                  </ol>
                  <p className={styles.rankNote}>
                    <span className={styles.forFlooded}><b>By flooded land, Mae Sai town is first:</b> {Math.round(maeSai.floodedShare * 100)}% of its land was inside the 2024 flood layer. Now switch to FloodGuard priority.</span>
                    <span className={styles.forPriority}><b>By priority, Ko Chang is first</b> with less flooded land ({Math.round(koChang.floodedShare * 100)}%): every one of its {n(ko.residentsWithRoute)} residents who had a road route loses it. Ko Chang stays first in {(d.weightingShareKoChangFirst.value * 100).toFixed(1)}% of {n(d.weightingShareKoChangFirst.draws)} random weightings of the score.</span>
                  </p>
                  <p className={styles.source} style={{ marginTop: 16 }}>Case SE1 · the 2024 season layer treated as flooded at once: a scenario, not one day · confidence {koChang.confidence} · FPPS 0 to 100, weights 30/25/20/15/10 · class E never means safe</p>
                </div>
                <div className={styles.rankMap}>
                  <figure className={styles.mapFrame}>
                    <MaeSaiMap variant="rank" figures={figures} label="Map of the eight subdistricts, shaded by the chosen order" />
                  </figure>
                </div>
              </div>
            </RankSwitch>
          </div>
          </div>
        </section>

        <section id="road-1" className={`${styles.band} ${styles.bandSurface} ${styles.screen}`} aria-labelledby="road-title">
          <div className={styles.frame}>
          <div className={`${styles.wrap} ${styles.road}`}>
            <div className={styles.roadCopy}>
              <Act numeral="IV">One road</Act>
              <p className={`${styles.roadPct} ${styles.num}`} aria-hidden="true">{road1Central}%</p>
              <h2 id="road-title"><span className={styles.srOnly}>{road1Central}% </span>of Ko Chang&apos;s residents get a route back if one road stays open.</h2>
              <p className={styles.lead}>Road 1 is an unnamed 1.24 km road in neighbouring Si Mueang Chum. Keeping it passable gives {n(ko.regainWithRoad1.central)} of {n(ko.residentsWithRoute)} residents a route to a hospital or main road. It is the first road to check on the ground.</p>
              <div className={styles.levels}>
                <p>The closure rule changes the share, not the road:</p>
                {(["strict", "central", "permissive"] as const).map((level) => {
                  const count = ko.regainWithRoad1[level];
                  const share = percent(count, ko.residentsWithRoute);
                  return (
                    <div key={level} className={styles.levelRow}>
                      <span>{level[0].toUpperCase() + level.slice(1)}</span>
                      <i style={{ width: `${share}%` }} aria-hidden="true" />
                      <b className={styles.num}>{share}%</b>
                    </div>
                  );
                })}
              </div>
              <p className={styles.source}>OpenStreetMap way 206803562 · docs/ko_chang_road_check.md · closures are modelled, not observed · confidence low</p>
            </div>
            <figure className={styles.mapFrame}>
              <MaeSaiMap variant="focus" figures={figures} label="Ko Chang and Si Mueang Chum with the flood layer, and the position of Road 1" />
              <figcaption className={styles.mapLegend}>
                <span><i className={styles.swatch} style={{ background: "var(--accent-soft)", border: "1px solid #0c2740" }} />Ko Chang</span>
                <span><i className={styles.swatch} style={{ background: "var(--water-shallow)" }} />2024 flood season layer</span>
                <span><i className={styles.swatch} style={{ background: "var(--accent)", width: 12, height: 12, borderRadius: "50%" }} />Road 1, approximate position</span>
              </figcaption>
            </figure>
          </div>
          </div>
        </section>

        <section id="three-views" className={`${styles.band} ${styles.screen} ${styles.screenPinned}`} aria-labelledby="views-title">
          <div className={styles.pin} data-view-pin><div className={styles.frame}>
          <div className={styles.wrap}>
            <div className={styles.sectionHead}>
              <Act numeral="V">Three views</Act>
              <h2 id="views-title" className={styles.sectionTitle}>One flood map, with a view for each person who has to act.</h2>
              <p className={styles.lead}>Scroll through the three questions. Each opens a real workspace.</p>
            </div>
            <ViewsStage className={styles.views}>
              <div className={styles.viewSteps}>
                {[
                  { key: "resident", who: "Resident", question: "Is my home safe, and where do I go?", view: "Public view", answer: "The water around your home, a walking route to a site to verify as a shelter, a household plan, and an SOS screen that opens your own phone.", href: "/public/", cta: "Open Public" },
                  { key: "planner", who: "Rescue planner", question: "Who needs help first, and can we reach them?", view: "Planning view", answer: "Replay Mae Sai hour by hour, rank the eight subdistricts, and see which roads to check first.", href: "/command/", cta: "Open Planning" },
                  { key: "analyst", who: "Analyst", question: "How much can we trust this map?", view: "Studio view", answer: "How each layer was tested, what it was compared with, and how sure we are.", href: "/studio/", cta: "Open Studio" },
                ].map((step, index) => (
                  <article key={step.key} className={styles.viewStep} data-view-step={step.key} data-active={index === 0 ? "true" : "false"} style={{ order: index * 2 }}>
                    <small>{step.who}</small>
                    <q>{step.question}</q>
                    <div className={styles.viewAnswer}><b>{step.view}</b>{step.answer}</div>
                    <a className={`${styles.btn} ${styles.btnSecondary}`} href={step.href}>{step.cta}</a>
                  </article>
                ))}
              </div>
              {/* One copy of each mockup: beside the steps on wide screens, under its own step on narrow ones (CSS order). */}
              <div className={styles.viewStage} aria-hidden="true">
                <div data-view-panel="resident" data-active="true" style={{ order: 1 }}><PhoneMock figures={figures} /></div>
                <div data-view-panel="planner" data-active="false" style={{ order: 3 }}><WindowMock figures={figures} /></div>
                <div data-view-panel="analyst" data-active="false" style={{ order: 5 }}><RecordMock /></div>
              </div>
            </ViewsStage>
            <p className={`${styles.source} ${styles.stageCaption}`}>Simplified mockups of the FloodGuard views, drawn for this page. Scores are case SE1.</p>
          </div>
          </div></div>
        </section>

        <section id="limits" className={`${styles.band} ${styles.bandSurface} ${styles.screen}`} aria-labelledby="limits-title">
          <div className={styles.frame}>
          <div className={styles.wrap}>
            <div className={styles.sectionHead}>
              <Act numeral="VI">How and limits</Act>
              <h2 id="limits-title" className={styles.sectionTitle}>How a priority is made, and what it does not claim.</h2>
            </div>
            <ol className={styles.pipeline}>
              <li className={styles.pipe}><span>01</span><b>Start from the official flood map</b><p>The UNOSAT/GISTDA season layer, permanent water taken out, cut by subdistrict.</p></li>
              <li className={styles.pipe}><span>02</span><b>Close the roads the water reaches</b><p>OpenStreetMap roads under a published closure rule, at three strictness levels.</p></li>
              <li className={styles.pipe}><span>03</span><b>Find who loses every route</b><p>Residents who can no longer reach a hospital in 30 minutes or a main road in 15.</p></li>
              <li className={styles.pipe}><span>04</span><b>Score and classify</b><p>A priority score from 0 to 100, then one of five action classes.</p></li>
            </ol>
            <p className={styles.formula}>FPPS = 0.30 flood likelihood + 0.25 exposure + 0.20 access gap + 0.15 road criticality + 0.10 vulnerability · each part 0 to 100</p>
            <div className={styles.claims}>
              <div>
                <h3>Every number assumes</h3>
                <ul>
                  <li>Road closures are modelled from the flood layer, not observed.</li>
                  <li>The flood layer is a preliminary agency extent, not field-checked.</li>
                  <li>Residents are modelled WorldPop 2020 counts.</li>
                  <li>Case SE1 treats the whole 2024 season as flooded at once: a scenario.</li>
                </ul>
              </div>
              <div>
                <h3>FloodGuard does not claim</h3>
                <ul>
                  <li>Real-time data, or an official warning.</li>
                  <li>A rescue assignment: a local team decides what to do.</li>
                  <li>That class E means safe. It never does.</li>
                  <li>Research models feed no score; they are report-only.</li>
                </ul>
              </div>
              <div className={styles.spread}>
                <strong className={styles.num}>{n(d.floodInputSpread.low)} → {n(d.floodInputSpread.high)}</strong>
                <p>residents in the district lose every road route, depending only on which flood map is read. That is why every FloodGuard view says which map it used and how sure it is.</p>
              </div>
            </div>
            <p className={styles.source} style={{ marginTop: 14 }}>docs/flood_input_comparison.md · same roads, residents and closure rule; only the flood map changes · confidence low</p>
          </div>
          </div>
        </section>

        <section id="next" data-ground="dark" className={`${styles.band} ${styles.inverse} ${styles.screen}`} aria-labelledby="next-title">
          <div className={styles.frame}>
          <div className={`${styles.wrap} ${styles.finale}`}>
            <div className={styles.finaleCopy}>
              <p className={styles.eyebrow}>Next</p>
              <h2 id="next-title">Check Road 1 with the people who know it.</h2>
              <p className={styles.lead}>FloodGuard is ready to be tried with district offices and in local flood drills, and to be tested on more floods in Thailand and across ASEAN.</p>
            </div>
            <div className={styles.workspaces}>
              <a href="/public/"><b>Public</b><small>For households: your area, a plan, contacts</small></a>
              <a href="/command/"><b>Planning</b><small>For planners: the Mae Sai replay and priorities</small></a>
              <a href="/studio/"><b>Studio</b><small>For analysts: evidence, tests and limits</small></a>
            </div>
          </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer} data-ground="dark">
        <div className={styles.wrap}>
          <p><b style={{ color: "#fff" }}>FloodGuard Thailand.</b> A planning tool, not an official warning, and not real-time. Sources: AHA Centre 2024 · UNOSAT/GISTDA product 4009 (CC BY-SA 4.0, used as provided) · WorldPop 2020 · © OpenStreetMap contributors · HDX COD-AB.</p>
          <nav aria-label="Footer"><a href="/policy/">Policy &amp; methods</a><a href="/journal/">Journal</a><a href="/public/">Public</a><a href="/command/">Planning</a><a href="/studio/">Studio</a></nav>
        </div>
      </footer>
    </div>
  );
}
