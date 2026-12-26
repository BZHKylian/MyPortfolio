export const PROJECT_BLOCK_GROUPS = [
  { id: "story", label: "Récit & Explication" },
  { id: "engineering", label: "Technique & Architecture" },
  { id: "media", label: "Visuels & Comparatifs" },
  { id: "reflection", label: "FAQ & Bilan" },
] as const;

export type ProjectBlockGroup = (typeof PROJECT_BLOCK_GROUPS)[number]["id"];

export const PROJECT_BLOCK_TYPES = [
  "text",
  "implementation",
  "decision",
  "challenge",
  "architecture",
  "code",
  "checklist",
  "comparison",
  "image",
  "callout",
  "faq",
  "retrospective",
  "cta",
] as const;

export type ProjectBlockType = (typeof PROJECT_BLOCK_TYPES)[number];

export type CalloutVariant = "info" | "tip" | "warning" | "security";

export const CALLOUT_VARIANTS: readonly {
  id: CalloutVariant;
  label: string;
}[] = [
  { id: "info", label: "Note" },
  { id: "tip", label: "Astuce" },
  { id: "warning", label: "Attention" },
  { id: "security", label: "Sécurité" },
];

export const CODE_LANGUAGES = [
  "typescript",
  "javascript",
  "tsx",
  "python",
  "php",
  "csharp",
  "java",
  "go",
  "rust",
  "sql",
  "bash",
  "json",
  "yaml",
  "dockerfile",
  "html",
  "css",
  "text",
] as const;

export interface ArchitectureComponent {
  id: string;
  name: string;
  role: string;
}

interface BaseBlock {
  id: string;
  title: string;
  content: string;
}

export interface TextBlock extends BaseBlock {
  type: "text";
}

export interface ImplementationBlock extends BaseBlock {
  type: "implementation";
  steps: string[];
}

export interface DecisionBlock extends BaseBlock {
  type: "decision";
  chosen: string;
  alternatives: string[];
  pros: string[];
  cons: string[];
}

export interface ChallengeBlock extends BaseBlock {
  type: "challenge";
  problem: string;
  solution: string;
}

export interface ArchitectureBlock extends BaseBlock {
  type: "architecture";
  components: ArchitectureComponent[];
}

export interface CodeBlock extends BaseBlock {
  type: "code";
  language: string;
  filename: string;
  code: string;
}

export interface ChecklistBlock extends BaseBlock {
  type: "checklist";
  items: string[];
}

export interface ComparisonBlock extends BaseBlock {
  type: "comparison";
  leftLabel: string;
  leftContent: string;
  rightLabel: string;
  rightContent: string;
}

export interface ImageBlock extends BaseBlock {
  type: "image";
  imageUrl: string;
  alt: string;
  caption: string;
}

export interface CalloutBlock extends BaseBlock {
  type: "callout";
  variant: CalloutVariant;
}

export interface FaqBlock extends BaseBlock {
  type: "faq";
}

export interface RetrospectiveBlock extends BaseBlock {
  type: "retrospective";
  workedWell: string[];
  improvements: string[];
}

export interface CtaBlock extends BaseBlock {
  type: "cta";
  badge: string;
  primaryLabel: string;
  primaryUrl: string;
  secondaryLabel: string;
  secondaryUrl: string;
}

export type ProjectBlock =
  | TextBlock
  | ImplementationBlock
  | DecisionBlock
  | ChallengeBlock
  | ArchitectureBlock
  | CodeBlock
  | ChecklistBlock
  | ComparisonBlock
  | ImageBlock
  | CalloutBlock
  | FaqBlock
  | RetrospectiveBlock
  | CtaBlock;

export interface ProjectBlockMeta {
  type: ProjectBlockType;
  label: string;
  shortDesc: string;
  group: ProjectBlockGroup;
  icon: string;
  badgeClass: string;
  placeholderTitle: string;
  placeholderContent: string;
}

export const PROJECT_BLOCK_REGISTRY: Record<
  ProjectBlockType,
  ProjectBlockMeta
> = {
  text: {
    type: "text",
    label: "Section libre",
    shortDesc: "Paragraphe détaillé libre",
    group: "story",
    icon: "📝",
    badgeClass:
      "border-zinc-700/60 bg-zinc-800/60 text-zinc-700 dark:text-zinc-300",
    placeholderTitle: "Ex. Genèse du projet ou contexte métier",
    placeholderContent: "Rédige librement ton explication...",
  },
  implementation: {
    type: "implementation",
    label: "Comment j'ai fait",
    shortDesc: "Explication + étapes numérotées",
    group: "story",
    icon: "🛠️",
    badgeClass: "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300",
    placeholderTitle: "Ex. Comment j'ai mis en place le système d'upload",
    placeholderContent:
      "Explique le fonctionnement global et les choix d'implémentation...",
  },
  decision: {
    type: "decision",
    label: "Choix technique (ADR)",
    shortDesc: "Pourquoi X plutôt que Y, pour/contre",
    group: "engineering",
    icon: "⚖️",
    badgeClass:
      "border-violet-500/25 bg-violet-500/10 text-violet-700 dark:text-violet-300",
    placeholderTitle: "Ex. Pourquoi MongoDB plutôt que PostgreSQL ?",
    placeholderContent:
      "Explique le contexte, le raisonnement final et l'impact sur le projet...",
  },
  challenge: {
    type: "challenge",
    label: "Difficulté & solution",
    shortDesc: "Problème rencontré et résolution",
    group: "engineering",
    icon: "🧩",
    badgeClass:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    placeholderTitle: "Ex. Erreur de rendu dynamique avec Next.js",
    placeholderContent:
      "Ce que cette résolution t'a appris ou comment éviter ce problème à l'avenir...",
  },
  architecture: {
    type: "architecture",
    label: "Architecture",
    shortDesc: "Briques, services et responsabilités",
    group: "engineering",
    icon: "🏗️",
    badgeClass:
      "border-cyan-500/25 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
    placeholderTitle: "Ex. Découpage applicatif & flux de données",
    placeholderContent:
      "Décris comment les briques communiquent entre elles...",
  },
  code: {
    type: "code",
    label: "Extrait de code",
    shortDesc: "Snippet commenté avec langage",
    group: "engineering",
    icon: "💻",
    badgeClass:
      "border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
    placeholderTitle: "Ex. Validation et sécurisation de la route API",
    placeholderContent: "Explique ce que fait ce morceau de code et pourquoi...",
  },
  checklist: {
    type: "checklist",
    label: "Liste / Fonctionnalités",
    shortDesc: "Points clés, tests ou sécurité",
    group: "engineering",
    icon: "✅",
    badgeClass:
      "border-teal-500/25 bg-teal-500/10 text-teal-700 dark:text-teal-300",
    placeholderTitle: "Ex. Mesures de sécurité mises en place",
    placeholderContent: "Note complémentaire optionnelle...",
  },
  comparison: {
    type: "comparison",
    label: "Comparatif / Avant-Après",
    shortDesc: "Mise en regard de deux approches",
    group: "media",
    icon: "↔️",
    badgeClass:
      "border-fuchsia-500/25 bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300",
    placeholderTitle: "Ex. Optimisation des performances de la page",
    placeholderContent: "Synthèse ou explication de l'écart observé...",
  },
  image: {
    type: "image",
    label: "Image / Schéma",
    shortDesc: "Capture ou diagramme annoté",
    group: "media",
    icon: "🖼️",
    badgeClass:
      "border-pink-500/25 bg-pink-500/10 text-pink-700 dark:text-pink-300",
    placeholderTitle: "Ex. Schéma de l'architecture Docker",
    placeholderContent: "Explique ce qu'il faut observer sur ce visuel...",
  },
  callout: {
    type: "callout",
    label: "Encadré clé",
    shortDesc: "Note, astuce, alerte ou sécurité",
    group: "story",
    icon: "💡",
    badgeClass:
      "border-orange-500/25 bg-orange-500/10 text-orange-700 dark:text-orange-300",
    placeholderTitle: "Ex. Point d'attention sur la sécurité",
    placeholderContent: "Message concis mis en avant dans la lecture...",
  },
  faq: {
    type: "faq",
    label: "Question FAQ",
    shortDesc: "Question / réponse repliable",
    group: "reflection",
    icon: "💬",
    badgeClass:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    placeholderTitle: "Ex. Ce projet est-il déployable facilement ?",
    placeholderContent: "Rédige la réponse complète à cette question...",
  },
  retrospective: {
    type: "retrospective",
    label: "Bilan & Rétrospective",
    shortDesc: "Points forts & axes d'amélioration",
    group: "reflection",
    icon: "🎯",
    badgeClass:
      "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    placeholderTitle: "Ex. Ce que je ferais différemment aujourd'hui",
    placeholderContent: "Synthèse du retour d'expérience...",
  },
  cta: {
    type: "cta",
    label: "Appel à l'action",
    shortDesc: "Encart avec boutons (contact, démo, code)",
    group: "reflection",
    icon: "🚀",
    badgeClass:
      "border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
    placeholderTitle: "Ex. Envie d'en savoir plus ou d'en discuter ?",
    placeholderContent:
      "Invite le visiteur à explorer le code, tester la démo ou te contacter...",
  },
};

export const PROJECT_BLOCK_TEMPLATES: readonly {
  id: string;
  label: string;
  description: string;
  types: readonly ProjectBlockType[];
}[] = [
  {
    id: "case-study",
    label: "Étude de cas complète",
    description: "Architecture + Comment j'ai fait + Choix + Difficulté + Bilan",
    types: [
      "architecture",
      "implementation",
      "decision",
      "challenge",
      "retrospective",
    ],
  },
  {
    id: "technical-deep-dive",
    label: "Focus technique",
    description: "Choix technique + Code + Comparatif + Sécurité",
    types: ["decision", "code", "comparison", "checklist"],
  },
  {
    id: "faq-pack",
    label: "Pack FAQ (3 questions)",
    description: "3 blocs FAQ prêts à remplir",
    types: ["faq", "faq", "faq"],
  },
];

export const PROJECT_IMAGE_PREFIX = "/assets/image/projects/";
export const MAX_BLOCKS_PER_PROJECT = 60;

export function generateBlockId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `blk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const BLOCK_TYPE_SET = new Set<string>(PROJECT_BLOCK_TYPES);
const CALLOUT_VARIANT_SET = new Set<string>(CALLOUT_VARIANTS.map((v) => v.id));

export function isValidBlockType(value: string): value is ProjectBlockType {
  return BLOCK_TYPE_SET.has(value);
}

export function createEmptyBlock(type: ProjectBlockType): ProjectBlock {
  const id = generateBlockId();
  switch (type) {
    case "implementation":
      return { id, type, title: "", content: "", steps: [] };
    case "decision":
      return {
        id,
        type,
        title: "",
        content: "",
        chosen: "",
        alternatives: [],
        pros: [],
        cons: [],
      };
    case "challenge":
      return { id, type, title: "", content: "", problem: "", solution: "" };
    case "architecture":
      return { id, type, title: "", content: "", components: [] };
    case "code":
      return {
        id,
        type,
        title: "",
        content: "",
        language: "typescript",
        filename: "",
        code: "",
      };
    case "checklist":
      return { id, type, title: "", content: "", items: [] };
    case "comparison":
      return {
        id,
        type,
        title: "",
        content: "",
        leftLabel: "Avant",
        leftContent: "",
        rightLabel: "Après",
        rightContent: "",
      };
    case "image":
      return { id, type, title: "", content: "", imageUrl: "", alt: "", caption: "" };
    case "callout":
      return { id, type, title: "", content: "", variant: "info" };
    case "faq":
      return { id, type, title: "", content: "" };
    case "retrospective":
      return { id, type, title: "", content: "", workedWell: [], improvements: [] };
    case "cta":
      return {
        id,
        type,
        title: "",
        content: "",
        badge: "Échangeons",
        primaryLabel: "Me contacter",
        primaryUrl: "/#contact",
        secondaryLabel: "",
        secondaryUrl: "",
      };
    case "text":
    default:
      return { id, type: "text", title: "", content: "" };
  }
}

function cleanStringList(input: unknown, maxItems = 40, maxLen = 500): string[] {
  if (!Array.isArray(input)) return [];
  const out: string[] = [];
  for (const item of input) {
    const s = String(item ?? "").trim();
    if (!s) continue;
    out.push(s.slice(0, maxLen));
    if (out.length >= maxItems) break;
  }
  return out;
}

function cleanComponents(input: unknown): ArchitectureComponent[] {
  if (!Array.isArray(input)) return [];
  const out: ArchitectureComponent[] = [];
  for (let i = 0; i < input.length && out.length < 30; i++) {
    const entry = input[i];
    if (!entry || typeof entry !== "object") continue;
    const rec = entry as Record<string, unknown>;
    const name = String(rec.name ?? "").trim().slice(0, 120);
    const role = String(rec.role ?? "").trim().slice(0, 500);
    if (!name && !role) continue;
    const id = String(rec.id ?? "").trim() || `cmp-${i}-${Date.now()}`;
    out.push({ id, name, role });
  }
  return out;
}

export function validateBlockImageUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith(PROJECT_IMAGE_PREFIX) &&
    !trimmed.includes("..") &&
    !trimmed.includes("\\")
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function isBlockEmpty(block: ProjectBlock): boolean {
  if (block.title.trim() || block.content.trim()) return false;
  switch (block.type) {
    case "implementation":
      return block.steps.every((s) => !s.trim());
    case "decision":
      return (
        !block.chosen.trim() &&
        block.alternatives.every((s) => !s.trim()) &&
        block.pros.every((s) => !s.trim()) &&
        block.cons.every((s) => !s.trim())
      );
    case "challenge":
      return !block.problem.trim() && !block.solution.trim();
    case "architecture":
      return block.components.every((c) => !c.name.trim() && !c.role.trim());
    case "code":
      return !block.code.trim() && !block.filename.trim();
    case "checklist":
      return block.items.every((s) => !s.trim());
    case "comparison":
      return !block.leftContent.trim() && !block.rightContent.trim();
    case "image":
      return !block.imageUrl.trim() && !block.caption.trim();
    case "retrospective":
      return (
        block.workedWell.every((s) => !s.trim()) &&
        block.improvements.every((s) => !s.trim())
      );
    case "cta":
      return (
        !block.primaryLabel.trim() &&
        !block.secondaryLabel.trim() &&
        !block.badge.trim()
      );
    default:
      return true;
  }
}

function normalizeRawBlock(
  entry: unknown,
  fallbackIndex: number
): ProjectBlock | null {
  if (!entry || typeof entry !== "object") return null;
  const rec = entry as Record<string, unknown>;
  const rawType = String(rec.type ?? "text").trim();
  const mappedLegacyType =
    rawType === "custom" ? "text" : rawType;
  const type: ProjectBlockType = isValidBlockType(mappedLegacyType)
    ? mappedLegacyType
    : "text";

  const id = String(rec.id ?? "").trim() || `blk-${fallbackIndex}`;
  const title = String(rec.title ?? "").trim().slice(0, 200);
  const content = String(rec.content ?? "").trim().slice(0, 12000);

  switch (type) {
    case "implementation":
      return { id, type, title, content, steps: cleanStringList(rec.steps, 30, 500) };
    case "decision":
      return {
        id,
        type,
        title,
        content,
        chosen: String(rec.chosen ?? "").trim().slice(0, 200),
        alternatives: cleanStringList(rec.alternatives, 20, 200),
        pros: cleanStringList(rec.pros, 20, 300),
        cons: cleanStringList(rec.cons, 20, 300),
      };
    case "challenge":
      return {
        id,
        type,
        title,
        content,
        problem: String(rec.problem ?? "").trim().slice(0, 4000),
        solution: String(rec.solution ?? "").trim().slice(0, 4000),
      };
    case "architecture":
      return {
        id,
        type,
        title,
        content,
        components: cleanComponents(rec.components),
      };
    case "code":
      return {
        id,
        type,
        title,
        content,
        language: String(rec.language ?? "typescript").trim().slice(0, 32) || "typescript",
        filename: String(rec.filename ?? "").trim().slice(0, 180),
        code: String(rec.code ?? "").replace(/\r\n/g, "\n").slice(0, 15000),
      };
    case "checklist":
      return { id, type, title, content, items: cleanStringList(rec.items, 40, 400) };
    case "comparison":
      return {
        id,
        type,
        title,
        content,
        leftLabel: String(rec.leftLabel ?? "Avant").trim().slice(0, 80) || "Avant",
        leftContent: String(rec.leftContent ?? "").trim().slice(0, 4000),
        rightLabel: String(rec.rightLabel ?? "Après").trim().slice(0, 80) || "Après",
        rightContent: String(rec.rightContent ?? "").trim().slice(0, 4000),
      };
    case "image": {
      const validUrl = validateBlockImageUrl(String(rec.imageUrl ?? ""));
      return {
        id,
        type,
        title,
        content,
        imageUrl: validUrl ?? "",
        alt: String(rec.alt ?? "").trim().slice(0, 200),
        caption: String(rec.caption ?? "").trim().slice(0, 300),
      };
    }
    case "callout": {
      const rawVariant = String(rec.variant ?? "info").trim();
      const variant: CalloutVariant = CALLOUT_VARIANT_SET.has(rawVariant)
        ? (rawVariant as CalloutVariant)
        : "info";
      return { id, type, title, content, variant };
    }
    case "faq":
      return { id, type, title, content };
    case "retrospective":
      return {
        id,
        type,
        title,
        content,
        workedWell: cleanStringList(rec.workedWell, 25, 400),
        improvements: cleanStringList(rec.improvements, 25, 400),
      };
    case "cta": {
      const cleanLinkUrl = (raw: unknown) => {
        const s = String(raw ?? "").trim().slice(0, 300);
        if (!s) return "";
        if (s.startsWith("#") || s.startsWith("/") || s.startsWith("mailto:")) {
          return s;
        }
        try {
          const parsed = new URL(s);
          return parsed.protocol === "http:" || parsed.protocol === "https:"
            ? parsed.toString()
            : "";
        } catch {
          return "";
        }
      };
      return {
        id,
        type,
        title,
        content,
        badge: String(rec.badge ?? "").trim().slice(0, 60),
        primaryLabel: String(rec.primaryLabel ?? "").trim().slice(0, 50),
        primaryUrl: cleanLinkUrl(rec.primaryUrl),
        secondaryLabel: String(rec.secondaryLabel ?? "").trim().slice(0, 50),
        secondaryUrl: cleanLinkUrl(rec.secondaryUrl),
      };
    }
    case "text":
    default:
      return { id, type: "text", title, content };
  }
}

export function serializeProjectBlocks(
  rawBlocks: unknown,
  legacySections?: unknown
): ProjectBlock[] {
  const source =
    Array.isArray(rawBlocks) && rawBlocks.length > 0
      ? rawBlocks
      : Array.isArray(legacySections)
        ? legacySections
        : [];

  const blocks: ProjectBlock[] = [];
  for (let i = 0; i < source.length && blocks.length < MAX_BLOCKS_PER_PROJECT; i++) {
    const normalized = normalizeRawBlock(source[i], i);
    if (!normalized || isBlockEmpty(normalized)) continue;
    blocks.push(normalized);
  }
  return blocks;
}

export function parseProjectBlocks(
  raw: FormDataEntryValue | null,
  pendingImageIds: ReadonlySet<string> = new Set()
): { blocks: ProjectBlock[]; error?: string } {
  if (raw === null || raw === "") return { blocks: [] };
  if (typeof raw !== "string") {
    return { blocks: [], error: "Format des blocs invalide." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { blocks: [], error: "Format des blocs invalide." };
  }

  if (!Array.isArray(parsed)) {
    return { blocks: [], error: "Format des blocs invalide." };
  }

  if (parsed.length > MAX_BLOCKS_PER_PROJECT) {
    return {
      blocks: [],
      error: `Tu peux ajouter au maximum ${MAX_BLOCKS_PER_PROJECT} blocs par projet.`,
    };
  }

  const blocks: ProjectBlock[] = [];
  for (let i = 0; i < parsed.length; i++) {
    const item = parsed[i];
    if (!item || typeof item !== "object") continue;
    const rawRec = item as Record<string, unknown>;
    const normalized = normalizeRawBlock(item, i);
    if (!normalized) continue;

    if (normalized.type === "image") {
      const rawUrl = String(rawRec.imageUrl ?? "");
      if (rawUrl.trim() && validateBlockImageUrl(rawUrl) === null) {
        return {
          blocks: [],
          error: `L'URL d'image du bloc ${i + 1} est invalide.`,
        };
      }
    }

    const hasPendingImage =
      normalized.type === "image" && pendingImageIds.has(normalized.id);

    if (isBlockEmpty(normalized) && !hasPendingImage) continue;

    if (!normalized.title) {
      return {
        blocks: [],
        error: `Le bloc ${i + 1} (${PROJECT_BLOCK_REGISTRY[normalized.type].label}) doit avoir un titre ou une question.`,
      };
    }

    if (normalized.type === "faq" && !normalized.content) {
      return {
        blocks: [],
        error: `La question FAQ « ${normalized.title} » doit avoir une réponse.`,
      };
    }

    if (normalized.type === "code" && !normalized.code.trim()) {
      return {
        blocks: [],
        error: `Le bloc de code « ${normalized.title} » doit contenir du code.`,
      };
    }

    if (
      normalized.type === "image" &&
      !normalized.imageUrl &&
      !hasPendingImage
    ) {
      return {
        blocks: [],
        error: `Le bloc image « ${normalized.title} » doit avoir une image.`,
      };
    }

    blocks.push(normalized);
  }

  return { blocks };
}

export function collectBlockLocalImageUrls(blocks: readonly ProjectBlock[]): Set<string> {
  const urls = new Set<string>();
  for (const block of blocks) {
    if (
      block.type === "image" &&
      block.imageUrl.startsWith(PROJECT_IMAGE_PREFIX)
    ) {
      urls.add(block.imageUrl);
    }
  }
  return urls;
}
