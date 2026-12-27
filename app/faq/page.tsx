import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { getHomeConfig } from "@/lib/home-server";
import type { HomeFaqItem } from "@/lib/home-config";
import MaintenanceScreen from "@/app/components/Home/MaintenanceScreen";
import LoadingScreen from "@/app/components/Loading/LoadingScreen";
import { PublicSiteChrome } from "@/app/components/Projects/PublicProjectsCatalog";
import PublicFaqCatalog from "@/app/components/Faq/PublicFaqCatalog";

export const metadata: Metadata = {
  title: "FAQ — Kylian Houedec",
  description:
    "Toutes les questions fréquentes sur mon parcours, mes projets et ma disponibilité.",
};

async function FaqContent() {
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

  const faqItems: HomeFaqItem[] = [];
  for (const section of homeConfig.sections) {
    if (section.type === "faq") {
      faqItems.push(...section.items);
    }
  }

  return (
    <PublicSiteChrome theme={homeConfig.theme}>
      <PublicFaqCatalog
        items={faqItems}
        accentColor={homeConfig.theme.accentColor}
      />
    </PublicSiteChrome>
  );
}

export default function FaqPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <FaqContent />
    </Suspense>
  );
}
