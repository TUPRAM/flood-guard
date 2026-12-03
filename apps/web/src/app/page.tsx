import type { Metadata } from "next";
import { RootExperience } from "@floodguard/root-entry";
import { resolveDeploymentProfile } from "@/lib/deployment-profile";

export function generateMetadata(): Metadata {
  const profile = resolveDeploymentProfile(process.env.FLOODGUARD_APP_PROFILE ?? process.env.NEXT_PUBLIC_FLOODGUARD_APP_PROFILE);
  if (profile === "public-production") return {};
  return {
    title: { absolute: "FloodGuard — Who must act, where, and first?" },
    description: "Why FloodGuard exists: flood maps show where the water is; FloodGuard shows who loses their way to help in Mae Sai, Thailand, and which road to check first.",
  };
}

export default function RootEntry() {
  return <RootExperience />;
}
