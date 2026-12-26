import type {
  HomeAccentId,
  HomeConfig,
  HomeTimelineItem,
} from "./home-config";

export interface CvLanguageItem {
  id: string;
  name: string;
  level: string;
}

export interface CvCustomSectionItem {
  id: string;
  title: string;
  subtitle: string;
  period: string;
  description: string;
}

export interface CvCustomSection {
  id: string;
  title: string;
  items: CvCustomSectionItem[];
}

export interface CvOtherExperienceItem {
  id: string;
  title: string;
  organization: string;
  period: string;
  description: string;
  skills: string;
  visible: boolean;
}

export interface CvConfig {
  isPublic: boolean;
  layout: "sidebar" | "classic";
  headerStyle: "dark-grid" | "accent";
  showHeroImage: boolean;
  photoUrl: string;
  fullName: string;
  headline: string;
  summary: string;
  availability: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  autoIncludeProjects: boolean;
  autoIncludeExperience: boolean;
  autoIncludeEducation: boolean;
  autoIncludeSkills: boolean;
  groupSkillsByCategory: boolean;
  selectedProjectIds: string[];
  maxProjects: number;
  maxSkills: number;
  // Blocs colonne de gauche
  showQuickInfo: boolean;
  age: string;
  mobility: string;
  showSoftSkills: boolean;
  softSkills: string[];
  showPractice: boolean;
  practiceTitle: string;
  practiceItems: string[];
  languages: CvLanguageItem[];
  interests: string[];
  customSections: CvCustomSection[];
  showOtherExperiences: boolean;
  otherExperiences: CvOtherExperienceItem[];
  // Signature / footer de mail
  signatureGreeting: string;
  signatureCtaLabel: string;
  signatureCtaUrl: string;
  signatureShowSocials: boolean;
  signatureShowAvailability: boolean;
  signatureShowLogo: boolean;
  // Pied de page du CV (liens LinkedIn / GitHub)
  showFooterLinks: boolean;
  footerText: string;
  footerLinkedinUrl: string;
  footerGithubUrl: string;
  updatedAt?: string;
}

export interface CvProjectSummary {
  _id: string;
  publicId: string;
  title: string;
  summary: string;
  period: string;
  role: string;
  technologies: string[];
  liveUrl: string;
  repoUrl: string;
  showOnCv: boolean;
}

export interface CvSkillSummary {
  _id: string;
  name: string;
  categories: string[];
  level: string;
}

export interface CvResolvedData {
  config: CvConfig;
  accentColor: HomeAccentId;
  heroImageUrl: string;
  websiteFallback: string;
  socials: { id: string; icon: string; label: string; url: string }[];
  experiences: HomeTimelineItem[];
  educations: HomeTimelineItem[];
  projects: CvProjectSummary[];
  allProjects: CvProjectSummary[];
  skills: CvSkillSummary[];
}

export const CV_ACCENT_HEX: Record<
  HomeAccentId,
  { primary: string; soft: string; text: string; gradEnd: string }
> = {
  indigo: {
    primary: "#6366f1",
    soft: "#eef2ff",
    text: "#3730a3",
    gradEnd: "#38bdf8",
  },
  emerald: {
    primary: "#10b981",
    soft: "#ecfdf5",
    text: "#065f46",
    gradEnd: "#22d3ee",
  },
  violet: {
    primary: "#8b5cf6",
    soft: "#f5f3ff",
    text: "#5b21b6",
    gradEnd: "#f472b6",
  },
  sky: {
    primary: "#0ea5e9",
    soft: "#f0f9ff",
    text: "#075985",
    gradEnd: "#6366f1",
  },
  cyan: {
    primary: "#06b6d4",
    soft: "#ecfeff",
    text: "#155e75",
    gradEnd: "#818cf8",
  },
  rose: {
    primary: "#f43f5e",
    soft: "#fff1f2",
    text: "#9f1239",
    gradEnd: "#fb923c",
  },
  amber: {
    primary: "#f59e0b",
    soft: "#fffbeb",
    text: "#92400e",
    gradEnd: "#fb7185",
  },
  orange: {
    primary: "#f97316",
    soft: "#fff7ed",
    text: "#9a3412",
    gradEnd: "#facc15",
  },
};

export const DEFAULT_CV_CONFIG: CvConfig = {
  isPublic: true,
  layout: "sidebar",
  headerStyle: "dark-grid",
  showHeroImage: true,
  photoUrl: "",
  fullName: "Kylian Houedec",
  headline: "Développeur Fullstack & Architecture Web",
  summary:
    "Passionné par la conception d'applications web modernes, performantes et maintenables. J'attache une importance particulière à la qualité du code, à la sécurité et à la documentation de mes choix techniques.",
  availability: "Recherche une alternance",
  email: "khouedec@proton.me",
  phone: "",
  location: "Bretagne, France",
  website: "https://kylianhouedec.fr",
  autoIncludeProjects: true,
  autoIncludeExperience: true,
  autoIncludeEducation: true,
  autoIncludeSkills: true,
  groupSkillsByCategory: true,
  selectedProjectIds: [],
  maxProjects: 4,
  maxSkills: 16,
  showQuickInfo: true,
  age: "",
  mobility: "",
  showSoftSkills: true,
  softSkills: [
    "Autonomie",
    "Rigueur",
    "Travail d'équipe",
    "Curiosité technique",
  ],
  showPractice: true,
  practiceTitle: "Pratique & Veille",
  practiceItems: [
    "Auto-hébergement VPS / Docker",
    "Veille technologique",
  ],
  languages: [
    { id: "lang-fr", name: "Français", level: "Langue maternelle" },
    { id: "lang-en", name: "Anglais", level: "Technique / B2" },
  ],
  interests: ["Open Source", "Architecture logicielle", "Cybersécurité"],
  customSections: [],
  showOtherExperiences: true,
  otherExperiences: [
    {
      id: "other-exp-cite-marine",
      title: "Intérimaire en élaboration",
      organization: "Cité Marine (via Samsic Emploi)",
      period: "Septembre – Décembre 2026",
      description:
        "Travail en horaires postés (2×8) en atelier d'élaboration, respect des consignes de qualité et de sécurité.",
      skills: "Rigueur, ponctualité, adaptabilité et travail en équipe.",
      visible: true,
    },
  ],
  signatureGreeting: "Cordialement,",
  signatureCtaLabel: "Voir mon portfolio",
  signatureCtaUrl: "https://kylianhouedec.fr",
  signatureShowSocials: true,
  signatureShowAvailability: true,
  signatureShowLogo: false,
  showFooterLinks: true,
  footerText:
    "Envie d'en savoir plus sur mon parcours et mes projets ? N'hésitez pas à faire un tour sur mon LinkedIn et mon GitHub !",
  footerLinkedinUrl: "",
  footerGithubUrl: "",
};

/**
 * Résout les URLs LinkedIn et GitHub affichées en pied de page du CV
 * (priorité au champ dédié du CV, sinon récupération depuis les réseaux de l'accueil).
 */
export function resolveCvFooterLinks(
  config: Pick<CvConfig, "footerLinkedinUrl" | "footerGithubUrl">,
  socials: { label: string; url: string }[]
): { linkedinUrl: string; githubUrl: string } {
  const findSocialUrl = (needle: string) =>
    socials.find(
      (s) =>
        s.label.toLowerCase().includes(needle) ||
        s.url.toLowerCase().includes(needle)
    )?.url || "";

  return {
    linkedinUrl: config.footerLinkedinUrl?.trim() || findSocialUrl("linkedin"),
    githubUrl: config.footerGithubUrl?.trim() || findSocialUrl("github"),
  };
}

/**
 * Retourne la photo sélectionnée pour le CV (partagée avec la signature
 * mail et la bannière LinkedIn), ou la photo du Hero en secours.
 */
export function resolveCvPhotoUrl(
  config: Pick<CvConfig, "photoUrl">,
  heroImageUrl: string
): string {
  return config.photoUrl?.trim() || heroImageUrl || "";
}

function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/**
 * Détecte automatiquement les sections `timeline` de la page d'accueil
 * correspondant à « Expérience professionnelle » et « Formation ».
 */
export function extractTimelineSectionsFromHome(homeConfig: HomeConfig): {
  experiences: HomeTimelineItem[];
  educations: HomeTimelineItem[];
} {
  const experiences: HomeTimelineItem[] = [];
  const educations: HomeTimelineItem[] = [];

  for (const section of homeConfig.sections) {
    if (section.type !== "timeline") continue;
    const key = normalizeSearchText(`${section.title} ${section.subtitle}`);

    const isExperience =
      key.includes("experience") ||
      key.includes("professionnel") ||
      key.includes("stage") ||
      key.includes("carriere") ||
      key.includes("emploi");

    const isEducation =
      key.includes("formation") ||
      key.includes("etude") ||
      key.includes("diplome") ||
      key.includes("education") ||
      key.includes("scolarite");

    if (isExperience) {
      experiences.push(...section.items);
    } else if (isEducation) {
      educations.push(...section.items);
    }
  }

  return { experiences, educations };
}

export function normalizeCvConfig(raw: unknown): CvConfig {
  if (!raw || typeof raw !== "object") {
    return structuredClone(DEFAULT_CV_CONFIG);
  }
  const doc = raw as Record<string, unknown>;

  const languages: CvLanguageItem[] = Array.isArray(doc.languages)
    ? doc.languages
        .map((entry, idx) => {
          const r =
            entry && typeof entry === "object"
              ? (entry as Record<string, unknown>)
              : {};
          return {
            id: String(r.id ?? `lang-${idx}`),
            name: String(r.name ?? "").trim().slice(0, 60),
            level: String(r.level ?? "").trim().slice(0, 60),
          };
        })
        .filter((l) => l.name)
        .slice(0, 10)
    : structuredClone(DEFAULT_CV_CONFIG.languages);

  const softSkills: string[] = Array.isArray(doc.softSkills)
    ? doc.softSkills
        .map((i) => String(i ?? "").trim().slice(0, 50))
        .filter(Boolean)
        .slice(0, 12)
    : structuredClone(DEFAULT_CV_CONFIG.softSkills);

  const practiceItems: string[] = Array.isArray(doc.practiceItems)
    ? doc.practiceItems
        .map((i) => String(i ?? "").trim().slice(0, 80))
        .filter(Boolean)
        .slice(0, 8)
    : structuredClone(DEFAULT_CV_CONFIG.practiceItems);

  const interests: string[] = Array.isArray(doc.interests)
    ? doc.interests
        .map((i) => String(i ?? "").trim().slice(0, 50))
        .filter(Boolean)
        .slice(0, 12)
    : structuredClone(DEFAULT_CV_CONFIG.interests);

  const selectedProjectIds: string[] = Array.isArray(doc.selectedProjectIds)
    ? doc.selectedProjectIds
        .map((id) => String(id ?? "").trim())
        .filter(Boolean)
        .slice(0, 12)
    : [];

  const customSections: CvCustomSection[] = Array.isArray(doc.customSections)
    ? doc.customSections
        .map((sec, sIdx) => {
          if (!sec || typeof sec !== "object") return null;
          const r = sec as Record<string, unknown>;
          const title = String(r.title ?? "").trim().slice(0, 80);
          const items: CvCustomSectionItem[] = Array.isArray(r.items)
            ? r.items
                .map((it, iIdx) => {
                  const ir =
                    it && typeof it === "object"
                      ? (it as Record<string, unknown>)
                      : {};
                  return {
                    id: String(ir.id ?? `csi-${sIdx}-${iIdx}`),
                    title: String(ir.title ?? "").trim().slice(0, 120),
                    subtitle: String(ir.subtitle ?? "").trim().slice(0, 120),
                    period: String(ir.period ?? "").trim().slice(0, 60),
                    description: String(ir.description ?? "")
                      .trim()
                      .slice(0, 500),
                  };
                })
                .filter((it) => it.title || it.description)
                .slice(0, 12)
            : [];
          if (!title && items.length === 0) return null;
          return {
            id: String(r.id ?? `cs-${sIdx}`),
            title: title || "Section",
            items,
          };
        })
        .filter((s): s is CvCustomSection => s !== null)
        .slice(0, 8)
    : [];

  const otherExperiences: CvOtherExperienceItem[] = Array.isArray(
    doc.otherExperiences
  )
    ? doc.otherExperiences
        .map((it, idx) => {
          const r =
            it && typeof it === "object"
              ? (it as Record<string, unknown>)
              : {};
          return {
            id: String(r.id ?? `other-exp-${idx}`),
            title: String(r.title ?? "").trim().slice(0, 120),
            organization: String(r.organization ?? "").trim().slice(0, 120),
            period: String(r.period ?? "").trim().slice(0, 60),
            description: String(r.description ?? "").trim().slice(0, 400),
            skills: String(r.skills ?? "").trim().slice(0, 200),
            visible: typeof r.visible === "boolean" ? r.visible : true,
          };
        })
        .filter((it) => it.title || it.organization || it.description)
        .slice(0, 10)
    : structuredClone(DEFAULT_CV_CONFIG.otherExperiences);

  return {
    isPublic: typeof doc.isPublic === "boolean" ? doc.isPublic : true,
    layout: doc.layout === "classic" ? "classic" : "sidebar",
    headerStyle: doc.headerStyle === "accent" ? "accent" : "dark-grid",
    showHeroImage:
      typeof doc.showHeroImage === "boolean" ? doc.showHeroImage : true,
    photoUrl: String(doc.photoUrl ?? "").trim().slice(0, 300),
    fullName:
      String(doc.fullName ?? DEFAULT_CV_CONFIG.fullName)
        .trim()
        .slice(0, 100) || DEFAULT_CV_CONFIG.fullName,
    headline: String(doc.headline ?? DEFAULT_CV_CONFIG.headline)
      .trim()
      .slice(0, 140),
    summary: String(doc.summary ?? DEFAULT_CV_CONFIG.summary)
      .trim()
      .slice(0, 900),
    availability: String(doc.availability ?? "").trim().slice(0, 80),
    email: String(doc.email ?? "").trim().slice(0, 120),
    phone: String(doc.phone ?? "").trim().slice(0, 40),
    location: String(doc.location ?? "").trim().slice(0, 100),
    website: String(doc.website ?? "").trim().slice(0, 200),
    autoIncludeProjects:
      typeof doc.autoIncludeProjects === "boolean"
        ? doc.autoIncludeProjects
        : true,
    autoIncludeExperience:
      typeof doc.autoIncludeExperience === "boolean"
        ? doc.autoIncludeExperience
        : true,
    autoIncludeEducation:
      typeof doc.autoIncludeEducation === "boolean"
        ? doc.autoIncludeEducation
        : true,
    autoIncludeSkills:
      typeof doc.autoIncludeSkills === "boolean" ? doc.autoIncludeSkills : true,
    groupSkillsByCategory:
      typeof doc.groupSkillsByCategory === "boolean"
        ? doc.groupSkillsByCategory
        : true,
    selectedProjectIds,
    maxProjects: Math.min(8, Math.max(1, Number(doc.maxProjects) || 4)),
    maxSkills: Math.min(30, Math.max(4, Number(doc.maxSkills) || 16)),
    showQuickInfo:
      typeof doc.showQuickInfo === "boolean" ? doc.showQuickInfo : true,
    age: String(doc.age ?? "").trim().slice(0, 30),
    mobility: String(doc.mobility ?? "").trim().slice(0, 100),
    showSoftSkills:
      typeof doc.showSoftSkills === "boolean" ? doc.showSoftSkills : true,
    softSkills,
    showPractice:
      typeof doc.showPractice === "boolean" ? doc.showPractice : true,
    practiceTitle:
      String(doc.practiceTitle ?? DEFAULT_CV_CONFIG.practiceTitle)
        .trim()
        .slice(0, 60) || DEFAULT_CV_CONFIG.practiceTitle,
    practiceItems,
    languages,
    interests,
    customSections,
    showOtherExperiences:
      typeof doc.showOtherExperiences === "boolean"
        ? doc.showOtherExperiences
        : true,
    otherExperiences,
    signatureGreeting: String(
      doc.signatureGreeting ?? DEFAULT_CV_CONFIG.signatureGreeting
    )
      .trim()
      .slice(0, 60),
    signatureCtaLabel: String(
      doc.signatureCtaLabel ?? DEFAULT_CV_CONFIG.signatureCtaLabel
    )
      .trim()
      .slice(0, 40),
    signatureCtaUrl: String(
      doc.signatureCtaUrl ?? DEFAULT_CV_CONFIG.signatureCtaUrl
    )
      .trim()
      .slice(0, 200),
    signatureShowSocials:
      typeof doc.signatureShowSocials === "boolean"
        ? doc.signatureShowSocials
        : true,
    signatureShowAvailability:
      typeof doc.signatureShowAvailability === "boolean"
        ? doc.signatureShowAvailability
        : true,
    signatureShowLogo:
      typeof doc.signatureShowLogo === "boolean" ? doc.signatureShowLogo : false,
    showFooterLinks:
      typeof doc.showFooterLinks === "boolean" ? doc.showFooterLinks : true,
    footerText: String(doc.footerText ?? DEFAULT_CV_CONFIG.footerText)
      .trim()
      .slice(0, 260),
    footerLinkedinUrl: String(doc.footerLinkedinUrl ?? "").trim().slice(0, 240),
    footerGithubUrl: String(doc.footerGithubUrl ?? "").trim().slice(0, 240),
    updatedAt:
      doc.updatedAt instanceof Date
        ? doc.updatedAt.toISOString()
        : typeof doc.updatedAt === "string"
          ? doc.updatedAt
          : undefined,
  };
}
