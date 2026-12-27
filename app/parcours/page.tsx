import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { getHomeConfig } from "@/lib/home-server";
import { getCvConfig } from "@/lib/cv-server";
import { buildParcoursEntries } from "@/lib/timeline-parser";
import MaintenanceScreen from "@/app/components/Home/MaintenanceScreen";
import LoadingScreen from "@/app/components/Loading/LoadingScreen";
import { PublicSiteChrome } from "@/app/components/Projects/PublicProjectsCatalog";
import InteractiveTimeline from "@/app/components/Parcours/InteractiveTimeline";

export const metadata: Metadata = {
  title: "Parcours — Kylian Houedec",
  description:
    "Frise chronologique interactive de mon parcours, mes formations, stages et expériences.",
};

async function ParcoursContent() {
  await connection();
  const [homeConfig, cvConfig, session] = await Promise.all([
    getHomeConfig(),
    getCvConfig(),
    auth(),
  ]);

  if (homeConfig.theme.maintenance.enabled && !session) {
    return (
      <MaintenanceScreen
        maintenance={homeConfig.theme.maintenance}
        accentColor={homeConfig.theme.accentColor}
      />
    );
  }

  const entries = buildParcoursEntries(homeConfig, cvConfig.otherExperiences);

  return (
    <PublicSiteChrome theme={homeConfig.theme}>
      <InteractiveTimeline
        entries={entries}
        accentColor={homeConfig.theme.accentColor}
      />
    </PublicSiteChrome>
  );
}

export default function ParcoursPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <ParcoursContent />
    </Suspense>
  );
}
