import { Suspense } from "react";
import { auth, signOut } from "@/app/api/auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";
import { ensureProjectPublicId } from "@/lib/project-hash";
import { resolveProjectsTechnologyNames } from "@/lib/skills-sync";
import { serializeProject } from "@/lib/projects";
import Link from "next/link";
import AdminSidebar from "../component/AdminSidebar";
import ProjectsManager from "../component/ProjectsManager";

const DB_NAME = process.env.MONGODB_DB || "portfolio";

function AdminProjectsFallback() {
  return (
    <div className="admin-shell flex h-screen w-full items-center justify-center bg-[#09090b] font-sans text-zinc-400">
      Chargement des projets...
    </div>
  );
}

async function AdminProjectsContent() {
  const session = await auth();

  if (!session) {
    return (
      <div className="admin-shell flex h-screen w-full items-center justify-center bg-[#09090b] font-sans text-zinc-100">
        <div className="w-full max-w-md rounded-2xl border border-zinc-800/80 bg-zinc-900/50 p-8 text-center">
          <h1 className="mb-2 text-xl font-semibold text-white">
            Accès restreint
          </h1>
          <p className="mb-6 text-sm text-zinc-400">
            Connecte-toi depuis le tableau de bord pour gérer les projets.
          </p>
          <Link
            href="/"
            className="inline-block rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500"
          >
            Aller à la connexion
          </Link>
        </div>
      </div>
    );
  }

  const client = await clientPromise;
  const db = client.db(DB_NAME);

  const [rawProjects, rawSkills] = await Promise.all([
    db
      .collection("projects")
      .find({})
      .sort({ featured: -1, createdAt: -1 })
      .toArray(),
    db
      .collection("skills")
      .find({}, { projection: { name: 1 } })
      .sort({ name: 1 })
      .toArray(),
  ]);

  const projectRecords = rawProjects.map(
    (p) => p as unknown as Record<string, unknown>
  );
  const resolvedTechMap = await resolveProjectsTechnologyNames(
    db,
    projectRecords
  );

  const projects = await Promise.all(
    projectRecords.map(async (record) => {
      const publicId = await ensureProjectPublicId(db, record);
      return serializeProject({
        ...record,
        publicId,
        technologies: resolvedTechMap.get(String(record._id)) ?? [],
      });
    })
  );

  const seenSkills = new Set<string>();
  const availableSkills: string[] = [];
  for (const s of rawSkills) {
    const skillName = String(s.name ?? "").trim();
    if (!skillName) continue;
    const key = skillName.toLowerCase();
    if (seenSkills.has(key)) continue;
    seenSkills.add(key);
    availableSkills.push(skillName);
  }

  async function handleSignOut() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <div className="admin-shell min-h-screen bg-[#09090b] font-sans text-zinc-100 selection:bg-indigo-500 selection:text-white">
      <AdminSidebar
        userName={session.user?.name}
        userImage={session.user?.image}
        onSignOut={handleSignOut}
      />

      <main className="min-h-screen bg-gradient-to-b from-[#09090b] to-[#060608] pt-16 lg:pl-72 lg:pt-0">
        <div className="space-y-6 p-4 sm:p-6 lg:space-y-8 lg:p-10">
          <header className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-white">
                Projets
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Crée, modifie et publie les projets affichés sur ton portfolio.
              </p>
            </div>
            <Link
              href="/"
              className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white"
            >
              ← Tableau de bord
            </Link>
          </header>

          <ProjectsManager
            initialProjects={projects}
            availableSkills={availableSkills}
          />
        </div>
      </main>
    </div>
  );
}

export default function AdminProjectsPage() {
  return (
    <Suspense fallback={<AdminProjectsFallback />}>
      <AdminProjectsContent />
    </Suspense>
  );
}
