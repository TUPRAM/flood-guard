import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";

import { launchFloodGuardBrowser } from "./browser-launch.mjs";
import { readLandingArtwork } from "./landing-artwork-inventory.mjs";

const competitionOut = resolve(process.env.FLOODGUARD_COMPETITION_PROFILE_OUT ?? resolve(process.cwd(), "out"));
const publicOut = resolve(process.env.FLOODGUARD_PUBLIC_PROFILE_OUT ?? "");
if (!existsSync(resolve(competitionOut, "command", "index.html"))) throw new Error("Competition profile output is unavailable.");
if (!publicOut || !existsSync(resolve(publicOut, "deployment-profile.json"))) throw new Error("Public profile output is unavailable.");
const expectedArtworkUrls = readLandingArtwork(competitionOut).map((asset) => asset.url);

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};
let activeOut = competitionOut;

const server = createServer((request, response) => {
  const requestUrl = new URL(request.url ?? "/", "http://127.0.0.1");
  const relativePath = decodeURIComponent(requestUrl.pathname).replace(/^\/+/, "");
  let filePath = resolve(activeOut, relativePath || "index.html");
  if (!filePath.startsWith(`${activeOut}${sep}`) && filePath !== activeOut) {
    response.writeHead(403).end("Forbidden");
    return;
  }
  if (existsSync(filePath) && statSync(filePath).isDirectory()) filePath = resolve(filePath, "index.html");
  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    response.writeHead(404).end("Not found");
    return;
  }
  response.writeHead(200, {
    "Cache-Control": "no-store",
    "Content-Type": contentTypes[extname(filePath)] ?? "application/octet-stream",
    "Service-Worker-Allowed": "/",
  });
  createReadStream(filePath).pipe(response);
});

await new Promise((resolveListen, rejectListen) => {
  server.once("error", rejectListen);
  server.listen(0, "127.0.0.1", resolveListen);
});
const address = server.address();
if (!address || typeof address === "string") throw new Error("Profile-transition server did not bind.");
const baseUrl = `http://127.0.0.1:${address.port}`;
const basemapOrigins = new Set([
  "https://tile.openstreetmap.org",
  "https://services.arcgisonline.com",
  "https://a.tile.opentopomap.org",
]);
const approvedOrigins = new Set([baseUrl, ...basemapOrigins]);
const browser = await launchFloodGuardBrowser();
let page;
let phase = "initial competition page";
let offlineMode = false;
let expectedDeniedNavigation = false;
const pendingRequests = new Map();
// Requests the landing page itself makes for its artwork (/landing/...): those still on their way, and the paths that
// have been requested. The "Why FloodGuard" landing (PR #78) no longer draws the camera scene, so the page may request
// none of them; the service worker still caches them all, which the cache check below covers.
const landingArtworkInFlight = new Set();
const landingArtworkRequested = new Set();

try {
  const context = await browser.newContext({ serviceWorkers: "allow" });
  // Cache isolation must not depend on the availability or traffic of external
  // map providers. Real tile loading and CSP are covered by csp-smoke.mjs.
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === baseUrl) return route.continue();
    if (basemapOrigins.has(url.origin)) {
      return route.fulfill({
        status: 503,
        contentType: "text/plain",
        headers: { "Access-Control-Allow-Origin": "*" },
        body: "Map unavailable in the profile-isolation test",
      });
    }
    return route.abort("blockedbyclient");
  });
  page = await context.newPage();
  const pageErrors = [];
  const unexpectedRequests = [];
  const resourceErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("request", (request) => {
    const url = new URL(request.url());
    pendingRequests.set(request, request.url());
    if (url.origin === baseUrl && url.pathname.startsWith("/landing/")) {
      landingArtworkInFlight.add(request);
      landingArtworkRequested.add(url.pathname);
    }
    if (!approvedOrigins.has(url.origin)) unexpectedRequests.push(request.url());
  });
  page.on("requestfinished", (request) => {
    pendingRequests.delete(request);
    landingArtworkInFlight.delete(request);
  });
  page.on("requestfailed", (request) => {
    pendingRequests.delete(request);
    landingArtworkInFlight.delete(request);
    const reason = request.failure()?.errorText ?? "failed";
    if (reason === "net::ERR_ABORTED" || expectedResourceFailure(request.url())) return;
    resourceErrors.push(`${phase}: ${request.url()}: ${reason}`);
  });
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    const url = message.location().url;
    if (url && expectedResourceFailure(url)) return;
    resourceErrors.push(`${phase}: ${url || "unknown resource"}: ${message.text()}`);
  });

  await page.goto(`${baseUrl}/`, { waitUntil: "domcontentloaded" });
  await page.locator("main[data-fg-landing]").waitFor({ state: "visible" });
  await page.waitForFunction(() => Boolean(navigator.serviceWorker?.controller));
  await waitForEvaluated(page, async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    return Boolean(registration?.active && !registration.installing && !registration.waiting);
  }, undefined, "initial competition worker to settle");
  await waitForEvaluated(page, async (expectedUrls) => {
    const key = (await caches.keys()).find((item) => /^floodguard-offline-[0-9a-f]{12}$/.test(item));
    if (!key) return false;
    const paths = (await (await caches.open(key)).keys()).map((request) => new URL(request.url).pathname);
    const artworkPaths = paths.filter((path) => path.startsWith("/landing/"));
    return artworkPaths.length === expectedUrls.length && expectedUrls.every((url) => artworkPaths.includes(url));
  }, expectedArtworkUrls, "deferred competition artwork to be cached before profile downgrade");
  const competitionCache = await page.evaluate(async () => {
    const key = (await caches.keys()).find((item) => /^floodguard-offline-[0-9a-f]{12}$/.test(item));
    if (!key) return null;
    const cache = await caches.open(key);
    return { key, paths: (await cache.keys()).map((request) => new URL(request.url).pathname) };
  });
  // The three Planning addresses: the map workspace (default), the planning overview and the forward from the old address.
  for (const commandPath of ["/command/", "/command/planning/", "/command/archive/", "/studio/archive/command-workspace/"]) {
    if (!competitionCache?.paths.includes(commandPath)) throw new Error(`Competition profile did not cache ${commandPath} before transition.`);
  }
  // A saved study area lives outside the build cache. The public profile must not keep it either.
  phase = "save a study area before the downgrade";
  await saveDefaultStudyArea(page);
  landingArtworkRequested.clear();
  await page.goto(`${baseUrl}/`, { waitUntil: "domcontentloaded" });
  await page.locator("main[data-fg-landing]").waitFor({ state: "visible" });
  // The landing may go on loading artwork after it is visible. The next step swaps the build
  // behind the server; a file still on its way would reach the public build, which does not ship
  // it, and the 404 would belong to this test's own swap and not to the product.
  await waitForLandingArtworkToSettle(page, "the landing to finish loading its artwork before the profile downgrade");

  phase = "competition to public downgrade";
  activeOut = publicOut;
  await requestRegistrationUpdate(page);
  await waitForEvaluated(page, async () => {
    const worker = navigator.serviceWorker.controller;
    if (!worker) return false;
    const status = await new Promise((resolveStatus) => {
      const channel = new MessageChannel();
      const timeout = window.setTimeout(() => resolveStatus(null), 500);
      channel.port1.onmessage = (event) => {
        window.clearTimeout(timeout);
        resolveStatus(event.data);
      };
      worker.postMessage({ type: "FLOODGUARD_STATUS_REQUEST" }, [channel.port2]);
    });
    return status?.profile === "public-production";
  }, undefined, "public worker to control the page", 90_000);
  await waitForEvaluated(page, async (oldKey) => {
    const keys = (await caches.keys()).filter((key) => /^floodguard-offline-[0-9a-f]{12}$/.test(key));
    if (keys.length !== 1 || keys[0] === oldKey) return false;
    const response = await caches.open(keys[0]).then((cache) => cache.match("/deployment-profile.json"));
    if (!response) return false;
    return (await response.json()).profile === "public-production";
  }, competitionCache.key, "public cache to replace the competition cache");
  await page.goto(`${baseUrl}/`, { waitUntil: "domcontentloaded" });
  await page.locator("main.public-page").waitFor({ state: "visible" });
  await page.getByRole("button", { name: "Use English" }).click();
  await page.waitForFunction(() => document.documentElement.lang === "en");
  await page.evaluate(async () => {
    const paths = ["/", "/public/", "/deployment-profile.json", "/offline-demo/mae-sai/public-bundle.json"];
    await Promise.all(Array.from({ length: 4 }, () => paths.map((path) => fetch(path))).flat());
  });

  const publicCacheAudit = await page.evaluate(async () => {
    const readWorker = (worker) => new Promise((resolveStatus) => {
      if (!worker) {
        resolveStatus(null);
        return;
      }
      const channel = new MessageChannel();
      const timeout = window.setTimeout(() => resolveStatus({ state: worker.state, status: "timeout" }), 500);
      channel.port1.onmessage = (event) => {
        window.clearTimeout(timeout);
        resolveStatus({ state: worker.state, ...event.data });
      };
      worker.postMessage({ type: "FLOODGUARD_STATUS_REQUEST" }, [channel.port2]);
    });
    const keys = (await caches.keys()).filter((key) => /^floodguard-offline-[0-9a-f]{12}$/.test(key));
    const cache = await caches.open(keys[0]);
    const registration = await navigator.serviceWorker.getRegistration();
    const profiles = Object.fromEntries(await Promise.all(keys.map(async (key) => {
      const response = await caches.open(key).then((entry) => entry.match("/deployment-profile.json"));
      return [key, response ? (await response.json()).profile : "missing"];
    })));
    const workers = {
      controller: await readWorker(navigator.serviceWorker.controller),
      active: await readWorker(registration?.active),
      waiting: await readWorker(registration?.waiting),
      installing: await readWorker(registration?.installing),
    };
    return { keys, paths: (await cache.keys()).map((request) => new URL(request.url).pathname), profiles, workers, savedAreas: (await caches.keys()).includes("floodguard-saved-areas-v1") };
  });
  if (publicCacheAudit.savedAreas) throw new Error("A study area saved under the competition profile survived the public-profile transition.");
  if (publicCacheAudit.keys.includes(competitionCache.key)) {
    throw new Error(`Competition cache survived the public-profile transition: ${JSON.stringify(publicCacheAudit)}`);
  }
  if (publicCacheAudit.paths.some((path) => path.startsWith("/landing/"))) throw new Error("Public cache retained competition artwork after downgrade.");
  for (const forbidden of ["/policy/", "/command/", "/studio/archive/command-workspace/", "/command/planning/", "/command/cases/", "/command/archive/", "/studio/", "/studio/candidate-report/", "/studio/library/", "/studio/brief/", "/evidence-library/catalog.json", "/offline-demo/mae-sai/roads.json", "/offline-demo/mae-sai/facilities.json"]) {
    if (publicCacheAudit.paths.includes(forbidden)) throw new Error(`Public cache retained ${forbidden} after transition.`);
  }
  await performSuccessfulUpdateCheck(page);
  await assertAvailabilityPanel(page, { online: true, ready: true });

  phase = "public offline staff-route exclusion";
  offlineMode = true;
  await context.setOffline(true);
  await page.waitForFunction(() => document.querySelector('[data-pwa-availability="true"]')?.textContent?.includes("Offline"));
  // None of the Planning pages is left: not the map workspace, not the planning overview, not the forward.
  for (const commandPath of ["/command/", "/command/planning/", "/command/archive/", "/studio/archive/command-workspace/"]) {
    let commandRecovered = false;
    expectedDeniedNavigation = true;
    try {
      await page.goto(`${baseUrl}${commandPath}`, { waitUntil: "domcontentloaded", timeout: 5000 });
      commandRecovered = await page.locator("main[data-planning-candidate], main.command-page, main[data-command-forward]").count() > 0;
    } catch {
      commandRecovered = false;
    } finally {
      expectedDeniedNavigation = false;
    }
    if (commandRecovered) throw new Error(`${commandPath} remained available offline after the public-profile downgrade.`);
  }

  // Reconnect the Public profile before switching the same origin back to the
  // broader competition build. This proves the online/offline indicator and
  // refresh check recover after a real failed navigation.
  phase = "public reconnect after denied staff navigation";
  await context.setOffline(false);
  offlineMode = false;
  await page.goto(`${baseUrl}/`, { waitUntil: "domcontentloaded" });
  await page.locator("main.public-page").waitFor({ state: "visible" });
  await assertAvailabilityPanel(page, { online: true, ready: true });

  // Public -> competition intentionally waits for user activation. Until the
  // waiting worker is installed, the old Public cache must not be described as
  // a complete saved competition app.
  phase = "public to competition waiting update";
  activeOut = competitionOut;
  await requestRegistrationUpdate(page);
  await waitForEvaluated(
    page,
    async () => Boolean((await navigator.serviceWorker.getRegistration())?.waiting),
    undefined,
    "competition update to reach the waiting state",
    90_000,
  );
  await page.goto(`${baseUrl}/`, { waitUntil: "domcontentloaded" });
  await page.locator("main[data-fg-landing]").waitFor({ state: "visible" });
  await page.locator('[data-pwa-availability="true"]').waitFor({ state: "hidden" });
  await page.goto(`${baseUrl}/public/`, { waitUntil: "domcontentloaded" });
  await page.locator("main.public-page").waitFor({ state: "visible" });
  // On a Public page a waiting update shows no bar by itself (13 Oct 2026): the page marks it for the dot on the
  // profile button, and the panel is asked for as the profile menu's entry does. The bar may still be there for
  // another reason (this run has no map background), and then it says that reason, never only "App online".
  await page.waitForFunction(() => document.documentElement.dataset.appUpdate === "available");
  const barLabel = await page.evaluate(() => (
    document.querySelector('[data-app-availability-slot] [data-pwa-availability="true"] > summary')?.textContent?.trim() ?? null
  ));
  if (barLabel === "App online") throw new Error("A waiting update alone shows the status bar on a Public page.");
  await showAppStatus(page);
  await page.waitForFunction(() => (
    document.querySelector('[data-pwa-availability="true"]')?.textContent?.includes("Install available update")
    && !document.querySelector('[data-pwa-availability="true"]')?.textContent?.includes("app pages saved offline")
  ));
  const pendingRows = await readAvailabilityRows(page);
  if (pendingRows["Saved planning view"] !== "Open once online to save") {
    throw new Error(`Profile mismatch was presented as offline-ready: ${JSON.stringify(pendingRows)}`);
  }

  const pendingPanel = page.locator('[data-pwa-availability="true"]');
  if (await pendingPanel.getAttribute("open") === null) await pendingPanel.locator("summary").click();
  phase = "activate competition update";
  await page.getByRole("button", { name: "Install available update" }).click();
  await page.locator("main.public-page").waitFor({ state: "visible" });
  await waitForEvaluated(page, async (oldKey) => {
    const keys = (await caches.keys()).filter((key) => /^floodguard-offline-[0-9a-f]{12}$/.test(key));
    if (keys.length !== 1 || keys[0] === oldKey) return false;
    const response = await caches.open(keys[0]).then((cache) => cache.match("/deployment-profile.json"));
    return response ? (await response.json()).profile === "competition" : false;
  }, publicCacheAudit.keys[0], "activated competition cache to replace the public cache");
  await assertAvailabilityPanel(page, { online: true, ready: true });

  // The activated competition worker must now serve both staff routes offline,
  // and the availability panel must report the cached snapshot and map limits.
  // The staff pages below open the default study case. Its study area is not part of the installation: it is
  // saved when the library page opens it while connected.
  phase = "save a study area by opening it";
  await saveDefaultStudyArea(page);
  phase = "competition offline staff-route recovery";
  offlineMode = true;
  await context.setOffline(true);
  // The map-bearing planning page is the map workspace, the default Planning page at /studio/archive/command-workspace/; the planning
  // overview at /command/planning/ and the Studio pages have no map.
  const mapRoute = "/studio/archive/command-workspace/";
  for (const [path, selector] of [
    ["/studio/brief/", "main[data-evidence-library]"],
    ["/studio/library/", "main[data-evidence-library]"],
    ["/command/planning/", "main[data-planning-candidate]"],
    [mapRoute, "main.command-page"],
    ["/studio/candidate-report/", "main[data-evidence-case-id]"],
    ["/studio/", "main.studio-page"],
  ]) {
    await page.goto(`${baseUrl}${path}`, { waitUntil: "domcontentloaded" });
    await page.locator(selector).waitFor({ state: "visible" });
    await assertAvailabilityPanel(page, { online: false, ready: true });
    await page.waitForFunction((state) => (
      document.querySelector("[data-map-availability]")?.getAttribute("data-map-availability") === state
    ), path === mapRoute ? "offline" : "none");
    const rows = await readAvailabilityRows(page);
    const expectedBackground = path === mapRoute ? "Map background offline" : "No map background active";
    if (rows["Map backgrounds"] !== expectedBackground) {
      throw new Error(`${path} offline map-background status is misleading: ${JSON.stringify(rows)}`);
    }
  }

  phase = "competition reconnect";
  await context.setOffline(false);
  offlineMode = false;
  await page.waitForFunction(() => navigator.onLine);
  await showAppStatus(page);
  await page.waitForFunction(() => document.querySelector('[data-pwa-availability="true"]')?.textContent?.includes("Online"));
  await assertAvailabilityPanel(page, { online: true, ready: true });

  if (unexpectedRequests.length) {
    throw new Error(`Profile transition attempted unapproved requests: ${[...new Set(unexpectedRequests)].join(", ")}`);
  }
  if (pageErrors.length) throw new Error(`Profile transition browser errors: ${[...new Set(pageErrors)].join(" | ")}`);
  if (resourceErrors.length) throw new Error(`Profile transition resource errors: ${[...new Set(resourceErrors)].join(" | ")}`);

  await context.close();
  console.log("profile transition smoke: competition -> Public downgrade, Public -> competition user update, offline staff readiness, and reconnect state passed");
} catch (error) {
  const browserState = await page?.evaluate(async () => ({
    url: location.href,
    online: navigator.onLine,
    renderedSurface: document.querySelector("main")?.className,
    mapStates: [...document.querySelectorAll("[data-basemap-state]")].map((map) => map.getAttribute("data-basemap-state")),
    availability: document.querySelector('[data-pwa-availability="true"]')?.textContent,
    cacheKeys: (await caches.keys()).filter((key) => key.startsWith("floodguard-offline-")),
    workers: await Promise.all((await navigator.serviceWorker.getRegistrations()).map((registration) => ({
      active: registration.active?.state,
      waiting: registration.waiting?.state,
      installing: registration.installing?.state,
      controller: navigator.serviceWorker.controller?.state,
    }))),
  })).catch((diagnosticError) => ({ diagnosticError: diagnosticError.message }));
  console.error("profile transition diagnostics:", JSON.stringify({
    phase,
    servedProfile: activeOut === publicOut ? "public-production" : "competition",
    pendingRequests: [...new Set(pendingRequests.values())],
    browserState,
  }));
  throw error;
} finally {
  await browser.close();
  await new Promise((resolveClose, rejectClose) => server.close((error) => error ? rejectClose(error) : resolveClose()));
}

/**
 * On a Public page the status bar is not shown while the app is online and in order (7 Oct 2026). This asks for its
 * panel as the profile menu's entry does; where the bar is shown already it changes nothing.
 */
async function showAppStatus(page) {
  await page.waitForFunction(() => {
    if (document.querySelector('[data-pwa-availability="true"]')) return true;
    window.dispatchEvent(new Event("floodguard:show-app-status"));
    return false;
  }, undefined, { polling: 250, timeout: 30_000 });
}

async function assertAvailabilityPanel(page, { online, ready }) {
  await showAppStatus(page);
  const panel = page.locator('[data-pwa-availability="true"]');
  await panel.waitFor({ state: "visible" });
  await page.waitForFunction(
    ({ expectedOnline, expectedReady }) => {
      const text = document.querySelector('[data-pwa-availability="true"]')?.textContent ?? "";
      return text.includes(expectedOnline ? "Online" : "Offline")
        && text.includes(expectedReady ? "Available offline" : "Open once online to save");
    },
    { expectedOnline: online, expectedReady: ready },
  );
  if (await panel.getAttribute("open") === null) await panel.locator("summary").click();
  const rows = await readAvailabilityRows(page);
  for (const label of ["Saved planning view", "Household plan", "Flood context", "Cached planning snapshot", "Last successful update check", "Map backgrounds"]) {
    if (!rows[label]) throw new Error(`Availability panel omitted ${label}: ${JSON.stringify(rows)}`);
  }
  if (ready && (rows["Cached planning snapshot"] === "Not checked yet" || rows["Last successful update check"] === "Not checked yet")) {
    throw new Error(`Availability panel omitted saved-app timestamps: ${JSON.stringify(rows)}`);
  }
}

function expectedResourceFailure(resource) {
  const url = new URL(resource, baseUrl);
  return basemapOrigins.has(url.origin)
    || (offlineMode && url.origin === baseUrl && (
      (expectedDeniedNavigation && (url.pathname.startsWith("/command/") || url.pathname.startsWith("/studio/archive/command-workspace/")))
      || url.searchParams.has("_rsc")
    ));
}

/**
 * Open the default case on the library page while connected and wait until the worker has saved its study area:
 * an area of this size is saved by opening it, with no button pressed.
 */
async function saveDefaultStudyArea(page) {
  await page.goto(`${baseUrl}/studio/library/`, { waitUntil: "domcontentloaded" });
  const row = page.locator('[data-evidence-offline-control="true"] [data-evidence-offline-area]').first();
  await row.waitFor({ state: "visible" });
  await waitForEvaluated(page, () => (
    document.querySelector('[data-evidence-offline-control="true"] [data-evidence-offline-area]')?.getAttribute("data-state") === "saved"
  ), undefined, "the default study area to be saved by opening it", 120_000);
}

async function readAvailabilityRows(page) {
  await showAppStatus(page);
  return page.locator('[data-pwa-availability="true"] dl').evaluate((list) => Object.fromEntries(
    [...list.querySelectorAll(":scope > div")].map((row) => [
      row.querySelector("dt")?.textContent?.trim() ?? "",
      row.querySelector("dd")?.textContent?.trim() ?? "",
    ]),
  ));
}

async function requestRegistrationUpdate(page) {
  await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) throw new Error("FloodGuard service-worker registration is unavailable.");
    await registration.update();
  });
}

async function performSuccessfulUpdateCheck(page) {
  await showAppStatus(page);
  const panel = page.locator('[data-pwa-availability="true"]');
  if (await panel.getAttribute("open") === null) await panel.locator("summary").click();
  await page.getByRole("button", { name: "Check for app update" }).click();
  await waitForEvaluated(page, () => {
    const panelElement = document.querySelector('[data-pwa-availability="true"]');
    const rows = panelElement?.querySelectorAll("dl > div") ?? [];
    const values = Object.fromEntries([...rows].map((row) => [
      row.querySelector("dt")?.textContent?.trim() ?? "",
      row.querySelector("dd")?.textContent?.trim() ?? "",
    ]));
    return values["Last successful update check"] !== undefined
      && values["Last successful update check"] !== "Not checked yet";
  }, undefined, "a successful saved-app update check timestamp");
}

async function waitForLandingArtworkToSettle(page, description, quietMs = 1_500, timeoutMs = 45_000) {
  // Wait for the page's load event, then for a quiet spell with no landing artwork request in flight. The test no
  // longer insists on the camera frames: the current landing does not request them, and waiting for them never ended.
  const deadline = Date.now() + timeoutMs;
  await page.waitForLoadState("load", { timeout: timeoutMs });
  let quietSince = null;
  while (Date.now() < deadline) {
    if (landingArtworkInFlight.size === 0) {
      quietSince ??= Date.now();
      if (Date.now() - quietSince >= quietMs) return;
    } else {
      quietSince = null;
    }
    await page.waitForTimeout(100);
  }
  const inFlight = [...landingArtworkInFlight].map((request) => request.url());
  throw new Error(`Timed out waiting for ${description}; requested: ${landingArtworkRequested.size}; still in flight: ${inFlight.slice(0, 4).join(", ") || "none"}`);
}

async function waitForEvaluated(page, predicate, argument, description, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;
  let lastError = null;
  while (Date.now() < deadline) {
    try {
      if (await page.evaluate(predicate, argument)) return;
      lastError = null;
    } catch (error) {
      lastError = error;
    }
    await page.waitForTimeout(100);
  }
  const detail = lastError instanceof Error ? ` Last evaluation error: ${lastError.message}` : "";
  const workerState = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    const state = (worker) => worker?.state ?? null;
    const cacheProfiles = await Promise.all((await caches.keys())
      .filter((key) => /^floodguard-offline-/.test(key))
      .map(async (key) => {
        const response = await caches.open(key).then((cache) => cache.match("/deployment-profile.json"));
        return { key, profile: response ? (await response.json()).profile : null };
      }));
    return {
      controller: state(navigator.serviceWorker.controller),
      active: state(registration?.active),
      installing: state(registration?.installing),
      waiting: state(registration?.waiting),
      cacheProfiles,
    };
  }).catch((error) => ({ error: error.message }));
  throw new Error(`Timed out waiting for ${description}.${detail} Worker state: ${JSON.stringify(workerState)}`);
}
