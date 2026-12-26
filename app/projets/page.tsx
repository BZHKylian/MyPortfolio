import { Suspense } from "react";
import Link from "next/link";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";
import { findProjectByPublicId } from "@/lib/project-hash";
import { getHomeConfig, getHomeDynamicData } from "@/lib/home-server";
import PublicProjectsCatalog, {
  PublicSiteChrome,
} from "@/app/components/Projects/PublicProjectsCatalog";
import PublicProjectDetail from "@/app/components/Projects/PublicProjectDetail";
import MaintenanceScreen from "@/app/components/Home/MaintenanceScreen";
import LoadingScreen from "@/app/components/Loading/LoadingScreen";

const DB_NAME = process.env.MONGODB_DB || "portfolio";

/**
 * Page publique des projets :
 * - `/projets` -> catalogue complet filtrable
 * - `/projets?id=<hash>` -> étude de cas détaillée (ID public HMAC, jamais l'_id MongoDB)
 */
async function ProjetsContent({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; category?: string; tech?: string }>;
}) {
  const params = await searchParams;
  const requestedId = typeof params.id === "string" ? params.id.trim() : "";

  const [homeConfig, session] = await Promise.all([getHomeConfig(), auth()]);

  // Blocage public lorsque le mode maintenance est activé
  if (homeConfig.theme.maintenance.enabled && !session) {
    return (
      <MaintenanceScreen
        maintenance={homeConfig.theme.maintenance}
        accentColor={homeConfig.theme.accentColor}
      />
    );
  }

  const { projects } = await getHomeDynamicData();

  if (requestedId) {
    const client = await clientPromise;
    const db = client.db(DB_NAME);

    // L'admin connecté peut aussi prévisualiser les brouillons via leur lien hashé
    const project = await findProjectByPublicId(db, requestedId, {
      includeDrafts: Boolean(session),
    });

    if (!project) {
      return (
        <PublicSiteChrome theme={homeConfig.theme}>
          <div className="mx-auto max-w-lg rounded-2xl border border-neutral-200 bg-neutral-50/80 p-10 text-center dark:border-neutral-800 dark:bg-neutral-900/50">
            <p className="text-3xl">🔎</p>
            <h1 className="mt-3 text-xl font-bold text-neutral-900 dark:text-neutral-50">
              Projet introuvable
            </h1>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
              Ce lien est invalide ou le projet n&apos;est plus publié.
            </p>
            <Link
              href="/projets"
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500"
            >
              ← Voir tous les projets
            </Link>
          </div>
        </PublicSiteChrome>
      );
    }

    const projectCats = new Set(
      project.categories.map((c) => c.toLowerCase())
    );
    const projectTechs = new Set(
      project.technologies.map((t) => t.toLowerCase())
    );

    const relatedProjects = projects
      .filter((p) => p.publicId !== project.publicId)
      .map((p) => {
        let score = p.featured ? 1 : 0;
        for (const cat of p.categories) {
          if (projectCats.has(cat.toLowerCase())) score += 3;
        }
        for (const tech of p.technologies) {
          if (projectTechs.has(tech.toLowerCase())) score += 2;
        }
        return { project: p, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((entry) => entry.project);

    return (
      <PublicProjectDetail
        project={project}
        relatedProjects={relatedProjects}
        theme={homeConfig.theme}
      />
    );
  }

  return (
    <PublicProjectsCatalog
      projects={projects}
      theme={homeConfig.theme}
      initialCategory={
        typeof params.category === "string" ? params.category : ""
      }
      initialTech={typeof params.tech === "string" ? params.tech : ""}
    />
  );
}

export default function ProjetsPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; category?: string; tech?: string }>;
}) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <ProjetsContent searchParams={searchParams} />
    </Suspense>
  );
}
