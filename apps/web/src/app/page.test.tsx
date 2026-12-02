import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import RootEntry, { generateMetadata } from "./page";

afterEach(() => vi.unstubAllEnvs());

describe("Landing root", () => {
  it("server-renders the whole Why FloodGuard story and working role links", () => {
    const html = renderToStaticMarkup(<RootEntry />);
    const visibleText = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
    expect(html).toContain("data-fg-landing");
    expect(html).toContain('id="main-content"');
    expect(html).toContain('lang="en"');
    expect(visibleText).toMatch(/Every flood map shows the water\. We show who&#x27;s been cut off\./);
    expect(visibleText).toMatch(/disasters recorded in ASEAN in 2024 were floods/);
    expect(visibleText).toMatch(/The most flooded place was not the most urgent\./);
    for (const route of ["public", "command", "studio"]) expect(html).toContain(`href="/${route}/"`);
    // Every act is in the server HTML, so the page reads in full without JavaScript.
    for (const act of ["top", "why", "gap", "mae-sai", "turning-point", "road-1", "three-views", "limits", "next"]) expect(html).toContain(`id="${act}"`);
    // Honesty labels stay on the page.
    expect(visibleText).toMatch(/not an official warning/i);
    expect(visibleText).toMatch(/not real-time/i);
    expect(visibleText).toMatch(/class E never means safe/i);
    expect(visibleText).toMatch(/confidence (low|medium)/i);
    // The retired artwork story is no longer the root.
    expect(html).not.toContain("/landing/floodguard-v1/plates/");
    expect(html).not.toContain("/_next/image");
  });

  it("keeps landing metadata out of the public-production profile", () => {
    vi.stubEnv("FLOODGUARD_APP_PROFILE", "public-production");
    expect(generateMetadata()).toEqual({});
    vi.stubEnv("FLOODGUARD_APP_PROFILE", "competition");
    expect(generateMetadata().description).toMatch(/which road to check first/);
  });
});
