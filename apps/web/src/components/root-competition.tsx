import { LandingArtworkCache } from "./landing-artwork-cache.client";
import { WhyLanding } from "./landing-why/why-landing";

/**
 * Competition root: the "Why FloodGuard" landing (2 December 2026, docs/landing-why.md). The earlier artwork story stays
 * in landing-v1. The optional artwork cache is kept until the service worker's artwork list is retired, so the offline
 * pipeline and its checks behave as before.
 */
export function RootExperience() {
  return <><WhyLanding /><LandingArtworkCache /></>;
}
