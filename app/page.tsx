import { Suspense } from "react";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import HomeRenderer from "./components/Home/HomeRenderer";
import MaintenanceScreen from "./components/Home/MaintenanceScreen";
import LoadingScreen from "./components/Loading/LoadingScreen";
import { getHomeConfig, getHomeDynamicData } from "@/lib/home-server";

/**
 * Contenu dynamique de la page d'accueil.
 * Si le mode maintenance est actif, seuls les admins connectés voient le site.
 */
async function HomeContent() {
  const [config, session] = await Promise.all([getHomeConfig(), auth()]);

  if (config.theme.maintenance.enabled && !session) {
    return (
      <MaintenanceScreen
        maintenance={config.theme.maintenance}
        accentColor={config.theme.accentColor}
      />
    );
  }

  const { projects, skills } = await getHomeDynamicData();

  return (
    <main className="min-h-screen w-full flex-1">
      {config.theme.maintenance.enabled && session && (
        <div className="border-b border-amber-500/30 bg-amber-500/15 px-4 py-1.5 text-center text-xs font-medium text-amber-800 dark:text-amber-200">
          Mode maintenance actif — visible uniquement par toi (session admin).
        </div>
      )}
      <HomeRenderer config={config} projects={projects} skills={skills} />
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <HomeContent />
    </Suspense>
  );
}
