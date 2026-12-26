import { Suspense } from "react";
import { auth, signOut } from "@/app/api/auth/[...nextauth]/route";
import { getHomeConfig, getHomeDynamicData } from "@/lib/home-server";
import Link from "next/link";
import AdminSidebar from "../component/AdminSidebar";
import HomeBuilder from "../component/HomeBuilder";

function AdminHomeFallback() {
  return (
    <div className="admin-shell flex h-screen w-full items-center justify-center bg-[#09090b] font-sans text-zinc-400">
      Chargement de l&apos;éditeur de la page d&apos;accueil...
    </div>
  );
}

async function AdminHomeContent() {
  const session = await auth();

  if (!session) {
    return (
      <div className="admin-shell flex h-screen w-full items-center justify-center bg-[#09090b] font-sans text-zinc-100">
        <div className="w-full max-w-md rounded-2xl border border-zinc-800/80 bg-zinc-900/50 p-8 text-center">
          <h1 className="mb-2 text-xl font-semibold text-white">
            Accès restreint
          </h1>
          <p className="mb-6 text-sm text-zinc-400">
            Connecte-toi depuis le tableau de bord pour personnaliser la page
            d&apos;accueil.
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

  const [initialConfig, { projects, skills }] = await Promise.all([
    getHomeConfig(),
    getHomeDynamicData(),
  ]);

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
        <div className="space-y-6 p-4 sm:p-6 xl:p-10">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-white">
                Page d&apos;accueil
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Compose et personnalise le visuel de ton portfolio en temps
                réel.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={
                  process.env.NODE_ENV === "production"
                    ? "https://kylianhouedec.fr"
                    : "http://localhost:3000"
                }
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white"
              >
                Voir le site public ↗
              </a>
              <Link
                href="/"
                className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white"
              >
                ← Tableau de bord
              </Link>
            </div>
          </header>

          <HomeBuilder
            initialConfig={initialConfig}
            projects={projects}
            skills={skills}
          />
        </div>
      </main>
    </div>
  );
}

export default function AdminHomePage() {
  return (
    <Suspense fallback={<AdminHomeFallback />}>
      <AdminHomeContent />
    </Suspense>
  );
}
