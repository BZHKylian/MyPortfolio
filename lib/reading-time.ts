import type { ProjectItem } from "./projects";

const SECONDS_PER_WORD = 60 / 200; // ~200 mots/min en lecture technique
const SECONDS_PER_CODE_LINE = 2.5;
const SECONDS_COVER_IMAGE = 5;
const SECONDS_BLOCK_IMAGE = 10;
const SECONDS_ARCH_COMPONENT = 4;
const SECONDS_DECISION_OR_COMPARISON = 8;
const SECONDS_FAQ_ITEM = 4;

function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

function countNonEmptyLines(code: string): number {
  return code
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean).length;
}

/**
 * Estime le temps réel de consultation d'un projet (en secondes) en pondérant
 * différemment la prose, les blocs de code, les visuels, les schémas d'architecture
 * et les sections de réflexion (ADR, comparatifs, FAQ).
 */
export function estimateProjectReadingSeconds(project: ProjectItem): number {
  let seconds = 0;

  // En-tête, résumé, contexte, chiffres clés, objectifs & roadmap
  const baseTexts = [
    project.title,
    project.summary,
    project.description,
    project.context.role,
    project.context.organization,
    project.context.teamSize,
    project.context.duration,
    ...project.highlights.flatMap((h) => [h.label, h.value]),
    ...project.objectives,
    ...project.roadmap,
  ];
  seconds += countWords(baseTexts.join(" ")) * SECONDS_PER_WORD;

  if (project.imageUrl) {
    seconds += SECONDS_COVER_IMAGE;
  }

  for (const block of project.blocks) {
    seconds +=
      countWords(`${block.title} ${block.content}`) * SECONDS_PER_WORD;

    switch (block.type) {
      case "implementation":
        seconds += countWords(block.steps.join(" ")) * SECONDS_PER_WORD;
        break;
      case "decision":
        seconds += SECONDS_DECISION_OR_COMPARISON;
        seconds +=
          countWords(
            [
              block.chosen,
              ...block.alternatives,
              ...block.pros,
              ...block.cons,
            ].join(" ")
          ) * SECONDS_PER_WORD;
        break;
      case "challenge":
        seconds +=
          countWords(`${block.problem} ${block.solution}`) * SECONDS_PER_WORD;
        break;
      case "architecture":
        seconds += block.components.length * SECONDS_ARCH_COMPONENT;
        seconds +=
          countWords(
            block.components.flatMap((c) => [c.name, c.role]).join(" ")
          ) * SECONDS_PER_WORD;
        break;
      case "code":
        seconds += countNonEmptyLines(block.code) * SECONDS_PER_CODE_LINE;
        break;
      case "checklist":
        seconds += countWords(block.items.join(" ")) * SECONDS_PER_WORD;
        break;
      case "comparison":
        seconds += SECONDS_DECISION_OR_COMPARISON;
        seconds +=
          countWords(
            `${block.leftLabel} ${block.leftContent} ${block.rightLabel} ${block.rightContent}`
          ) * SECONDS_PER_WORD;
        break;
      case "image":
        if (block.imageUrl) {
          seconds += SECONDS_BLOCK_IMAGE;
        }
        seconds += countWords(block.caption) * SECONDS_PER_WORD;
        break;
      case "faq":
        seconds += SECONDS_FAQ_ITEM;
        break;
      case "retrospective":
        seconds +=
          countWords([...block.workedWell, ...block.improvements].join(" ")) *
          SECONDS_PER_WORD;
        break;
      case "cta":
        seconds +=
          countWords(
            `${block.badge} ${block.primaryLabel} ${block.secondaryLabel}`
          ) * SECONDS_PER_WORD;
        break;
      default:
        break;
    }
  }

  return Math.max(0, Math.round(seconds));
}

/**
 * Formate une durée en secondes de manière lisible :
 * - < 60 s -> "< 1 min de lecture"
 * - 1 à 5 min -> arrondi aux 30 s supérieures ("~1 min 30 de lecture")
 * - >= 5 min -> arrondi à la minute supérieure ("~6 min de lecture")
 */
export function formatReadingTime(totalSeconds: number): string {
  if (totalSeconds < 60) {
    return "< 1 min de lecture";
  }

  if (totalSeconds < 300) {
    const roundedHalf = Math.ceil(totalSeconds / 30) * 30;
    const mins = Math.floor(roundedHalf / 60);
    const secs = roundedHalf % 60;
    return secs === 0
      ? `~${mins} min de lecture`
      : `~${mins} min ${secs} de lecture`;
  }

  const mins = Math.ceil(totalSeconds / 60);
  return `~${mins} min de lecture`;
}
