import clientPromise from "@/lib/mongodb";
import { getHomeConfig } from "@/lib/home-server";
import { ensureProjectPublicId } from "@/lib/project-hash";
import { resolveProjectsTechnologyNames } from "@/lib/skills-sync";
import { serializeProject } from "@/lib/projects";
import {
  CV_ACCENT_HEX,
  CvConfig,
  CvProjectSummary,
  CvResolvedData,
  CvSkillSummary,
  DEFAULT_CV_CONFIG,
  extractTimelineSectionsFromHome,
  normalizeCvConfig,
} from "@/lib/cv-config";

const DB_NAME = process.env.MONGODB_DB || "portfolio";
const CV_DOC_ID = "cv";

export async function getCvConfig(): Promise<CvConfig> {
  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const doc = await db
      .collection<{ _id: string }>("site_config")
      .findOne({ _id: CV_DOC_ID });

    if (!doc) return structuredClone(DEFAULT_CV_CONFIG);
    return normalizeCvConfig(doc);
  } catch (error) {
    console.error("getCvConfig error:", error);
    return structuredClone(DEFAULT_CV_CONFIG);
  }
}

export async function getCvResolvedData(): Promise<CvResolvedData> {
  const [config, homeConfig] = await Promise.all([
    getCvConfig(),
    getHomeConfig(),
  ]);

  const { experiences, educations } =
    extractTimelineSectionsFromHome(homeConfig);

  const heroSection = homeConfig.sections.find((s) => s.type === "hero");
  const heroImageUrl =
    heroSection && heroSection.type === "hero" ? heroSection.imageUrl : "";

  let allProjects: CvProjectSummary[] = [];
  let skills: CvSkillSummary[] = [];

  try {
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
        .find({})
        .sort({ createdAt: -1 })
        .toArray(),
    ]);

    const records = rawProjects.map(
      (p) => p as unknown as Record<string, unknown>
    );
    const resolvedTechMap = await resolveProjectsTechnologyNames(db, records);

    allProjects = await Promise.all(
      records.map(async (record) => {
        const publicId = await ensureProjectPublicId(db, record);
        const p = serializeProject({
          ...record,
          publicId,
          technologies: resolvedTechMap.get(String(record._id)) ?? [],
        });
        return {
          _id: publicId,
          publicId,
          title: p.title,
          summary: p.cvDescription || p.summary || p.description,
          period: p.period,
          role: p.context.role,
          technologies: p.technologies,
          liveUrl: p.liveUrl,
          repoUrl: p.repoUrl,
          showOnCv: p.showOnCv,
        };
      })
    );

    skills = rawSkills.map((s) => ({
      _id: String(s._id),
      name: String(s.name ?? ""),
      categories: Array.isArray(s.categories)
        ? s.categories.map(String)
        : s.category
          ? [String(s.category)]
          : [],
      level: String(s.level ?? ""),
    }));
  } catch (error) {
    console.error("getCvResolvedData error:", error);
  }

  const selectedSet = new Set(config.selectedProjectIds);
  const projects =
    selectedSet.size > 0
      ? allProjects.filter((p) => selectedSet.has(p.publicId))
      : allProjects.filter((p) => p.showOnCv);

  return {
    config,
    accentColor: homeConfig.theme.accentColor,
    heroImageUrl,
    websiteFallback:
      process.env.NODE_ENV === "production"
        ? "https://kylianhouedec.fr"
        : "http://localhost:3000",
    socials: homeConfig.theme.socials.filter((s) => s.label && s.url),
    experiences,
    educations,
    projects,
    allProjects,
    skills,
  };
}

export { CV_ACCENT_HEX };
