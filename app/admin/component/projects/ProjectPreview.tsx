"use client";

import { useState } from "react";
import {
  CalloutVariant,
  PROJECT_BLOCK_REGISTRY,
  ProjectBlock,
} from "@/lib/project-blocks";
import {
  ProjectContext,
  ProjectLink,
  ProjectMetric,
  ProjectState,
} from "@/lib/projects";

const CALLOUT_STYLES: Record<CalloutVariant, string> = {
  info: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-200",
  tip: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200",
  warning: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-200",
  security: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-200",
};

function PreviewBlock({
  block,
  imageOverride,
  isOpen,
  onToggle,
}: {
  block: ProjectBlock;
  imageOverride?: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const meta = PROJECT_BLOCK_REGISTRY[block.type];

  if (block.type === "faq") {
    return (
      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/70">
        <button
          type="button"
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-zinc-900/70"
        >
          <span className="text-sm font-medium text-white">
            {block.title || "Question sans titre"}
          </span>
          <span
            className={`shrink-0 text-xs text-zinc-400 transition-transform ${
              isOpen ? "rotate-180 text-indigo-400" : ""
            }`}
          >
            ▾
          </span>
        </button>
        {isOpen && (
          <div className="border-t border-zinc-800/70 px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap text-zinc-300">
            {block.content || "Aucune réponse renseignée."}
          </div>
        )}
      </div>
    );
  }

  if (block.type === "callout") {
    return (
      <div
        className={`rounded-xl border p-4 ${CALLOUT_STYLES[block.variant]}`}
      >
        <p className="text-xs font-semibold">
          {meta.icon} {block.title || meta.label}
        </p>
        {block.content && (
          <p className="mt-1.5 text-xs leading-relaxed whitespace-pre-wrap opacity-90">
            {block.content}
          </p>
        )}
      </div>
    );
  }

  if (block.type === "cta") {
    return (
      <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-5 text-center">
        {block.badge && (
          <span className="inline-flex rounded-full border border-indigo-500/30 bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:text-indigo-300">
            {block.badge}
          </span>
        )}
        <h4 className="mt-2 text-sm font-semibold text-white">
          {block.title || "Appel à l'action"}
        </h4>
        {block.content && (
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
            {block.content}
          </p>
        )}
        {(block.primaryLabel || block.secondaryLabel) && (
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {block.primaryLabel && (
              <span className="rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-semibold text-white">
                {block.primaryLabel}
              </span>
            )}
            {block.secondaryLabel && (
              <span className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-[11px] font-medium text-zinc-200">
                {block.secondaryLabel}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <section className="space-y-3 rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium ${meta.badgeClass}`}
        >
          <span>{meta.icon}</span>
          <span>{meta.label}</span>
        </span>
        <h4 className="text-sm font-semibold text-white">
          {block.title || "Section sans titre"}
        </h4>
      </div>

      {block.type === "decision" && (
        <div className="space-y-3">
          {block.chosen && (
            <p className="text-xs text-zinc-300">
              <span className="font-semibold text-violet-700 dark:text-violet-300">
                Choix retenu :
              </span>{" "}
              {block.chosen}
            </p>
          )}
          {block.alternatives.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-zinc-500">
                Alternatives écartées :
              </span>
              {block.alternatives.map((alt, i) => (
                <span
                  key={i}
                  className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[10px] text-zinc-400 line-through"
                >
                  {alt}
                </span>
              ))}
            </div>
          )}
          {(block.pros.length > 0 || block.cons.length > 0) && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {block.pros.length > 0 && (
                <ul className="space-y-1 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-zinc-300">
                  {block.pros.map((p, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="font-bold text-emerald-400">+</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              )}
              {block.cons.length > 0 && (
                <ul className="space-y-1 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-xs text-zinc-300">
                  {block.cons.map((c, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="font-bold text-rose-400">−</span>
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
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
            <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
              Problème
            </p>
            <p className="mt-1 text-xs leading-relaxed whitespace-pre-wrap text-zinc-300">
              {block.problem || "—"}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
            <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              Solution
            </p>
            <p className="mt-1 text-xs leading-relaxed whitespace-pre-wrap text-zinc-300">
              {block.solution || "—"}
            </p>
          </div>
        </div>
      )}

      {block.type === "implementation" && block.steps.length > 0 && (
        <ol className="space-y-1.5 text-xs text-zinc-300">
          {block.steps.map((step, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-sky-500/30 bg-sky-500/10 text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                {i + 1}
              </span>
              <span className="pt-0.5 leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
      )}

      {block.type === "architecture" && block.components.length > 0 && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {block.components.map((comp) => (
            <div
              key={comp.id}
              className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-3"
            >
              <p className="text-xs font-semibold text-white">
                {comp.name || "Brique"}
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-400">{comp.role}</p>
            </div>
          ))}
        </div>
      )}

      {block.type === "code" && (
        <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
          <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/70 px-3 py-1.5 text-[10px] text-zinc-400">
            <span className="font-mono">{block.filename || "snippet"}</span>
            <span className="uppercase">{block.language}</span>
          </div>
          <pre className="overflow-x-auto p-3.5 text-[11px] leading-relaxed text-zinc-200">
            <code>{block.code || "// Aucun code saisi"}</code>
          </pre>
        </div>
      )}

      {block.type === "checklist" && block.items.length > 0 && (
        <ul className="space-y-1.5 text-xs text-zinc-300">
          {block.items.map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-teal-400">✓</span>
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      )}

      {block.type === "comparison" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3">
            <p className="text-[11px] font-semibold text-zinc-300">
              {block.leftLabel || "Avant"}
            </p>
            <p className="mt-1 text-xs leading-relaxed whitespace-pre-wrap text-zinc-400">
              {block.leftContent || "—"}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3">
            <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              {block.rightLabel || "Après"}
            </p>
            <p className="mt-1 text-xs leading-relaxed whitespace-pre-wrap text-zinc-300">
              {block.rightContent || "—"}
            </p>
          </div>
        </div>
      )}

      {block.type === "image" && (imageOverride || block.imageUrl) && (
        <figure className="space-y-1.5">
          <img
            src={imageOverride || block.imageUrl}
            alt={block.alt || block.title}
            loading="lazy"
            decoding="async"
            className="max-h-80 w-full rounded-xl border border-zinc-800 object-contain"
          />
          {block.caption && (
            <figcaption className="text-center text-[11px] italic text-zinc-500">
              {block.caption}
            </figcaption>
          )}
        </figure>
      )}

      {block.type === "retrospective" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {block.workedWell.length > 0 && (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
              <p className="mb-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                Ce qui a bien fonctionné
              </p>
              <ul className="space-y-1 text-xs text-zinc-300">
                {block.workedWell.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-emerald-400">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {block.improvements.length > 0 && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
              <p className="mb-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                Ce que je ferais différemment
              </p>
              <ul className="space-y-1 text-xs text-zinc-300">
                {block.improvements.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-amber-400">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {block.content && (
        <p className="text-xs leading-relaxed whitespace-pre-wrap text-zinc-300">
          {block.content}
        </p>
      )}
    </section>
  );
}

export default function ProjectPreview({
  title,
  summary,
  description,
  categories,
  technologies,
  state,
  period,
  coverPreviewUrl,
  context,
  objectives,
  highlights,
  roadmap,
  repoUrl,
  liveUrl,
  docsUrl,
  videoUrl,
  extraLinks,
  blocks,
  blockPreviewUrls,
}: {
  title: string;
  summary: string;
  description: string;
  categories: string[];
  technologies: string[];
  state: ProjectState;
  period: string;
  coverPreviewUrl: string | null;
  context: ProjectContext;
  objectives: string[];
  highlights: ProjectMetric[];
  roadmap: string[];
  repoUrl: string;
  liveUrl: string;
  docsUrl: string;
  videoUrl: string;
  extraLinks: ProjectLink[];
  blocks: ProjectBlock[];
  blockPreviewUrls: Record<string, string>;
}) {
  const [openFaqIds, setOpenFaqIds] = useState<string[]>(() => {
    const firstFaq = blocks.find((b) => b.type === "faq");
    return firstFaq ? [firstFaq.id] : [];
  });

  function toggleFaq(id: string) {
    setOpenFaqIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const hasContext =
    context.role || context.organization || context.teamSize || context.duration;
  const allLinks = [
    repoUrl ? { id: "repo", label: "Dépôt source", url: repoUrl } : null,
    liveUrl ? { id: "live", label: "Voir en ligne", url: liveUrl } : null,
    docsUrl ? { id: "docs", label: "Documentation", url: docsUrl } : null,
    videoUrl ? { id: "video", label: "Vidéo / Démo", url: videoUrl } : null,
    ...extraLinks.filter((l) => l.label && l.url),
  ].filter((l): l is ProjectLink => l !== null);

  return (
    <div className="space-y-6">
      {/* En-tête du projet */}
      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/70">
        {coverPreviewUrl && (
          <img
            src={coverPreviewUrl}
            alt={title || "Couverture"}
            loading="lazy"
            decoding="async"
            className="max-h-64 w-full border-b border-zinc-800 object-cover"
          />
        )}
        <div className="space-y-3 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-indigo-500/30 bg-indigo-500/15 px-2 py-0.5 text-[10px] font-medium text-indigo-700 dark:text-indigo-300">
              {state}
            </span>
            {period && (
              <span className="text-[11px] text-zinc-500">{period}</span>
            )}
            {categories.map((cat) => (
              <span
                key={cat}
                className="rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-0.5 text-[10px] text-zinc-300"
              >
                {cat}
              </span>
            ))}
          </div>

          <h3 className="text-xl font-semibold text-white">
            {title || "Titre du projet"}
          </h3>

          {summary && <p className="text-sm text-zinc-300">{summary}</p>}
          {description && (
            <p className="text-xs leading-relaxed whitespace-pre-wrap text-zinc-400">
              {description}
            </p>
          )}

          {technologies.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[10px] font-medium text-zinc-300"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}

          {allLinks.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {allLinks.map((lnk) => (
                <a
                  key={lnk.id}
                  href={lnk.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-[11px] font-medium text-indigo-700 transition hover:bg-indigo-500/20 dark:text-indigo-300"
                >
                  {lnk.label} ↗
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Fiche de contexte */}
      {hasContext && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Rôle", value: context.role },
            { label: "Contexte", value: context.organization },
            { label: "Équipe", value: context.teamSize },
            { label: "Durée", value: context.duration },
          ]
            .filter((item) => item.value)
            .map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3"
              >
                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  {item.label}
                </p>
                <p className="mt-1 text-xs font-medium text-white">
                  {item.value}
                </p>
              </div>
            ))}
        </div>
      )}

      {/* Chiffres clés */}
      {highlights.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {highlights.map((kpi) => (
            <div
              key={kpi.id}
              className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-3.5 text-center"
            >
              <p className="text-lg font-bold text-indigo-700 dark:text-indigo-300">
                {kpi.value}
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-400">{kpi.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Objectifs */}
      {objectives.length > 0 && (
        <section className="rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-4">
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Objectifs du projet
          </h4>
          <ul className="space-y-1.5 text-xs text-zinc-300">
            {objectives.map((obj, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-indigo-400">▸</span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Blocs de l'étude de cas */}
      {blocks.length > 0 && (
        <div className="space-y-3">
          {blocks.map((block) => (
            <PreviewBlock
              key={block.id}
              block={block}
              imageOverride={blockPreviewUrls[block.id]}
              isOpen={openFaqIds.includes(block.id)}
              onToggle={() => toggleFaq(block.id)}
            />
          ))}
        </div>
      )}

      {/* Roadmap */}
      {roadmap.length > 0 && (
        <section className="rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-4">
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Prochaines évolutions (Roadmap)
          </h4>
          <ul className="space-y-1.5 text-xs text-zinc-300">
            {roadmap.map((item, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-amber-400">○</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
