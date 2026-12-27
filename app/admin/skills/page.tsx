import { Suspense } from "react";
import { auth, signOut } from "@/app/api/auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";
import Link from "next/link";
import AdminSidebar from "../component/AdminSidebar";
import SkillsManager, { SkillItem } from "../component/SkillsManager";

const DB_NAME = process.env.MONGODB_DB || "portfolio";

function AdminSkillsFallback() {
  return (
    <div className="admin-shell flex h-screen w-full items-center justify-center bg-[#09090b] font-sans text-zinc-400">
      Chargement des compétences...
    </div>
  );
}

async function AdminSkillsContent() {
  const session = await auth();

  if (!session) {
    return (
      <div className="admin-shell flex h-screen w-full items-center justify-center bg-[#09090b] font-sans text-zinc-100">
        <div className="w-full max-w-md rounded-2xl border border-zinc-800/80 bg-zinc-900/50 p-8 text-center">
          <h1 className="mb-2 text-xl font-semibold text-white">
            Accès restreint
          </h1>
          <p className="mb-6 text-sm text-zinc-400">
            Connecte-toi depuis le tableau de bord pour gérer les compétences.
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
  const rawSkills = await db
    .collection("skills")
    .find({})
    .sort({ createdAt: -1 })
    .toArray();

  const skills: SkillItem[] = rawSkills.map((s) => {
    const normalizedCategories = Array.isArray(s.categories)
      ? s.categories.map(String)
      : s.category
      ? [String(s.category)]
      : [];

    return {
      _id: String(s._id),
      name: String(s.name ?? ""),
      category: String(s.category ?? normalizedCategories[0] ?? ""),
      categories: normalizedCategories,
      level: String(s.level ?? ""),
      description: String(s.description ?? ""),
      imageUrl: String(s.imageUrl ?? ""),
      imageUrlDark: String(s.imageUrlDark ?? ""),
    };
  });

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
                Compétences techniques
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Consulte et ajoute les technologies affichées sur ton portfolio.
              </p>
            </div>
            <Link
              href="/"
              className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white"
            >
              ← Tableau de bord
            </Link>
          </header>

          <SkillsManager initialSkills={skills} />
        </div>
      </main>
    </div>
  );
}

export default function AdminSkillsPage() {
  return (
    <Suspense fallback={<AdminSkillsFallback />}>
      <AdminSkillsContent />
    </Suspense>
  );
}