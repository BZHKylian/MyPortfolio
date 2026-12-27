import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { getHomeConfig } from "@/lib/home-server";
import MaintenanceScreen from "@/app/components/Home/MaintenanceScreen";
import LoadingScreen from "@/app/components/Loading/LoadingScreen";
import { PublicSiteChrome } from "@/app/components/Projects/PublicProjectsCatalog";
import DesignSystemDoc from "@/app/components/DesignSystem/DesignSystemDoc";

export const metadata: Metadata = {
  title: "Charte graphique & Design System — Kylian Houedec",
  description:
    "Documentation visuelle et technique de l'identité graphique de kylianhouedec.fr : couleurs, typographies, composants UI, animations et déclinaisons.",
};

async function CharteGraphiqueContent() {
  await connection();
  const [homeConfig, session] = await Promise.all([getHomeConfig(), auth()]);

  if (homeConfig.theme.maintenance.enabled && !session) {
    return (
      <MaintenanceScreen
        maintenance={homeConfig.theme.maintenance}
        accentColor={homeConfig.theme.accentColor}
      />
    );
  }

  return (
    <PublicSiteChrome theme={homeConfig.theme}>
      <DesignSystemDoc theme={homeConfig.theme} />
    </PublicSiteChrome>
  );
}

export default function CharteGraphiquePage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <CharteGraphiqueContent />
    </Suspense>
  );
}
