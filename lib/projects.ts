import {
  ProjectBlock,
  PROJECT_BLOCK_REGISTRY,
  PROJECT_IMAGE_PREFIX,
  collectBlockLocalImageUrls,
  parseProjectBlocks,
  serializeProjectBlocks,
} from "./project-blocks";

export type { ProjectBlock };

export const PROJECT_CATEGORIES = [
  "Web / Fullstack",
  "Application / Logiciel",
  "Mobile",
  "API / Backend",
  "DevOps & Infra",
  "Cybersécurité",
  "Système / Embarqué",
  "IA / Data",
  "Autre",
] as const;

export const PROJECT_STATES = [
  "Terminé",
  "En cours",
  "Maintenance",
  "Archivé",
] as const;

export type ProjectState = (typeof PROJECT_STATES)[number];

export interface ProjectContext {
  role: string;
  organization: string;
  teamSize: string;
  duration: string;
}

export interface ProjectMetric {
  id: string;
  label: string;
  value: string;
}

export interface ProjectLink {
  id: string;
  label: string;
  url: string;
}

export interface ProjectItem {
  _id: string;
  publicId: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  categories: string[];
  technologies: string[];
  technologyIds: string[];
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
  createdAt?: string;
  updatedAt?: string;
}

export function slugifyProject(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function parseStringArray(raw: FormDataEntryValue | null): string[] {
  if (typeof raw !== "string") return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const result: string[] = [];
    for (const entry of parsed) {
      const cleaned = String(entry).trim();
      if (!cleaned) continue;
      const key = cleaned.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(cleaned);
    }
    return result;
  } catch {
    return [];
  }
}

export function parseOrderedStringList(
  raw: FormDataEntryValue | null,
  maxItems = 30,
  maxLen = 300
): string[] {
  if (typeof raw !== "string") return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out: string[] = [];
    for (const entry of parsed) {
      const cleaned = String(entry ?? "").trim();
      if (!cleaned) continue;
      out.push(cleaned.slice(0, maxLen));
      if (out.length >= maxItems) break;
    }
    return out;
  } catch {
    return [];
  }
}

export function validateHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isValidProjectState(value: string): value is ProjectState {
  return (PROJECT_STATES as readonly string[]).includes(value);
}

export function parseProjectContext(raw: FormDataEntryValue | null): ProjectContext {
  const empty: ProjectContext = {
    role: "",
    organization: "",
    teamSize: "",
    duration: "",
  };
  if (typeof raw !== "string" || !raw) return empty;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return empty;
    return {
      role: String(parsed.role ?? "").trim().slice(0, 120),
      organization: String(parsed.organization ?? "").trim().slice(0, 120),
      teamSize: String(parsed.teamSize ?? "").trim().slice(0, 80),
      duration: String(parsed.duration ?? "").trim().slice(0, 80),
    };
  } catch {
    return empty;
  }
}

export function parseProjectMetrics(raw: FormDataEntryValue | null): ProjectMetric[] {
  if (typeof raw !== "string" || !raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out: ProjectMetric[] = [];
    for (let i = 0; i < parsed.length && out.length < 12; i++) {
      const entry = parsed[i];
      if (!entry || typeof entry !== "object") continue;
      const rec = entry as Record<string, unknown>;
      const label = String(rec.label ?? "").trim().slice(0, 80);
      const value = String(rec.value ?? "").trim().slice(0, 60);
      if (!label || !value) continue;
      const id = String(rec.id ?? "").trim() || `kpi-${i}`;
      out.push({ id, label, value });
    }
    return out;
  } catch {
    return [];
  }
}

export function parseExtraLinks(
  raw: FormDataEntryValue | null
): { links: ProjectLink[]; error?: string } {
  if (typeof raw !== "string" || !raw) return { links: [] };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { links: [], error: "Format des liens additionnels invalide." };
  }
  if (!Array.isArray(parsed)) return { links: [] };

  const links: ProjectLink[] = [];
  for (let i = 0; i < parsed.length && links.length < 15; i++) {
    const entry = parsed[i];
    if (!entry || typeof entry !== "object") continue;
    const rec = entry as Record<string, unknown>;
    const label = String(rec.label ?? "").trim().slice(0, 80);
    const rawUrl = String(rec.url ?? "").trim();
    if (!label && !rawUrl) continue;
    if (!label || !rawUrl) {
      return {
        links: [],
        error: `Le lien additionnel ${i + 1} doit avoir un libellé et une URL.`,
      };
    }
    const url = validateHttpUrl(rawUrl);
    if (url === null) {
      return {
        links: [],
        error: `L'URL du lien « ${label} » doit commencer par http:// ou https://.`,
      };
    }
    const id = String(rec.id ?? "").trim() || `lnk-${i}`;
    links.push({ id, label, url });
  }
  return { links };
}

export function collectProjectLocalImageUrls(project: {
  imageUrl?: string;
  imageUrlDark?: string;
  blocks?: readonly ProjectBlock[];
}): Set<string> {
  const urls = collectBlockLocalImageUrls(project.blocks ?? []);
  if (
    project.imageUrl &&
    project.imageUrl.startsWith(PROJECT_IMAGE_PREFIX)
  ) {
    urls.add(project.imageUrl);
  }
  if (
    project.imageUrlDark &&
    project.imageUrlDark.startsWith(PROJECT_IMAGE_PREFIX)
  ) {
    urls.add(project.imageUrlDark);
  }
  return urls;
}

export function serializeProject(doc: Record<string, unknown>): ProjectItem {
  const rawState = String(doc.state ?? "Terminé");
  const rawCategories = Array.isArray(doc.categories)
    ? doc.categories.map((c) => String(c).trim()).filter(Boolean)
    : doc.category
      ? [String(doc.category).trim()]
      : [];

  const rawTechnologies = Array.isArray(doc.technologies)
    ? doc.technologies.map((t) => String(t).trim()).filter(Boolean)
    : [];

  const rawTechnologyIds = Array.isArray(doc.technologyIds)
    ? doc.technologyIds.map((id) => String(id).trim()).filter(Boolean)
    : [];

  const rawCtx =
    doc.context && typeof doc.context === "object"
      ? (doc.context as Record<string, unknown>)
      : {};

  const context: ProjectContext = {
    role: String(rawCtx.role ?? ""),
    organization: String(rawCtx.organization ?? ""),
    teamSize: String(rawCtx.teamSize ?? ""),
    duration: String(rawCtx.duration ?? ""),
  };

  const objectives = Array.isArray(doc.objectives)
    ? doc.objectives.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const roadmap = Array.isArray(doc.roadmap)
    ? doc.roadmap.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const highlights: ProjectMetric[] = Array.isArray(doc.highlights)
    ? doc.highlights
        .map((entry, idx) => {
          if (!entry || typeof entry !== "object") return null;
          const rec = entry as Record<string, unknown>;
          const label = String(rec.label ?? "").trim();
          const value = String(rec.value ?? "").trim();
          if (!label || !value) return null;
          return { id: String(rec.id ?? `kpi-${idx}`), label, value };
        })
        .filter((m): m is ProjectMetric => m !== null)
    : [];

  const extraLinks: ProjectLink[] = Array.isArray(doc.extraLinks)
    ? doc.extraLinks
        .map((entry, idx) => {
          if (!entry || typeof entry !== "object") return null;
          const rec = entry as Record<string, unknown>;
          const label = String(rec.label ?? "").trim();
          const url = String(rec.url ?? "").trim();
          if (!label || !url) return null;
          return { id: String(rec.id ?? `lnk-${idx}`), label, url };
        })
        .filter((l): l is ProjectLink => l !== null)
    : [];

  const blocks = serializeProjectBlocks(doc.blocks, doc.sections);

  const createdAt =
    doc.createdAt instanceof Date
      ? doc.createdAt.toISOString()
      : typeof doc.createdAt === "string"
        ? doc.createdAt
        : undefined;

  const updatedAt =
    doc.updatedAt instanceof Date
      ? doc.updatedAt.toISOString()
      : typeof doc.updatedAt === "string"
        ? doc.updatedAt
        : undefined;

  return {
    _id: String(doc._id),
    publicId: String(doc.publicId ?? ""),
    title: String(doc.title ?? ""),
    slug: String(doc.slug ?? ""),
    summary: String(doc.summary ?? ""),
    description: String(doc.description ?? ""),
    categories: rawCategories,
    technologies: rawTechnologies,
    technologyIds: rawTechnologyIds,
    context,
    objectives,
    highlights,
    roadmap,
    docsUrl: String(doc.docsUrl ?? ""),
    videoUrl: String(doc.videoUrl ?? ""),
    extraLinks,
    blocks,
    state: isValidProjectState(rawState) ? rawState : "Terminé",
    period: String(doc.period ?? ""),
    repoUrl: String(doc.repoUrl ?? ""),
    liveUrl: String(doc.liveUrl ?? ""),
    imageUrl: String(doc.imageUrl ?? ""),
    imageUrlDark: String(doc.imageUrlDark ?? ""),
    published: Boolean(doc.published),
    featured: Boolean(doc.featured),
    showOnCv: Boolean(doc.showOnCv),
    cvDescription: String(doc.cvDescription ?? ""),
    createdAt,
    updatedAt,
  };
}

export function getBlockSearchText(block: ProjectBlock): string {
  const parts = [block.title, block.content, PROJECT_BLOCK_REGISTRY[block.type].label];
  switch (block.type) {
    case "implementation":
      parts.push(...block.steps);
      break;
    case "decision":
      parts.push(block.chosen, ...block.alternatives, ...block.pros, ...block.cons);
      break;
    case "challenge":
      parts.push(block.problem, block.solution);
      break;
    case "architecture":
      parts.push(...block.components.flatMap((c) => [c.name, c.role]));
      break;
    case "code":
      parts.push(block.filename, block.language, block.code);
      break;
    case "checklist":
      parts.push(...block.items);
      break;
    case "comparison":
      parts.push(block.leftLabel, block.leftContent, block.rightLabel, block.rightContent);
      break;
    case "image":
      parts.push(block.caption, block.alt);
      break;
    case "retrospective":
      parts.push(...block.workedWell, ...block.improvements);
      break;
    case "cta":
      parts.push(block.badge, block.primaryLabel, block.secondaryLabel);
      break;
    default:
      break;
  }
  return parts.join(" ");
}

export { parseProjectBlocks };
