import { Suspense } from "react";
import { auth, signIn, signOut } from "@/app/api/auth/[...nextauth]/route";
import { getAuthLogsSummary } from "@/lib/auth-logs";
import clientPromise from "@/lib/mongodb";
import Link from "next/link";
import AdminSidebar from "./component/AdminSidebar";
import ThemeLogo from "../components/Theme/ThemeLogo";

function formatDateFr(date: Date | string | undefined) {
  if (!date) return "Première connexion";
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

function AdminLoadingFallback() {
  return (
    <div className="admin-shell flex h-screen w-full items-center justify-center bg-[#09090b] font-sans text-zinc-400">
      Chargement de l&apos;espace administration...
    </div>
  );
}

async function AdminDashboardContent() {
  const session = await auth();

  // CAS 1 : Non connecté
  if (!session) {
    return (
      <div className="admin-shell flex h-screen w-full items-center justify-center bg-[#09090b] font-sans text-zinc-100 selection:bg-indigo-500 selection:text-white">
        <div className="w-full max-w-md rounded-2xl border border-zinc-800/80 bg-zinc-900/50 p-8 text-center shadow-2xl backdrop-blur-xl">
          <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 shadow-inner">
            <ThemeLogo className="h-9 w-9 object-contain" />
          </div>

          <h1 className="mb-2 text-xl font-semibold tracking-tight text-white">
            Espace Administration
          </h1>
          <p className="mb-8 text-sm text-zinc-400">
            Accès restreint. Authentification requise.
          </p>

          <form
            action={async () => {
              "use server";
              await signIn("discord", { redirectTo: "/" });
            }}
          >
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#5865F2] px-4 py-3 text-sm font-medium text-white shadow-lg shadow-[#5865F2]/20 transition hover:bg-[#4752C4] active:scale-[0.98]"
            >
              <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.927 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
              </svg>
              Se connecter avec Discord
            </button>
          </form>

          <p className="mt-5 text-[11px] leading-relaxed text-zinc-500">
            Toute tentative de connexion est journalisée (pseudo et ID Discord).{" "}
            <a
              href="https://kylianhouedec.fr/confidentialite"
              className="underline underline-offset-2 transition hover:text-zinc-300"
            >
              Confidentialité
            </a>
            {" · "}
            <a
              href="https://kylianhouedec.fr/mentions-legales"
              className="underline underline-offset-2 transition hover:text-zinc-300"
            >
              Mentions légales
            </a>
          </p>

          <div className="mt-4">
            <Link
              href="/"
              className="text-xs text-zinc-500 transition hover:text-zinc-300"
            >
              ← Retour au site public
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // CAS 2 : Connecté
  const dbName = process.env.MONGODB_DB || "portfolio";
  const client = await clientPromise;
  const db = client.db(dbName);

  const [{ previousSuccess, recentLogs, deniedLogs, totalDenied }, publishedProjectsCount, skillsCount, homeConfigDoc] =
    await Promise.all([
      getAuthLogsSummary(25),
      db.collection("projects").countDocuments({ published: true }),
      db.collection("skills").countDocuments({}),
      db
        .collection<{ _id: string; sections?: unknown[] }>("site_config")
        .findOne({ _id: "home" }),
    ]);

  const homeSectionsCount = Array.isArray(homeConfigDoc?.sections)
    ? homeConfigDoc.sections.length
    : 0;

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

      {/* Décalage de 72 (18rem) à gauche pour compenser la sidebar fixed */}
      <main className="min-h-screen bg-gradient-to-b from-[#09090b] to-[#060608] pt-16 lg:pl-72 lg:pt-0">
        <div className="space-y-8 p-4 sm:p-6 lg:space-y-10 lg:p-10">
          <header className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-white">
                Tableau de bord
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Pilotez le contenu de votre portfolio en temps réel.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-1.5">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span className="text-xs font-medium text-emerald-400">
                Système opérationnel
              </span>
            </div>
          </header>

          {/* Statistiques principales (liées aux sections admin) */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <Link
              href="/projects"
              className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-6 transition hover:border-indigo-500/40 hover:bg-zinc-900/70"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Projets en ligne
              </p>
              <p className="mt-3 text-3xl font-bold text-white">
                {String(publishedProjectsCount).padStart(2, "0")}
              </p>
              <p className="mt-1 text-xs text-indigo-400">Gérer les projets →</p>
            </Link>
            <Link
              href="/home"
              className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-6 transition hover:border-indigo-500/40 hover:bg-zinc-900/70"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Sections page d&apos;accueil
              </p>
              <p className="mt-3 text-3xl font-bold text-white">
                {String(homeSectionsCount).padStart(2, "0")}
              </p>
              <p className="mt-1 text-xs text-indigo-400">
                Personnaliser l&apos;accueil →
              </p>
            </Link>
            <Link
              href="/skills"
              className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-6 transition hover:border-indigo-500/40 hover:bg-zinc-900/70"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Stack technique
              </p>
              <p className="mt-3 text-3xl font-bold text-white">
                {String(skillsCount).padStart(2, "0")}
              </p>
              <p className="mt-1 text-xs text-indigo-400">
                Gérer les compétences →
              </p>
            </Link>
          </div>

          {/* Dernière connexion précédente + Compteur tentatives refusées */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Dernière connexion précédente
              </p>
              <p className="mt-3 text-xl font-bold text-emerald-400">
                {formatDateFr(previousSuccess?.createdAt)}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {previousSuccess
                  ? `${previousSuccess.username} (${previousSuccess.discordId})`
                  : "Aucune connexion antérieure en base"}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Tentatives refusées (denied)
              </p>
              <p className="mt-3 text-3xl font-bold text-rose-400">
                {String(totalDenied).padStart(2, "0")}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Comptes Discord hors liste blanche
              </p>
            </div>
          </div>

          {/* Historique : Toutes les tentatives + Focus Denied */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <section className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-6">
              <h3 className="mb-4 text-base font-semibold text-white">
                Toutes les tentatives de connexion
              </h3>

              {recentLogs.length === 0 ? (
                <p className="text-sm text-zinc-500">
                  Aucune tentative enregistrée pour le moment.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {recentLogs.map((log, idx) => (
                    <div
                      key={
                        log._id ? String(log._id) : `${log.discordId}-${idx}`
                      }
                      className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800/70 bg-zinc-950/70 px-4 py-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-zinc-200">
                          {log.username}{" "}
                          <span className="font-mono text-zinc-500">
                            ({log.discordId})
                          </span>
                        </p>
                        <p className="mt-0.5 text-zinc-500">
                          {formatDateFr(log.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${
                          log.status === "success"
                            ? "border border-emerald-500/30 bg-emerald-500/15 text-emerald-400"
                            : "border border-rose-500/30 bg-rose-500/15 text-rose-400"
                        }`}
                      >
                        {log.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-6">
              <h3 className="mb-4 text-base font-semibold text-white">
                Tentatives refusées (denied)
              </h3>

              {deniedLogs.length === 0 ? (
                <p className="text-sm text-zinc-500">
                  Aucune tentative refusée enregistrée.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {deniedLogs.map((log, idx) => (
                    <div
                      key={
                        log._id ? `denied-${String(log._id)}` : `denied-${idx}`
                      }
                      className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/20 bg-rose-950/15 px-4 py-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-rose-200">
                          {log.username}{" "}
                          <span className="font-mono text-rose-400/70">
                            ({log.discordId})
                          </span>
                        </p>
                        <p className="mt-0.5 text-zinc-400">
                          {formatDateFr(log.createdAt)}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-rose-500/30 bg-rose-500/20 px-2.5 py-1 text-[10px] font-semibold uppercase text-rose-300">
                        denied
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminLoadingFallback />}>
      <AdminDashboardContent />
    </Suspense>
  );
}