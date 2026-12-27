import {
  deleteUploadFileIfLocal,
  optimizeAndSaveImage,
} from "@/lib/upload-fs";
import {
  PROJECT_IMAGE_PREFIX,
  ProjectBlock,
  parseProjectBlocks,
} from "./project-blocks";
import {
  ProjectContext,
  ProjectLink,
  ProjectMetric,
  ProjectState,
  isValidProjectState,
  parseExtraLinks,
  parseOrderedStringList,
  parseProjectContext,
  parseProjectMetrics,
  parseStringArray,
  slugifyProject,
  validateHttpUrl,
} from "./projects";

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/svg+xml": ".svg",
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const BLOCK_IMAGE_FIELD_PREFIX = "blockImage_";

function validateImageFile(file: File, label: string): string | null {
  if (file.size > MAX_FILE_SIZE) {
    return `${label} dépasse la taille maximale de 5 Mo.`;
  }
  if (!ALLOWED_MIME_TYPES[file.type]) {
    return `Format non supporté pour ${label}. Utilise PNG, JPG, WebP, AVIF ou SVG.`;
  }
  return null;
}

export async function saveProjectImage(
  file: File,
  baseNameInput: string
): Promise<string> {
  const ext = ALLOWED_MIME_TYPES[file.type];
  if (!ext) {
    throw new Error("Format d'image non supporté.");
  }

  return optimizeAndSaveImage({
    file,
    baseName: slugifyProject(baseNameInput) || "projet",
    fallbackExt: ext,
    prefix: PROJECT_IMAGE_PREFIX,
    segments: ["projects"],
  });
}

export async function deleteProjectImageIfLocal(imageUrl: string) {
  await deleteUploadFileIfLocal(imageUrl, PROJECT_IMAGE_PREFIX, "projects");
}

export interface ParsedProjectPayload {
  title: string;
  summary: string;
  description: string;
  categories: string[];
  technologies: string[];
  context: ProjectContext;
  objectives: string[];
  highlights: ProjectMetric[];
  roadmap: string[];
  docsUrl: string;
  videoUrl: string;
  extraLinks: ProjectLink[];
  blocks: ProjectBlock[];
  state: ProjectState;
  period: string;
  repoUrl: string;
  liveUrl: string;
  imageUrl: string;
  imageUrlDark: string;
  published: boolean;
  featured: boolean;
  showOnCv: boolean;
  cvDescription: string;
  newlySavedUrls: string[];
}

export async function parseProjectFormData(
  formData: FormData,
  options: { existingImageUrl?: string; existingImageUrlDark?: string } = {}
): Promise<{ data?: ParsedProjectPayload; error?: string }> {
  const title = String(formData.get("title") ?? "").trim();
  const summary = String(formData.get("summary") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const categories = parseStringArray(formData.get("categories"));
  const technologies = parseStringArray(formData.get("technologies"));
  const context = parseProjectContext(formData.get("context"));
  const objectives = parseOrderedStringList(formData.get("objectives"), 25, 300);
  const highlights = parseProjectMetrics(formData.get("highlights"));
  const roadmap = parseOrderedStringList(formData.get("roadmap"), 25, 300);
  const rawState = String(formData.get("state") ?? "Terminé").trim();
  const period = String(formData.get("period") ?? "").trim();
  const published = formData.get("published") === "true";
  const featured = formData.get("featured") === "true";
  const showOnCv = formData.get("showOnCv") === "true";
  const cvDescription = String(formData.get("cvDescription") ?? "")
    .trim()
    .slice(0, 600);
  const removeImage = formData.get("removeImage") === "true";
  const removeImageDark = formData.get("removeImageDark") === "true";

  if (!title) {
    return { error: "Le titre du projet est obligatoire." };
  }
  if (title.length > 120) {
    return { error: "Le titre ne doit pas dépasser 120 caractères." };
  }
  if (categories.length === 0) {
    return { error: "Sélectionne au moins une catégorie." };
  }

  const state = isValidProjectState(rawState) ? rawState : "Terminé";

  const repoUrl = validateHttpUrl(String(formData.get("repoUrl") ?? ""));
  if (repoUrl === null) {
    return { error: "L'URL du dépôt doit commencer par http:// ou https://." };
  }

  const liveUrl = validateHttpUrl(String(formData.get("liveUrl") ?? ""));
  if (liveUrl === null) {
    return { error: "L'URL de démo doit commencer par http:// ou https://." };
  }

  const docsUrl = validateHttpUrl(String(formData.get("docsUrl") ?? ""));
  if (docsUrl === null) {
    return {
      error: "L'URL de la documentation doit commencer par http:// ou https://.",
    };
  }

  const videoUrl = validateHttpUrl(String(formData.get("videoUrl") ?? ""));
  if (videoUrl === null) {
    return {
      error: "L'URL de la vidéo doit commencer par http:// ou https://.",
    };
  }

  const { links: extraLinks, error: linksError } = parseExtraLinks(
    formData.get("extraLinks")
  );
  if (linksError) {
    return { error: linksError };
  }

  // Validation préalable de tous les fichiers images (couverture + blocs)
  const coverEntry = formData.get("image");
  const coverFile =
    coverEntry instanceof File && coverEntry.size > 0 ? coverEntry : null;
  if (coverFile) {
    const coverErr = validateImageFile(coverFile, "L'image de couverture (clair)");
    if (coverErr) return { error: coverErr };
  }

  const coverDarkEntry = formData.get("imageDark");
  const coverDarkFile =
    coverDarkEntry instanceof File && coverDarkEntry.size > 0
      ? coverDarkEntry
      : null;
  if (coverDarkFile) {
    const coverDarkErr = validateImageFile(
      coverDarkFile,
      "L'image de couverture (sombre)"
    );
    if (coverDarkErr) return { error: coverDarkErr };
  }

  const pendingBlockImages = new Map<string, File>();
  for (const [key, value] of formData.entries()) {
    if (!key.startsWith(BLOCK_IMAGE_FIELD_PREFIX)) continue;
    if (!(value instanceof File) || value.size === 0) continue;
    const blockId = key.slice(BLOCK_IMAGE_FIELD_PREFIX.length);
    if (!blockId) continue;
    const err = validateImageFile(value, "Une image de bloc");
    if (err) return { error: err };
    pendingBlockImages.set(blockId, value);
  }

  const { blocks, error: blocksError } = parseProjectBlocks(
    formData.get("blocks"),
    new Set(pendingBlockImages.keys())
  );
  if (blocksError) {
    return { error: blocksError };
  }

  // Écriture des fichiers uniquement après que toute la validation a réussi
  const newlySavedUrls: string[] = [];
  try {
    let imageUrl = removeImage ? "" : options.existingImageUrl ?? "";
    if (coverFile) {
      imageUrl = await saveProjectImage(coverFile, title);
      newlySavedUrls.push(imageUrl);
    }

    let imageUrlDark = removeImageDark
      ? ""
      : options.existingImageUrlDark ?? "";
    if (coverDarkFile) {
      imageUrlDark = await saveProjectImage(coverDarkFile, `${title}-dark`);
      newlySavedUrls.push(imageUrlDark);
    }

    const finalBlocks: ProjectBlock[] = [];
    for (const block of blocks) {
      if (block.type === "image") {
        const pendingFile = pendingBlockImages.get(block.id);
        if (pendingFile) {
          const uploadedUrl = await saveProjectImage(
            pendingFile,
            `${title}-${block.title || "schema"}`
          );
          newlySavedUrls.push(uploadedUrl);
          finalBlocks.push({ ...block, imageUrl: uploadedUrl });
          continue;
        }
      }
      finalBlocks.push(block);
    }

    return {
      data: {
        title,
        summary,
        description,
        categories,
        technologies,
        context,
        objectives,
        highlights,
        roadmap,
        docsUrl,
        videoUrl,
        extraLinks,
        blocks: finalBlocks,
        state,
        period,
        repoUrl,
        liveUrl,
        imageUrl,
        imageUrlDark,
        published,
        featured,
        showOnCv,
        cvDescription,
        newlySavedUrls,
      },
    };
  } catch (error) {
    await Promise.all(
      newlySavedUrls.map((url) => deleteProjectImageIfLocal(url))
    );
    throw error;
  }
}
