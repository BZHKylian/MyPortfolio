import { getDb } from "@/lib/mongodb";
import {
  deleteUploadFileIfLocal,
  optimizeAndSaveImage,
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

const CACHE_TTL_MS = 60_000;
const ERROR_BACKOFF_MS = 15_000;

interface TtlCacheEntry<T> {
  value: T;
  expiresAt: number;
  inFlight: Promise<T> | null;
}

interface HomeCacheStore {
  config: TtlCacheEntry<HomeConfig> | null;
  dynamicData: TtlCacheEntry<{
    projects: HomeProjectSummary[];
    skills: HomeSkillSummary[];
  }> | null;
}

const globalForHomeCache = globalThis as typeof globalThis & {
  __portfolioHomeCache?: HomeCacheStore;
};

const homeCache: HomeCacheStore =
  globalForHomeCache.__portfolioHomeCache ??
  (globalForHomeCache.__portfolioHomeCache = {
    config: null,
    dynamicData: null,
  });

/**
 * Invalide le cache mémoire de la page d'accueil (TTL 60s) après une
 * modification admin afin que les changements soient visibles immédiatement.
 */
export function invalidateHomeCache() {
  homeCache.config = null;
  homeCache.dynamicData = null;
}

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/svg+xml": ".svg",
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const SECTION_IMAGE_PREFIX = "sectionImage_";
const SECTION_IMAGE_DARK_PREFIX = "sectionImageDark_";
const SOCIAL_LOGO_PREFIX = "socialLogo_";
const SOCIAL_LOGO_DARK_PREFIX = "socialLogoDark_";

export async function saveHomeImage(
  file: File,
  baseNameInput: string
): Promise<string> {
  const ext = ALLOWED_MIME_TYPES[file.type];
  if (!ext) {
    throw new Error("Format non supporté (PNG, JPG, WebP, AVIF, SVG).");
  }

  return optimizeAndSaveImage({
    file,
    baseName: slugifyProject(baseNameInput) || "home",
    fallbackExt: ext,
    prefix: HOME_IMAGE_PREFIX,
    segments: ["home"],
  });
}

export async function deleteHomeImageIfLocal(imageUrl: string) {
  await deleteUploadFileIfLocal(imageUrl, HOME_IMAGE_PREFIX, "home");
}

export async function getHomeConfig(): Promise<HomeConfig> {
  const now = performance.now();
  const cached = homeCache.config;

  if (cached && cached.expiresAt > now) {
    return cached.value;
  }
  if (cached?.inFlight) {
    return cached.inFlight;
  }

  const fetchPromise = (async () => {
    try {
      const db = await getDb(DB_NAME);
      const doc = await db
        .collection<{ _id: string }>("site_config")
        .findOne({ _id: HOME_DOC_ID });

      const value = doc
        ? normalizeHomeConfig(doc)
        : structuredClone(DEFAULT_HOME_CONFIG);

      homeCache.config = {
        value,
        expiresAt: performance.now() + CACHE_TTL_MS,
        inFlight: null,
      };
      return value;
    } catch (error) {
      console.error("getHomeConfig error:", error);
      // En cas d'erreur MongoDB, réutilise la dernière valeur en cache pendant
      // un court backoff pour éviter de marteler le serveur.
      const fallback = cached?.value ?? structuredClone(DEFAULT_HOME_CONFIG);
      homeCache.config = {
        value: fallback,
        expiresAt: performance.now() + ERROR_BACKOFF_MS,
        inFlight: null,
      };
      return fallback;
    }
  })();

  homeCache.config = {
    value: cached?.value ?? structuredClone(DEFAULT_HOME_CONFIG),
    expiresAt: cached?.expiresAt ?? 0,
    inFlight: fetchPromise,
  };

  return fetchPromise;
}

export async function getHomeDynamicData(): Promise<{
  projects: HomeProjectSummary[];
  skills: HomeSkillSummary[];
}> {
  const now = performance.now();
  const cached = homeCache.dynamicData;

  if (cached && cached.expiresAt > now) {
    return cached.value;
  }
  if (cached?.inFlight) {
    return cached.inFlight;
  }

  const fetchPromise = (async () => {
    try {
      const db = await getDb(DB_NAME);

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
            imageUrlDark: p.imageUrlDark,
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
        imageUrlDark: String(s.imageUrlDark ?? ""),
      }));

      const value = { projects, skills };
      homeCache.dynamicData = {
        value,
        expiresAt: performance.now() + CACHE_TTL_MS,
        inFlight: null,
      };
      return value;
    } catch (error) {
      console.error("getHomeDynamicData error:", error);
      // Conserve la dernière donnée valide en cache pendant le backoff.
      const fallback = cached?.value ?? { projects: [], skills: [] };
      homeCache.dynamicData = {
        value: fallback,
        expiresAt: performance.now() + ERROR_BACKOFF_MS,
        inFlight: null,
      };
      return fallback;
    }
  })();

  homeCache.dynamicData = {
    value: cached?.value ?? { projects: [], skills: [] },
    expiresAt: cached?.expiresAt ?? 0,
    inFlight: fetchPromise,
  };

  return fetchPromise;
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

  // Validation préalable des images (sections + logos réseaux, clair/sombre)
  const pendingFiles = new Map<string, File>();
  const pendingDarkFiles = new Map<string, File>();
  const pendingSocialLogos = new Map<string, File>();
  const pendingSocialLogosDark = new Map<string, File>();
  for (const [key, value] of formData.entries()) {
    const isLight = key.startsWith(SECTION_IMAGE_PREFIX);
    const isDark = key.startsWith(SECTION_IMAGE_DARK_PREFIX);
    const isSocLight = key.startsWith(SOCIAL_LOGO_PREFIX);
    const isSocDark = key.startsWith(SOCIAL_LOGO_DARK_PREFIX);
    if (!isLight && !isDark && !isSocLight && !isSocDark) continue;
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
    if (isSocDark) {
      pendingSocialLogosDark.set(key.slice(SOCIAL_LOGO_DARK_PREFIX.length), value);
    } else if (isSocLight) {
      pendingSocialLogos.set(key.slice(SOCIAL_LOGO_PREFIX.length), value);
    } else if (isDark) {
      pendingDarkFiles.set(key.slice(SECTION_IMAGE_DARK_PREFIX.length), value);
    } else {
      pendingFiles.set(key.slice(SECTION_IMAGE_PREFIX.length), value);
    }
  }

  const newlySavedUrls: string[] = [];
  try {
    const finalSections: HomeSection[] = [];
    for (const sec of normalized.sections) {
      if (sec.type === "hero" || sec.type === "about") {
        let nextSec = sec;
        const pending = pendingFiles.get(sec.id);
        if (pending) {
          const uploadedUrl = await saveHomeImage(pending, sec.type);
          newlySavedUrls.push(uploadedUrl);
          nextSec = { ...nextSec, imageUrl: uploadedUrl };
        }
        const pendingDark = pendingDarkFiles.get(sec.id);
        if (pendingDark) {
          const uploadedDarkUrl = await saveHomeImage(
            pendingDark,
            `${sec.type}-dark`
          );
          newlySavedUrls.push(uploadedDarkUrl);
          nextSec = { ...nextSec, imageUrlDark: uploadedDarkUrl };
        }
        finalSections.push(nextSec);
        continue;
      }
      finalSections.push(sec);
    }

    const finalSocials = [];
    for (const soc of normalized.theme.socials) {
      let nextSoc = soc;
      const pendingLogo = pendingSocialLogos.get(soc.id);
      if (pendingLogo) {
        const uploadedUrl = await saveHomeImage(
          pendingLogo,
          `social-${soc.label || soc.id}`
        );
        newlySavedUrls.push(uploadedUrl);
        nextSoc = { ...nextSoc, logoUrl: uploadedUrl };
      }
      const pendingLogoDark = pendingSocialLogosDark.get(soc.id);
      if (pendingLogoDark) {
        const uploadedDarkUrl = await saveHomeImage(
          pendingLogoDark,
          `social-${soc.label || soc.id}-dark`
        );
        newlySavedUrls.push(uploadedDarkUrl);
        nextSoc = { ...nextSoc, logoUrlDark: uploadedDarkUrl };
      }
      finalSocials.push(nextSoc);
    }

    return {
      config: {
        ...normalized,
        theme: { ...normalized.theme, socials: finalSocials },
        sections: finalSections,
      },
      newlySavedUrls,
    };
  } catch (error) {
    await Promise.all(
      newlySavedUrls.map((url) => deleteHomeImageIfLocal(url))
    );
    throw error;
  }
}
