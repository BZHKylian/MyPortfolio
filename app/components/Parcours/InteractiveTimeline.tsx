"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { getHomeAccent, type HomeAccentId } from "@/lib/home-config";
import {
  formatDurationLabel,
  type ParcoursEntry,
  type ParcoursKind,
} from "@/lib/timeline-parser";
import Reveal from "@/app/components/Motion/Reveal";

const KIND_META: Record<
  ParcoursKind,
  {
    label: string;
    shortLabel: string;
    barClass: string;
    dotClass: string;
    pillClass: string;
  }
> = {
  formation: {
    label: "Formations",
    shortLabel: "Formation",
    barClass:
      "from-indigo-500 to-sky-500 border-indigo-400/50 text-white shadow-indigo-500/20",
    dotClass: "bg-indigo-500 ring-indigo-500/25",
    pillClass:
      "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  },
  experience: {
    label: "Stages & Expériences",
    shortLabel: "Stage / Exp.",
    barClass:
      "from-emerald-500 to-teal-400 border-emerald-400/50 text-white shadow-emerald-500/20",
    dotClass: "bg-emerald-500 ring-emerald-500/25",
    pillClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  other: {
    label: "Autres expériences",
    shortLabel: "Autre",
    barClass:
      "from-amber-500 to-orange-500 border-amber-400/50 text-white shadow-amber-500/20",
    dotClass: "bg-amber-500 ring-amber-500/25",
    pillClass:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
};

function overlaps(a: ParcoursEntry, b: ParcoursEntry): boolean {
  if (a.id === b.id) return false;
  return a.start < b.end && b.start < a.end;
}

export default function InteractiveTimeline({
  entries,
  accentColor,
}: {
  entries: ParcoursEntry[];
  accentColor: HomeAccentId;
}) {
  const accent = getHomeAccent(accentColor);
  const [view, setView] = useState<"gantt" | "vertical">("gantt");
  const [filter, setFilter] = useState<"all" | ParcoursKind>("all");
  const [selectedId, setSelectedId] = useState<string | null>(
    entries[0]?.id ?? null
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const filteredEntries = useMemo(() => {
    if (filter === "all") return entries;
    return entries.filter((e) => e.kind === filter);
  }, [entries, filter]);

  const { minYear, maxYear, years } = useMemo(() => {
    if (entries.length === 0) {
      return { minYear: 2023, maxYear: 2027, years: [2023, 2024, 2025, 2026] };
    }
    const min = Math.floor(Math.min(...entries.map((e) => e.start)));
    const max = Math.ceil(Math.max(...entries.map((e) => e.end)));
    const safeMax = Math.max(min + 1, max);
    const list: number[] = [];
    for (let y = min; y <= safeMax; y++) {
      list.push(y);
    }
    return { minYear: min, maxYear: safeMax, years: list };
  }, [entries]);

  const totalSpan = Math.max(1, maxYear - minYear);

  const selectedEntry = useMemo(
    () =>
      filteredEntries.find((e) => e.id === selectedId) ??
      filteredEntries[0] ??
      null,
    [filteredEntries, selectedId]
  );

  const activeFocusId = hoveredId ?? selectedEntry?.id ?? null;
  const activeFocusEntry = useMemo(
    () => entries.find((e) => e.id === activeFocusId) ?? null,
    [entries, activeFocusId]
  );

  const overlappingEntries = useMemo(() => {
    if (!selectedEntry) return [];
    return entries.filter((e) => overlaps(selectedEntry, e));
  }, [entries, selectedEntry]);

  const formationCount = entries.filter((e) => e.kind === "formation").length;
  const expCount = entries.filter((e) => e.kind === "experience").length;
  const otherCount = entries.filter((e) => e.kind === "other").length;

  function toPercent(value: number): number {
    const clamped = Math.min(maxYear, Math.max(minYear, value));
    return ((clamped - minYear) / totalSpan) * 100;
  }

  return (
    <div className="space-y-8 animate-page-in">
      {/* En-tête */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <span
              className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-semibold ${accent.badge}`}
            >
              Frise chronologique interactive
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl dark:text-white">
              Mon{" "}
              <span className={accent.gradientText}>parcours</span>
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              Visualise mes formations, stages et expériences sur une échelle
              commune — les périodes qui se chevauchent (stages pendant le
              cursus) apparaissent directement en parallèle.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/cv"
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${accent.button}`}
            >
              Voir le CV complet
            </Link>
            <Link
              href="/projets"
              className="rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              Explorer les projets
            </Link>
          </div>
        </div>

        {/* Chiffres clés */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Période couverte", value: `${minYear} – ${maxYear}` },
            { label: "Formations", value: String(formationCount) },
            { label: "Stages & Expériences", value: String(expCount) },
            { label: "Autres expériences", value: String(otherCount) },
          ].map((stat, idx) => (
            <Reveal key={stat.label} delayMs={idx * 60}>
              <div className="rounded-2xl border border-neutral-200 bg-white/80 p-4 backdrop-blur-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900/60">
                <p className="text-xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
                  {stat.value}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                  {stat.label}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </header>

      {/* Barre de filtres et changement de vue */}
      <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white/80 p-3 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800 dark:bg-neutral-900/60">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: `Tout (${entries.length})` },
              { id: "formation", label: `Formations (${formationCount})` },
              { id: "experience", label: `Stages & Exp. (${expCount})` },
              ...(otherCount > 0
                ? [{ id: "other" as const, label: `Autres (${otherCount})` }]
                : []),
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                filter === item.id
                  ? `${accent.button} scale-[1.02]`
                  : "border border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-300 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="inline-flex shrink-0 rounded-xl border border-neutral-200 bg-neutral-100 p-1 dark:border-neutral-800 dark:bg-neutral-950">
          {(
            [
              { id: "gantt", label: "Frise parallèle" },
              { id: "vertical", label: "Chronologie" },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setView(mode.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                view === mode.id
                  ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-white"
                  : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-white"
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {filteredEntries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 p-10 text-center text-sm text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
          Aucun élément à afficher pour ce filtre.
        </div>
      ) : view === "gantt" ? (
        <section className="space-y-4">
          {/* Frise Gantt responsive avec chevauchements */}
          <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white/90 p-5 shadow-sm backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-900/60">
            <div className="min-w-[680px]">
              {/* Axe des années */}
              <div className="relative mb-5 h-7 border-b border-neutral-200 dark:border-neutral-800">
                {years.map((year) => {
                  const left = toPercent(year);
                  return (
                    <div
                      key={year}
                      style={{ left: `${left}%` }}
                      className="absolute top-0 -translate-x-1/2 text-[11px] font-bold text-neutral-500 dark:text-neutral-400"
                    >
                      {year}
                    </div>
                  );
                })}
              </div>

              {/* Lignes du parcours */}
              <div className="relative space-y-3 pb-2">
                {/* Lignes verticales de repère */}
                <div className="pointer-events-none absolute inset-0">
                  {years.map((year) => (
                    <div
                      key={year}
                      style={{ left: `${toPercent(year)}%` }}
                      className="absolute bottom-0 top-0 w-px bg-neutral-200/80 dark:bg-neutral-800/80"
                    />
                  ))}
                </div>

                {filteredEntries.map((entry, idx) => {
                  const meta = KIND_META[entry.kind];
                  const leftPct = toPercent(entry.start);
                  const rightPct = toPercent(entry.end);
                  const widthPct = Math.max(8, rightPct - leftPct);
                  const isSelected = selectedEntry?.id === entry.id;
                  const isOverlappingFocus =
                    activeFocusEntry !== null &&
                    overlaps(activeFocusEntry, entry);
                  const isDimmed =
                    hoveredId !== null &&
                    hoveredId !== entry.id &&
                    !isOverlappingFocus;

                  return (
                    <div key={entry.id} className="relative">
                      <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className={`inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${meta.pillClass}`}
                          >
                            {meta.shortLabel}
                          </span>
                          <span className="truncate font-semibold text-neutral-900 dark:text-neutral-100">
                            {entry.title}
                          </span>
                          {entry.organization && (
                            <span className="hidden truncate text-neutral-500 sm:inline dark:text-neutral-400">
                              · {entry.organization}
                            </span>
                          )}
                        </div>
                        <span className="shrink-0 font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
                          {entry.period || formatDurationLabel(entry.start, entry.end)}
                        </span>
                      </div>

                      <div className="relative h-9 rounded-xl bg-neutral-100/80 dark:bg-neutral-950/70">
                        <button
                          type="button"
                          onClick={() => setSelectedId(entry.id)}
                          onMouseEnter={() => setHoveredId(entry.id)}
                          onMouseLeave={() => setHoveredId(null)}
                          style={{
                            left: `${leftPct}%`,
                            width: `${widthPct}%`,
                            animationDelay: `${idx * 70}ms`,
                          }}
                          className={`animate-bar-grow absolute top-1 bottom-1 flex items-center overflow-hidden rounded-lg border bg-gradient-to-r px-3 text-left text-[11px] font-semibold shadow-md transition-all duration-200 ${meta.barClass} ${
                            isSelected
                              ? "ring-2 ring-offset-2 ring-offset-white dark:ring-offset-neutral-900 ring-indigo-500/60 scale-[1.01]"
                              : "hover:brightness-110"
                          } ${isOverlappingFocus ? "ring-2 ring-white/80" : ""} ${
                            isDimmed ? "opacity-40" : "opacity-100"
                          }`}
                        >
                          <span className="truncate">
                            {formatDurationLabel(entry.start, entry.end)}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Panneau de détail animé de l'élément sélectionné */}
          {selectedEntry && (
            <div
              key={selectedEntry.id}
              className="animate-panel-in rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/70"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${KIND_META[selectedEntry.kind].pillClass}`}
                    >
                      {KIND_META[selectedEntry.kind].shortLabel}
                    </span>
                    <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11px] font-medium text-neutral-600 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300">
                      {formatDurationLabel(
                        selectedEntry.start,
                        selectedEntry.end
                      )}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
                    {selectedEntry.title}
                  </h2>
                  {selectedEntry.organization && (
                    <p className={`text-sm font-semibold ${accent.text}`}>
                      {selectedEntry.organization}
                    </p>
                  )}
                </div>
                {selectedEntry.period && (
                  <span className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-1.5 font-mono text-xs font-medium text-neutral-700 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300">
                    {selectedEntry.period}
                  </span>
                )}
              </div>

              {selectedEntry.description && (
                <p className="mt-4 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                  {selectedEntry.description}
                </p>
              )}

              {selectedEntry.skills && (
                <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
                  <strong className="text-neutral-800 dark:text-neutral-200">
                    Acquis :
                  </strong>{" "}
                  {selectedEntry.skills}
                </p>
              )}

              {overlappingEntries.length > 0 && (
                <div className="mt-5 border-t border-neutral-200 pt-4 dark:border-neutral-800">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    En parallèle sur la même période ({overlappingEntries.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {overlappingEntries.map((ov) => (
                      <button
                        key={ov.id}
                        type="button"
                        onClick={() => {
                          setFilter("all");
                          setSelectedId(ov.id);
                        }}
                        className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-left text-xs font-medium text-neutral-800 transition hover:-translate-y-0.5 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-neutral-700"
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${KIND_META[ov.kind].dotClass}`}
                        />
                        <span>{ov.title}</span>
                        <span className="text-[10px] text-neutral-500">
                          {ov.period}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      ) : (
        /* Vue chronologique verticale animée */
        <section className="relative space-y-5 pl-7 before:absolute before:bottom-2 before:left-2.5 before:top-2 before:w-0.5 before:bg-gradient-to-b before:from-indigo-500 before:via-emerald-500 before:to-amber-500">
          {filteredEntries.map((entry, idx) => {
            const meta = KIND_META[entry.kind];
            const concurrent = entries.filter((e) => overlaps(entry, e));

            return (
              <Reveal key={entry.id} delayMs={Math.min(idx * 65, 350)}>
                <article className="group relative rounded-2xl border border-neutral-200 bg-white/90 p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-900/60">
                  <span
                    className={`absolute -left-[25px] top-6 h-3.5 w-3.5 rounded-full ring-4 transition-transform duration-300 group-hover:scale-125 ${meta.dotClass}`}
                  />
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.pillClass}`}
                      >
                        {meta.shortLabel}
                      </span>
                      <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                        {entry.title}
                      </h2>
                    </div>
                    <span className="font-mono text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                      {entry.period} ·{" "}
                      {formatDurationLabel(entry.start, entry.end)}
                    </span>
                  </div>
                  {entry.organization && (
                    <p className={`mt-1 text-xs font-semibold ${accent.text}`}>
                      {entry.organization}
                    </p>
                  )}
                  {entry.description && (
                    <p className="mt-2.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                      {entry.description}
                    </p>
                  )}
                  {entry.skills && (
                    <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
                      <strong className="text-neutral-800 dark:text-neutral-200">
                        Acquis :
                      </strong>{" "}
                      {entry.skills}
                    </p>
                  )}
                  {concurrent.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10px] text-neutral-500 dark:text-neutral-400">
                      <span>En parallèle :</span>
                      {concurrent.map((c) => (
                        <span
                          key={c.id}
                          className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-medium text-neutral-700 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300"
                        >
                          {c.title}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              </Reveal>
            );
          })}
        </section>
      )}
    </div>
  );
}
