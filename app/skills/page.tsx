import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { getDb } from "@/lib/mongodb";
import { getHomeConfig, getHomeDynamicData } from "@/lib/home-server";
import MaintenanceScreen from "@/app/components/Home/MaintenanceScreen";
import LoadingScreen from "@/app/components/Loading/LoadingScreen";
import { PublicSiteChrome } from "@/app/components/Projects/PublicProjectsCatalog";
import PublicSkillsCatalog, {
  type PublicSkillItem,
} from "@/app/components/Skills/PublicSkillsCatalog";

export const metadata: Metadata = {
  title: "Compétences — Kylian Houedec",
  description:
    "Découvrez ma stack technique, mes compétences classées par domaine et les projets associés.",
};

async function SkillsContent() {
  await connection();
  const [homeConfig, session, dynamicData] = await Promise.all([
    getHomeConfig(),
    auth(),
    getHomeDynamicData(),
  ]);

  if (homeConfig.theme.maintenance.enabled && !session) {
    return (
      <MaintenanceScreen
        maintenance={homeConfig.theme.maintenance}
        accentColor={homeConfig.theme.accentColor}
      />
    );
  }

  let skills: PublicSkillItem[] = [];
  try {
    const db = await getDb();
    const rawSkills = await db
      .collection("skills")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    skills = rawSkills.map((s) => ({
      _id: String(s._id),
      name: String(s.name ?? ""),
      categories: Array.isArray(s.categories)
        ? s.categories.map(String)
        : s.category
          ? [String(s.category)]
          : [],
      level: String(s.level ?? ""),
      description: String(s.description ?? ""),
      imageUrl: String(s.imageUrl ?? ""),
      imageUrlDark: String(s.imageUrlDark ?? ""),
    }));
  } catch (error) {
    console.error("SkillsContent error:", error);
  }

  return (
    <PublicSiteChrome theme={homeConfig.theme}>
      <PublicSkillsCatalog
        skills={skills}
        projects={dynamicData.projects}
        accentColor={homeConfig.theme.accentColor}
      />
    </PublicSiteChrome>
  );
}

export default function SkillsPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <SkillsContent />
    </Suspense>
  );
}
