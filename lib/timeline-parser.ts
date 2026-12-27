import type { HomeConfig } from "./home-config";
import type { CvOtherExperienceItem } from "./cv-config";

export type ParcoursKind = "formation" | "experience" | "other";

export interface ParcoursEntry {
  id: string;
  kind: ParcoursKind;
  sectionTitle: string;
  title: string;
  organization: string;
  period: string;
  description: string;
  skills?: string;
  /** Année décimale de début (ex. 2023.7 pour sept. 2023) */
  start: number;
  /** Année décimale de fin (ex. 2026.5 pour juin 2026) */
  end: number;
  /** Vrai si la période a été déduite de façon fiable */
  hasParsedSpan: boolean;
}

const FRENCH_MONTHS: Record<string, number> = {
  janv: 0,
  janvier: 0,
  fev: 1,
  fevr: 1,
  fevrier: 1,
  mars: 2,
  avr: 3,
  avril: 3,
  mai: 4,
  juin: 5,
  juil: 6,
  juillet: 6,
  aout: 7,
  sept: 8,
  septembre: 8,
  oct: 9,
  octobre: 9,
  nov: 10,
  novembre: 10,
  dec: 11,
  decembre: 11,
};

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function detectMonth(text: string): number | null {
  const norm = normalizeText(text);
  for (const [key, idx] of Object.entries(FRENCH_MONTHS)) {
    const re = new RegExp(`\\b${key}\\.?\\b`, "i");
    if (re.test(norm)) return idx;
  }
  return null;
}

/**
 * Parse une période libre ("2023 - 2026", "Septembre – Décembre 2026",
 * "Mai 2025 – Juillet 2025", "Depuis 2024", "2024") en intervalle numérique
 * d'années décimales pour positionner fidèlement les chevauchements.
 */
export function parsePeriodSpan(
  rawPeriod: string,
  fallbackYear = 2025,
  options: { isFormation?: boolean } = {}
): { start: number; end: number; hasParsedSpan: boolean } {
  const text = rawPeriod.trim();
  if (!text) {
    return { start: fallbackYear, end: fallbackYear + 0.5, hasParsedSpan: false };
  }

  const isFormation = options.isFormation === true;
  const norm = normalizeText(text);
  const parts = text.split(/\s*[–—-]\s*|\s+a\s+|\s+au\s+/i).filter(Boolean);
  const allYears = [...text.matchAll(/\b(20\d{2}|19\d{2})\b/g)].map((m) =>
    Number(m[1])
  );

  const isOngoing =
    norm.includes("actuel") ||
    norm.includes("present") ||
    norm.includes("en cours") ||
    norm.includes("aujourd") ||
    norm.includes("depuis");

  // Cas 1 : deux parties séparées (ex. "Septembre – Décembre 2026" ou "2023 - 2026")
  if (parts.length >= 2) {
    const leftYears = [...parts[0].matchAll(/\b(20\d{2}|19\d{2})\b/g)].map((m) =>
      Number(m[1])
    );
    const rightYears = [...parts[1].matchAll(/\b(20\d{2}|19\d{2})\b/g)].map(
      (m) => Number(m[1])
    );

    const startMonth = detectMonth(parts[0]);
    const endMonth = detectMonth(parts[1]);

    const startYear =
      leftYears[0] ?? rightYears[0] ?? allYears[0] ?? fallbackYear;
    const endYear = isOngoing
      ? Math.max(startYear + 1, 2027)
      : rightYears[0] ?? leftYears[0] ?? startYear;

    // Par défaut, une formation sans mois précisé s'étend de septembre à septembre.
    const start =
      startMonth !== null
        ? startYear + startMonth / 12
        : isFormation
          ? startYear + 8 / 12
          : startYear;

    const end = isOngoing
      ? Math.max(start + 0.5, 2026.95)
      : endMonth !== null
        ? endYear + (endMonth + 1) / 12
        : isFormation
          ? endYear + 8 / 12
          : endYear > startYear
            ? endYear + 1
            : endYear + 0.85;

    return {
      start,
      end: Math.max(end, start + 1 / 12),
      hasParsedSpan: allYears.length > 0,
    };
  }

  // Cas 2 : "Depuis 2024"
  if (isOngoing && allYears.length > 0) {
    const startYear = allYears[0];
    const startMonth = detectMonth(text) ?? 0;
    const start = startYear + startMonth / 12;
    return {
      start,
      end: Math.max(start + 0.5, 2026.95),
      hasParsedSpan: true,
    };
  }

  // Cas 3 : année ou mois+année unique
  if (allYears.length > 0) {
    const y = allYears[0];
    const m = detectMonth(text);
    if (m !== null) {
      return { start: y + m / 12, end: y + (m + 1) / 12, hasParsedSpan: true };
    }
    return { start: y, end: y + 1, hasParsedSpan: true };
  }

  return { start: fallbackYear, end: fallbackYear + 0.5, hasParsedSpan: false };
}

const FORMATION_KEYWORDS = [
  "baccalaureat",
  "bac ",
  "bac.",
  "but ",
  "bts ",
  "dut ",
  "licence",
  "bachelor",
  "master",
  "diplome",
  "formation",
  "etude",
  "lycee",
  "universite",
  "iut",
  "ecole",
  "scolarite",
  "certif",
];

const EXPERIENCE_KEYWORDS = [
  "stage",
  "alternance",
  "apprentissage",
  "emploi",
  "cdi",
  "cdd",
  "interim",
  "developpeur",
  "technicien",
  "ingenieur",
  "mission",
  "entreprise",
];

function classifySection(title: string, subtitle: string): ParcoursKind {
  const key = normalizeText(`${title} ${subtitle}`);
  const hasFormation =
    key.includes("formation") ||
    key.includes("etude") ||
    key.includes("diplome") ||
    key.includes("education") ||
    key.includes("scolarite");
  const hasExperience =
    key.includes("experience") ||
    key.includes("stage") ||
    key.includes("pro");

  // Si la section mélange explicitement les deux, on s'appuiera sur chaque item
  if (hasFormation && !hasExperience) return "formation";
  return "experience";
}

function classifyItem(
  item: { title: string; organization: string; description: string },
  sectionKind: ParcoursKind
): ParcoursKind {
  const text = ` ${normalizeText(`${item.title} ${item.organization} ${item.description}`)} `;
  const isExp = EXPERIENCE_KEYWORDS.some((kw) => text.includes(kw));
  const isForm = FORMATION_KEYWORDS.some((kw) => text.includes(kw));

  if (isExp && !isForm) return "experience";
  if (isForm && !isExp) return "formation";
  if (isExp && isForm) {
    // Ex. "Stage développeur" mentionnant l'école dans la description : priorité au titre
    const titleNorm = ` ${normalizeText(item.title)} `;
    if (EXPERIENCE_KEYWORDS.some((kw) => titleNorm.includes(kw))) {
      return "experience";
    }
    if (FORMATION_KEYWORDS.some((kw) => titleNorm.includes(kw))) {
      return "formation";
    }
  }
  return sectionKind;
}

/**
 * Assemble l'ensemble du parcours à partir des sections `timeline` de la page
 * d'accueil et des « Autres expériences » du générateur de CV.
 */
export function buildParcoursEntries(
  homeConfig: HomeConfig,
  otherExperiences: CvOtherExperienceItem[] = []
): ParcoursEntry[] {
  const entries: ParcoursEntry[] = [];

  for (const section of homeConfig.sections) {
    if (section.type !== "timeline") continue;
    const sectionKind = classifySection(section.title, section.subtitle);

    for (const item of section.items) {
      const kind = classifyItem(item, sectionKind);
      const span = parsePeriodSpan(item.period, 2025, {
        isFormation: kind === "formation",
      });
      entries.push({
        id: item.id,
        kind,
        sectionTitle:
          section.title || (kind === "formation" ? "Formation" : "Expérience"),
        title: item.title,
        organization: item.organization,
        period: item.period,
        description: item.description,
        ...span,
      });
    }
  }

  for (const other of otherExperiences) {
    if (!other.visible) continue;
    if (!other.title && !other.organization && !other.description) continue;
    const span = parsePeriodSpan(other.period);
    entries.push({
      id: other.id,
      kind: "other",
      sectionTitle: "Autres expériences",
      title: other.title,
      organization: other.organization,
      period: other.period,
      description: other.description,
      skills: other.skills,
      ...span,
    });
  }

  // Tri chronologique (du plus ancien au plus récent) pour la frise /parcours
  return entries.sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    return a.end - b.end;
  });
}

/**
 * Formate la durée affichée : uniquement en années lorsque > 1 an
 * (ex. "3 ans"), sinon en mois (ex. "4 mois").
 */
export function formatDurationLabel(start: number, end: number): string {
  const months = Math.max(1, Math.round((end - start) * 12));
  if (months > 12) {
    const years = Math.round(months / 12);
    return `${years} an${years > 1 ? "s" : ""}`;
  }
  if (months === 12) {
    return "1 an";
  }
  return `${months} mois`;
}
