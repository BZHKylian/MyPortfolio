import path from "node:path";
import crypto from "node:crypto";
import clientPromise from "@/lib/mongodb";
import {
  deleteUploadFileIfLocal,
  ensureUploadDir,
  writeUploadFile,
} from "@/lib/upload-fs";
import { ensureProjectPublicId } from "@/lib/project-hash";
import { resolveProjectsTechnologyNames } from "@/lib/skills-sync";
import { serializeProject, slugifyProject } from "@/lib/projects";
import {
  DEFAULT_HOME_CONFIG,
  HOME_IMAGE_PREFIX,
  HomeConfig,
  HomeProjectSummary,
  HomeSection,
  HomeSkillSummary,
  normalizeHomeConfig,
} from "@/lib/home-config";

const DB_NAME = process.env.MONGODB_DB || "portfolio";
const HOME_DOC_ID = "home";

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/svg+xml": ".svg",
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const SECTION_IMAGE_PREFIX = "sectionImage_";

export async function saveHomeImage(
  file: File,
  baseNameInput: string
): Promise<string> {
  const ext = ALLOWED_MIME_TYPES[file.type];
  if (!ext) {
    throw new Error("Format non supporté (PNG, JPG, WebP, AVIF, SVG).");
  }

  const uploadDir = await ensureUploadDir("home");

  const baseName = slugifyProject(baseNameInput) || "home";
  const uniqueSuffix = crypto.randomBytes(4).toString("hex");
  const fileName = `${baseName}-${uniqueSuffix}${ext}`;
  const filePath = path.join(uploadDir, fileName);

  await writeUploadFile(filePath, Buffer.from(await file.arrayBuffer()));

  return `${HOME_IMAGE_PREFIX}${fileName}`;
}

export async function deleteHomeImageIfLocal(imageUrl: string) {
  await deleteUploadFileIfLocal(imageUrl, HOME_IMAGE_PREFIX, "home");
}

export async function getHomeConfig(): Promise<HomeConfig> {
  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const doc = await db
      .collection<{ _id: string }>("site_config")
      .findOne({ _id: HOME_DOC_ID });

    if (!doc) return structuredClone(DEFAULT_HOME_CONFIG);
    return normalizeHomeConfig(doc);
  } catch (error) {
    console.error("getHomeConfig error:", error);
    return structuredClone(DEFAULT_HOME_CONFIG);
  }
}

export async function getHomeDynamicData(): Promise<{
  projects: HomeProjectSummary[];
  skills: HomeSkillSummary[];
}> {
  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);

    const [rawProjects, rawSkills] = await Promise.all([
      db
        .collection("projects")
        .find({ published: true })
        .sort({ featured: -1, createdAt: -1 })
        .limit(12)
        .toArray(),
      db
        .collection("skills")
        .find({})
        .sort({ createdAt: -1 })
        .limit(40)
        .toArray(),
    ]);

    const projectRecords = rawProjects.map(
      (raw) => raw as unknown as Record<string, unknown>
    );
    const resolvedTechMap = await resolveProjectsTechnologyNames(
      db,
      projectRecords
    );

    const projects: HomeProjectSummary[] = await Promise.all(
      projectRecords.map(async (record) => {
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
          slug: p.slug,
          summary: p.summary || p.description,
          categories: p.categories,
          technologies: p.technologies,
          imageUrl: p.imageUrl,
          repoUrl: p.repoUrl,
          liveUrl: p.liveUrl,
          featured: p.featured,
          state: p.state,
          period: p.period,
          blocksCount: p.blocks.length,
        };
      })
    );

    const skills: HomeSkillSummary[] = rawSkills.map((s) => ({
      _id: String(s._id),
      name: String(s.name ?? ""),
      categories: Array.isArray(s.categories)
        ? s.categories.map(String)
        : s.category
          ? [String(s.category)]
          : [],
      level: String(s.level ?? ""),
      imageUrl: String(s.imageUrl ?? ""),
    }));

    return { projects, skills };
  } catch (error) {
    console.error("getHomeDynamicData error:", error);
    return { projects: [], skills: [] };
  }
}

export async function parseHomeFormData(formData: FormData): Promise<{
  config?: HomeConfig;
  newlySavedUrls: string[];
  error?: string;
}> {
  const rawConfig = formData.get("config");
  if (typeof rawConfig !== "string" || !rawConfig) {
    return { newlySavedUrls: [], error: "Configuration manquante." };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawConfig);
  } catch {
    return { newlySavedUrls: [], error: "Format de configuration invalide." };
  }

  const normalized = normalizeHomeConfig(parsedJson);

  // Validation préalable des images
  const pendingFiles = new Map<string, File>();
  for (const [key, value] of formData.entries()) {
    if (!key.startsWith(SECTION_IMAGE_PREFIX)) continue;
    if (!(value instanceof File) || value.size === 0) continue;
    if (value.size > MAX_FILE_SIZE) {
      return {
        newlySavedUrls: [],
        error: "Une image dépasse la taille maximale de 5 Mo.",
      };
    }
    if (!ALLOWED_MIME_TYPES[value.type]) {
      return {
        newlySavedUrls: [],
        error: "Format d'image non supporté (PNG, JPG, WebP, AVIF, SVG).",
      };
    }
    pendingFiles.set(key.slice(SECTION_IMAGE_PREFIX.length), value);
  }

  const newlySavedUrls: string[] = [];
  try {
    const finalSections: HomeSection[] = [];
    for (const sec of normalized.sections) {
      if (sec.type === "hero" || sec.type === "about") {
        const pending = pendingFiles.get(sec.id);
        if (pending) {
          const uploadedUrl = await saveHomeImage(pending, sec.type);
          newlySavedUrls.push(uploadedUrl);
          finalSections.push({ ...sec, imageUrl: uploadedUrl });
          continue;
        }
      }
      finalSections.push(sec);
    }

    return {
      config: { ...normalized, sections: finalSections },
      newlySavedUrls,
    };
  } catch (error) {
    await Promise.all(
      newlySavedUrls.map((url) => deleteHomeImageIfLocal(url))
    );
    throw error;
  }
}
