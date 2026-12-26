import { Suspense } from "react";
import Link from "next/link";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { getCvResolvedData } from "@/lib/cv-server";
import { getHomeConfig } from "@/lib/home-server";
import CvDocument from "@/app/components/Cv/CvDocument";
import MaintenanceScreen from "@/app/components/Home/MaintenanceScreen";
import LoadingScreen from "@/app/components/Loading/LoadingScreen";
import { PublicSiteChrome } from "@/app/components/Projects/PublicProjectsCatalog";

async function PublicCvContent() {
  const [homeConfig, session, cvData] = await Promise.all([
    getHomeConfig(),
    auth(),
    getCvResolvedData(),
  ]);

  if (homeConfig.theme.maintenance.enabled && !session) {
    return (
      <MaintenanceScreen
        maintenance={homeConfig.theme.maintenance}
        accentColor={homeConfig.theme.accentColor}
      />
    );
  }

  if (!cvData.config.isPublic && !session) {
    return (
      <PublicSiteChrome theme={homeConfig.theme}>
        <div className="mx-auto max-w-lg rounded-2xl border border-neutral-200 bg-neutral-50/80 p-10 text-center dark:border-neutral-800 dark:bg-neutral-900/50">
          <p className="text-3xl">📄</p>
          <h1 className="mt-3 text-xl font-bold text-neutral-900 dark:text-neutral-50">
            CV non publié
          </h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            Le CV n&apos;est pas encore rendu public.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-500"
          >
            ← Retour à l&apos;accueil
          </Link>
        </div>
      </PublicSiteChrome>
    );
  }

  return (
    <PublicSiteChrome theme={homeConfig.theme}>
      <div className="space-y-4 print:space-y-0">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
          >
            ← Retour à l&apos;accueil
          </Link>
        </div>
        <CvDocument data={cvData} />
      </div>
    </PublicSiteChrome>
  );
}

export default function PublicCvPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <PublicCvContent />
    </Suspense>
  );
}
