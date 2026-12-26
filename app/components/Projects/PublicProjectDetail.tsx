"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalloutVariant,
  PROJECT_BLOCK_REGISTRY,
  ProjectBlock,
} from "@/lib/project-blocks";
import { ProjectItem, ProjectLink, getBlockSearchText } from "@/lib/projects";
import {
  HomeProjectSummary,
  HomeThemeConfig,
  getHomeAccent,
} from "@/lib/home-config";
import { PublicSiteChrome } from "./PublicProjectsCatalog";

const CALLOUT_STYLES: Record<CalloutVariant, string> = {
  info: "border-sky-500/30 bg-sky-500/10 text-sky-800 dark:text-sky-200",
  tip: "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200",
  warning:
    "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200",
  security: "border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-200",
};

function estimateReadingMinutes(project: ProjectItem): number {
  const chunks = [
    project.title,
    project.summary,
    project.description,
    ...project.objectives,
    ...project.roadmap,
    ...project.blocks.map((b) => getBlockSearchText(b)),
  ];
  const words = chunks
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

function BlockView({
  block,
  cardCls,
  cardRadius,
  btnRadius,
  accentButton,
  accentOutline,
  accentBadge,
  isOpen,
  onToggle,
}: {
  block: ProjectBlock;
  cardCls: string;
  cardRadius: string;
  btnRadius: string;
  accentButton: string;
  accentOutline: string;
  accentBadge: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const meta = PROJECT_BLOCK_REGISTRY[block.type];

  if (block.type === "faq") {
    return (
      <div
        id={`bloc-${block.id}`}
        className={`scroll-mt-24 overflow-hidden ${cardRadius} ${cardCls}`}
      >
        <button
          type="button"
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-neutral-100/70 dark:hover:bg-neutral-900"
        >
          <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            {block.title}
          </span>
          <span
            className={`shrink-0 text-xs text-neutral-500 transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          >
            ▾
          </span>
        </button>
        {isOpen && (
          <div className="border-t border-neutral-200 px-5 py-4 text-sm leading-relaxed whitespace-pre-wrap text-neutral-700 dark:border-neutral-800 dark:text-neutral-300">
            {block.content}
          </div>
        )}
      </div>
    );
  }

  if (block.type === "callout") {
    return (
      <div
        id={`bloc-${block.id}`}
        className={`scroll-mt-24 border p-5 ${cardRadius} ${CALLOUT_STYLES[block.variant]}`}
      >
        <p className="text-sm font-semibold">
          {meta.icon} {block.title}
        </p>
        {block.content && (
          <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap opacity-90">
            {block.content}
          </p>
        )}
      </div>
    );
  }

  if (block.type === "cta") {
    const isExtPrimary =
      block.primaryUrl.startsWith("http://") ||
      block.primaryUrl.startsWith("https://");
    const isExtSecondary =
      block.secondaryUrl.startsWith("http://") ||
      block.secondaryUrl.startsWith("https://");

    return (
      <section
        id={`bloc-${block.id}`}
        className={`scroll-mt-24 border p-6 text-center sm:p-8 ${cardRadius} ${cardCls}`}
      >
        <div className="mx-auto max-w-2xl space-y-3">
          {block.badge && (
            <span
              className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${accentBadge}`}
            >
              {block.badge}
            </span>
          )}
          <h2 className="text-xl font-bold text-neutral-900 sm:text-2xl dark:text-neutral-50">
            {block.title}
          </h2>
          {block.content && (
            <p className="text-sm leading-relaxed whitespace-pre-wrap text-neutral-600 dark:text-neutral-300">
              {block.content}
            </p>
          )}
          {(block.primaryLabel || block.secondaryLabel) && (
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              {block.primaryLabel && (
                <a
                  href={block.primaryUrl || "/#contact"}
                  target={isExtPrimary ? "_blank" : undefined}
                  rel={isExtPrimary ? "noopener noreferrer" : undefined}
                  className={`inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold transition active:scale-[0.98] ${btnRadius} ${accentButton}`}
                >
                  <span>{block.primaryLabel}</span>
                  <span>{isExtPrimary ? "↗" : "→"}</span>
                </a>
              )}
              {block.secondaryLabel && (
                <a
                  href={block.secondaryUrl || "/projets"}
                  target={isExtSecondary ? "_blank" : undefined}
                  rel={isExtSecondary ? "noopener noreferrer" : undefined}
                  className={`inline-flex items-center gap-1.5 border px-5 py-2.5 text-xs font-semibold transition active:scale-[0.98] ${btnRadius} ${accentOutline}`}
                >
                  <span>{block.secondaryLabel}</span>
                  <span>{isExtSecondary ? "↗" : "→"}</span>
                </a>
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      id={`bloc-${block.id}`}
      className={`scroll-mt-24 space-y-4 p-5 sm:p-6 ${cardRadius} ${cardCls}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
        >
          <span>{meta.icon}</span>
          <span>{meta.label}</span>
        </span>
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">
          {block.title}
        </h2>
      </div>

      {block.type === "decision" && (
        <div className="space-y-3">
          {block.chosen && (
            <p className="text-sm text-neutral-700 dark:text-neutral-200">
              <span className="font-semibold text-violet-700 dark:text-violet-300">
                Option retenue :
              </span>{" "}
              {block.chosen}
            </p>
          )}
          {block.alternatives.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-neutral-500">
                Alternatives écartées :
              </span>
              {block.alternatives.map((alt, i) => (
                <span
                  key={i}
                  className="rounded-md border border-neutral-200 bg-neutral-100 px-2 py-0.5 text-xs text-neutral-500 line-through dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
                >
                  {alt}
                </span>
              ))}
            </div>
          )}
          {(block.pros.length > 0 || block.cons.length > 0) && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {block.pros.length > 0 && (
                <ul className="space-y-1.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 text-xs text-neutral-700 dark:text-neutral-200">
                  {block.pros.map((p, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="font-bold text-emerald-500">+</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              )}
              {block.cons.length > 0 && (
                <ul className="space-y-1.5 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3.5 text-xs text-neutral-700 dark:text-neutral-200">
                  {block.cons.map((c, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="font-bold text-rose-500">−</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {block.type === "challenge" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4">
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
              Problème rencontré
            </p>
            <p className="mt-1.5 text-xs leading-relaxed whitespace-pre-wrap text-neutral-700 dark:text-neutral-200">
              {block.problem || "—"}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Solution apportée
            </p>
            <p className="mt-1.5 text-xs leading-relaxed whitespace-pre-wrap text-neutral-700 dark:text-neutral-200">
              {block.solution || "—"}
            </p>
          </div>
        </div>
      )}

      {block.type === "implementation" && block.steps.length > 0 && (
        <ol className="space-y-2 text-sm text-neutral-700 dark:text-neutral-200">
          {block.steps.map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-xs font-semibold text-sky-700 dark:text-sky-300">
                {i + 1}
              </span>
              <span className="pt-0.5 leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
      )}

      {block.type === "architecture" && block.components.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {block.components.map((comp) => (
            <div
              key={comp.id}
              className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-3.5"
            >
              <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                {comp.name}
              </p>
              <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                {comp.role}
              </p>
            </div>
          ))}
        </div>
      )}

      {block.type === "code" && (
        <div className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 text-neutral-100">
          <div className="flex items-center justify-between border-b border-neutral-800 bg-neutral-900 px-3.5 py-2 text-[11px] text-neutral-400">
            <span className="font-mono">{block.filename || "snippet"}</span>
            <span className="uppercase">{block.language}</span>
          </div>
          <pre className="overflow-x-auto p-4 text-xs leading-relaxed">
            <code>{block.code}</code>
          </pre>
        </div>
      )}

      {block.type === "checklist" && block.items.length > 0 && (
        <ul className="space-y-2 text-sm text-neutral-700 dark:text-neutral-200">
          {block.items.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="text-teal-500">✓</span>
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      )}

      {block.type === "comparison" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-neutral-200 bg-neutral-100/70 p-4 dark:border-neutral-800 dark:bg-neutral-900/50">
            <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              {block.leftLabel || "Avant"}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed whitespace-pre-wrap text-neutral-600 dark:text-neutral-400">
              {block.leftContent || "—"}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {block.rightLabel || "Après"}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed whitespace-pre-wrap text-neutral-700 dark:text-neutral-200">
              {block.rightContent || "—"}
            </p>
          </div>
        </div>
      )}

      {block.type === "image" && block.imageUrl && (
        <figure className="space-y-2">
          <img
            src={block.imageUrl}
            alt={block.alt || block.title}
            loading="lazy"
            decoding="async"
            className="max-h-[28rem] w-full rounded-xl border border-neutral-200 object-contain dark:border-neutral-800"
          />
          {block.caption && (
            <figcaption className="text-center text-xs italic text-neutral-500">
              {block.caption}
            </figcaption>
          )}
        </figure>
      )}

      {block.type === "retrospective" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {block.workedWell.length > 0 && (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
              <p className="mb-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                Ce qui a bien fonctionné
              </p>
              <ul className="space-y-1.5 text-xs text-neutral-700 dark:text-neutral-200">
                {block.workedWell.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-emerald-500">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {block.improvements.length > 0 && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
              <p className="mb-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
                Ce que je ferais différemment
              </p>
              <ul className="space-y-1.5 text-xs text-neutral-700 dark:text-neutral-200">
                {block.improvements.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-amber-500">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {block.content && (
        <p className="text-sm leading-relaxed whitespace-pre-wrap text-neutral-700 dark:text-neutral-300">
          {block.content}
        </p>
      )}
    </section>
  );
}

export default function PublicProjectDetail({
  project,
  relatedProjects,
  theme,
}: {
  project: ProjectItem;
  relatedProjects: HomeProjectSummary[];
  theme: HomeThemeConfig;
}) {
  const [openFaqIds, setOpenFaqIds] = useState<string[]>(() => {
    const firstFaq = project.blocks.find((b) => b.type === "faq");
    return firstFaq ? [firstFaq.id] : [];
  });
  const [copied, setCopied] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

  // Barre de progression de lecture en haut de l'écran
  useEffect(() => {
    function onScroll() {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setReadProgress(0);
        return;
      }
      const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));
      setReadProgress(Math.round(ratio * 100));
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  const readingMinutes = estimateReadingMinutes(project);
  const hasEndCtaBlock =
    project.blocks.length > 0 &&
    project.blocks[project.blocks.length - 1].type === "cta";

  const accent = getHomeAccent(theme.accentColor);
  const cardRadius =
    theme.radius === "sharp"
      ? "rounded-lg"
      : theme.radius === "pill"
        ? "rounded-3xl"
        : "rounded-2xl";
  const btnRadius =
    theme.radius === "sharp"
      ? "rounded-md"
      : theme.radius === "pill"
        ? "rounded-full"
        : "rounded-xl";
  const cardCls =
    theme.cardStyle === "solid"
      ? "border border-neutral-300 bg-white shadow-sm dark:border-neutral-700 dark:bg-neutral-900"
      : theme.cardStyle === "minimal"
        ? "border border-transparent bg-neutral-100/70 dark:bg-neutral-900/40"
        : "border border-neutral-300/90 bg-white/80 backdrop-blur-md shadow-sm dark:border-neutral-800/80 dark:bg-neutral-900/55 dark:shadow-none";

  const hasContext =
    project.context.role ||
    project.context.organization ||
    project.context.teamSize ||
    project.context.duration;

  const allLinks = [
    project.repoUrl
      ? { id: "repo", label: "Dépôt source", url: project.repoUrl }
      : null,
    project.liveUrl
      ? { id: "live", label: "Voir en ligne", url: project.liveUrl }
      : null,
    project.docsUrl
      ? { id: "docs", label: "Documentation", url: project.docsUrl }
      : null,
    project.videoUrl
      ? { id: "video", label: "Vidéo / Démo", url: project.videoUrl }
      : null,
    ...project.extraLinks.filter((l) => l.label && l.url),
  ].filter((l): l is ProjectLink => l !== null);

  return (
    <PublicSiteChrome theme={theme}>
      {/* Barre de progression de lecture */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-1 bg-transparent"
      >
        <div
          className={`h-full transition-[width] duration-150 ${accent.swatch}`}
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <article className="space-y-8">
        {/* Fil d'Ariane + temps de lecture + partage */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-500 dark:text-neutral-400">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Link
              href="/"
              className="hover:text-neutral-900 dark:hover:text-white"
            >
              Accueil
            </Link>
            <span>/</span>
            <Link
              href="/projets"
              className="hover:text-neutral-900 dark:hover:text-white"
            >
              Projets
            </Link>
            <span>/</span>
            <span className="truncate font-medium text-neutral-800 dark:text-neutral-200">
              {project.title}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <span>⏱ ~{readingMinutes} min de lecture</span>
            <button
              type="button"
              onClick={handleShare}
              className={`inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-700 transition hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 ${btnRadius}`}
            >
              <span>{copied ? "✓ Lien copié" : "🔗 Partager"}</span>
            </button>
          </div>
        </div>

        {/* En-tête du projet */}
        <header className={`overflow-hidden ${cardRadius} ${cardCls}`}>
          {project.imageUrl && (
            <img
              src={project.imageUrl}
              alt={project.title}
              decoding="async"
              fetchPriority="high"
              className="max-h-[26rem] w-full border-b border-neutral-200 object-cover dark:border-neutral-800"
            />
          )}

          <div className="space-y-4 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md border px-2.5 py-0.5 text-xs font-medium ${accent.badge}`}
              >
                {project.state}
              </span>
              {!project.published && (
                <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                  Brouillon (aperçu admin)
                </span>
              )}
              {project.period && (
                <span className="text-xs text-neutral-500">{project.period}</span>
              )}
              {project.categories.map((cat) => (
                <Link
                  key={cat}
                  href={`/projets?category=${encodeURIComponent(cat)}`}
                  className="rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 text-xs text-neutral-700 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
                >
                  {cat}
                </Link>
              ))}
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl dark:text-neutral-50">
              {project.title}
            </h1>

            {project.summary && (
              <p className="text-base font-medium text-neutral-700 dark:text-neutral-200">
                {project.summary}
              </p>
            )}

            {project.description && (
              <p className="text-sm leading-relaxed whitespace-pre-wrap text-neutral-600 dark:text-neutral-400">
                {project.description}
              </p>
            )}

            {project.technologies.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {project.technologies.map((tech) => (
                  <Link
                    key={tech}
                    href={`/projets?tech=${encodeURIComponent(tech)}`}
                    className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300"
                  >
                    {tech}
                  </Link>
                ))}
              </div>
            )}

            {allLinks.length > 0 && (
              <div className="flex flex-wrap gap-2.5 pt-2">
                {allLinks.map((lnk, idx) => (
                  <a
                    key={lnk.id}
                    href={lnk.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium transition ${btnRadius} ${
                      idx === 0
                        ? accent.button
                        : `border ${accent.outlineButton}`
                    }`}
                  >
                    <span>{lnk.label}</span>
                    <span>↗</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* Fiche de contexte */}
        {hasContext && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Rôle", value: project.context.role },
              { label: "Cadre", value: project.context.organization },
              { label: "Équipe", value: project.context.teamSize },
              { label: "Durée", value: project.context.duration },
            ]
              .filter((item) => item.value)
              .map((item) => (
                <div
                  key={item.label}
                  className={`p-4 ${cardRadius} ${cardCls}`}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                    {item.label}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-neutral-900 dark:text-neutral-50">
                    {item.value}
                  </p>
                </div>
              ))}
          </div>
        )}

        {/* Chiffres clés */}
        {project.highlights.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {project.highlights.map((kpi) => (
              <div
                key={kpi.id}
                className={`border p-4 text-center ${cardRadius} ${accent.tint} ${accent.ring}`}
              >
                <p className={`text-2xl font-bold ${accent.text}`}>
                  {kpi.value}
                </p>
                <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                  {kpi.label}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Objectifs */}
        {project.objectives.length > 0 && (
          <section className={`p-5 sm:p-6 ${cardRadius} ${cardCls}`}>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-neutral-500">
              Objectifs du projet
            </h2>
            <ul className="space-y-2 text-sm text-neutral-700 dark:text-neutral-200">
              {project.objectives.map((obj, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className={accent.text}>▸</span>
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Sommaire auto-généré pour les études de cas détaillées */}
        {project.blocks.length >= 2 && (
          <nav
            aria-label="Sommaire du projet"
            className={`p-4 sm:p-5 ${cardRadius} ${cardCls}`}
          >
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Sommaire
            </p>
            <div className="flex flex-wrap gap-1.5">
              {project.blocks.map((block, idx) => {
                const meta = PROJECT_BLOCK_REGISTRY[block.type];
                return (
                  <a
                    key={block.id}
                    href={`#bloc-${block.id}`}
                    className={`inline-flex items-center gap-1.5 border border-neutral-200 bg-white px-2.5 py-1 text-xs text-neutral-700 transition hover:border-neutral-400 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:border-neutral-600 dark:hover:text-white ${btnRadius}`}
                  >
                    <span className="text-[10px] text-neutral-400">
                      {idx + 1}.
                    </span>
                    <span>{meta.icon}</span>
                    <span className="max-w-[14rem] truncate">
                      {block.title}
                    </span>
                  </a>
                );
              })}
            </div>
          </nav>
        )}

        {/* Blocs détaillés */}
        {project.blocks.length > 0 && (
          <div className="space-y-4">
            {project.blocks.map((block) => (
              <BlockView
                key={block.id}
                block={block}
                cardCls={cardCls}
                cardRadius={cardRadius}
                btnRadius={btnRadius}
                accentButton={accent.button}
                accentOutline={accent.outlineButton}
                accentBadge={accent.badge}
                isOpen={openFaqIds.includes(block.id)}
                onToggle={() =>
                  setOpenFaqIds((prev) =>
                    prev.includes(block.id)
                      ? prev.filter((id) => id !== block.id)
                      : [...prev, block.id]
                  )
                }
              />
            ))}
          </div>
        )}

        {/* Roadmap */}
        {project.roadmap.length > 0 && (
          <section className={`p-5 sm:p-6 ${cardRadius} ${cardCls}`}>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-neutral-500">
              Prochaines évolutions (Roadmap)
            </h2>
            <ul className="space-y-2 text-sm text-neutral-700 dark:text-neutral-200">
              {project.roadmap.map((item, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="text-amber-500">○</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Appel à l'action automatique de fin de projet */}
        {!hasEndCtaBlock && (
          <section
            className={`relative overflow-hidden border p-6 text-center sm:p-10 ${cardRadius} ${accent.tint} ${accent.ring}`}
          >
            <div className="mx-auto max-w-2xl space-y-3">
              <span
                className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${accent.badge}`}
              >
                Envie d&apos;échanger ?
              </span>
              <h2 className="text-xl font-bold text-neutral-900 sm:text-2xl dark:text-neutral-50">
                Ce projet t&apos;intéresse ou tu as une question technique ?
              </h2>
              <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                N&apos;hésite pas à me contacter pour discuter de
                l&apos;architecture, de mes choix ou d&apos;une opportunité.
              </p>
              <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                <Link
                  href="/#contact"
                  className={`inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold transition active:scale-[0.98] ${btnRadius} ${accent.button}`}
                >
                  <span>Me contacter</span>
                  <span>→</span>
                </Link>
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 border px-5 py-2.5 text-xs font-semibold transition active:scale-[0.98] ${btnRadius} ${accent.outlineButton}`}
                  >
                    <span>Voir le code</span>
                    <span>↗</span>
                  </a>
                )}
                <Link
                  href="/projets"
                  className={`inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-800 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 ${btnRadius}`}
                >
                  <span>Tous les projets</span>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Projets liés */}
        {relatedProjects.length > 0 && (
          <section className="space-y-4 border-t border-neutral-200 pt-8 dark:border-neutral-800">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-50">
                Autres projets
              </h2>
              <Link
                href="/projets"
                className={`text-xs font-medium ${accent.text}`}
              >
                Voir tout →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProjects.map((rel) => (
                <Link
                  key={rel.publicId}
                  href={`/projets?id=${encodeURIComponent(rel.publicId)}`}
                  className={`flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md ${cardRadius} ${cardCls}`}
                >
                  <div className="p-4">
                    <h3 className="truncate text-sm font-semibold text-neutral-900 dark:text-neutral-50">
                      {rel.title}
                    </h3>
                    {rel.summary && (
                      <p className="mt-1 line-clamp-2 text-xs text-neutral-600 dark:text-neutral-400">
                        {rel.summary}
                      </p>
                    )}
                    <p className={`mt-3 text-[11px] font-medium ${accent.text}`}>
                      Découvrir →
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </PublicSiteChrome>
  );
}
