"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  getHomeAccent,
  type HomeAccentId,
  type HomeFaqItem,
} from "@/lib/home-config";
import Reveal from "@/app/components/Motion/Reveal";
import MagneticButton from "@/app/components/Motion/MagneticButton";

export default function PublicFaqCatalog({
  items,
  accentColor,
}: {
  items: HomeFaqItem[];
  accentColor: HomeAccentId;
}) {
  const accent = getHomeAccent(accentColor);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [openIds, setOpenIds] = useState<string[]>(() =>
    items[0] ? [items[0].id] : []
  );

  const normalizedItems = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        resolvedCategory: item.category?.trim() || "Général",
      })),
    [items]
  );

  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of normalizedItems) {
      map.set(
        item.resolvedCategory,
        (map.get(item.resolvedCategory) ?? 0) + 1
      );
    }
    return [...map.entries()];
  }, [normalizedItems]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return normalizedItems.filter((item) => {
      const matchesCat =
        selectedCategory === "all" ||
        item.resolvedCategory === selectedCategory;
      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.resolvedCategory.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [normalizedItems, selectedCategory, search]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const item of filtered) {
      const list = map.get(item.resolvedCategory) ?? [];
      list.push(item);
      map.set(item.resolvedCategory, list);
    }
    return [...map.entries()];
  }, [filtered]);

  function toggleItem(id: string) {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-10 animate-page-in">
      {/* En-tête */}
      <header className="space-y-3 text-center">
        <span
          className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-semibold ${accent.badge}`}
        >
          Foire aux questions
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl dark:text-white">
          Questions{" "}
          <span className={`${accent.gradientText} animate-gradient-x`}>
            fréquentes
          </span>
        </h1>
        <p className="mx-auto max-w-2xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          Retrouve ici toutes les réponses sur mon parcours, mes projets, ma
          façon de travailler et ma disponibilité.
        </p>
      </header>

      {/* Recherche & filtres par catégorie */}
      {items.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white/85 p-3.5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800 dark:bg-neutral-900/60">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                selectedCategory === "all"
                  ? accent.button
                  : "border border-neutral-200 bg-neutral-50 text-neutral-600 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:text-white"
              }`}
            >
              Tout ({items.length})
            </button>
            {categories.map(([cat, count]) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  selectedCategory === cat
                    ? accent.button
                    : "border border-neutral-200 bg-neutral-50 text-neutral-600 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                }`}
              >
                {cat} ({count})
              </button>
            ))}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher une question..."
            aria-label="Rechercher dans la FAQ"
            className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-xs text-neutral-900 placeholder-neutral-400 transition focus:border-indigo-500 focus:outline-none sm:w-60 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder-neutral-500"
          />
        </div>
      )}

      {/* Liste groupée par catégorie */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/50 p-12 text-center text-sm text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/30 dark:text-neutral-400">
          {items.length === 0
            ? "Aucune question n'est encore publiée dans la FAQ."
            : "Aucune question ne correspond à ta recherche."}
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map(([category, list], groupIdx) => (
            <Reveal key={category} delayMs={groupIdx * 60}>
              <section className="space-y-3">
                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  <span
                    className={`h-2 w-2 rounded-full ${accent.swatch}`}
                  />
                  <span>{category}</span>
                </h2>

                <div className="space-y-2.5">
                  {list.map((item) => {
                    const isOpen = openIds.includes(item.id);
                    const external =
                      item.ctaUrl?.startsWith("http://") ||
                      item.ctaUrl?.startsWith("https://");

                    return (
                      <div
                        key={item.id}
                        className="overflow-hidden rounded-2xl border border-neutral-200 bg-white/90 shadow-sm transition dark:border-neutral-800 dark:bg-neutral-900/60"
                      >
                        <button
                          type="button"
                          onClick={() => toggleItem(item.id)}
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-neutral-50 dark:hover:bg-neutral-900"
                        >
                          <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                            {item.question || "Question"}
                          </span>
                          <span
                            className={`shrink-0 text-xs text-neutral-500 transition-transform duration-200 ${
                              isOpen ? `rotate-180 ${accent.text}` : ""
                            }`}
                          >
                            ▾
                          </span>
                        </button>

                        {isOpen && (
                          <div className="space-y-3.5 border-t border-neutral-200 px-5 py-4 text-sm leading-relaxed whitespace-pre-wrap text-neutral-600 dark:border-neutral-800 dark:text-neutral-300">
                            <p>{item.answer || "Réponse à rédiger."}</p>
                            {item.ctaLabel && item.ctaUrl && (
                              <div className="pt-1">
                                <a
                                  href={item.ctaUrl}
                                  target={external ? "_blank" : undefined}
                                  rel={
                                    external
                                      ? "noopener noreferrer"
                                      : undefined
                                  }
                                  className={`inline-flex w-fit items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${accent.button}`}
                                >
                                  <span>{item.ctaLabel}</span>
                                  <span aria-hidden="true">→</span>
                                </a>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </Reveal>
          ))}
        </div>
      )}

      {/* Encart final de redirection vers /contact */}
      <div className="rounded-2xl border border-neutral-200 bg-neutral-50/80 p-8 text-center dark:border-neutral-800 dark:bg-neutral-900/60">
        <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
          Tu n&apos;as pas trouvé ta réponse ?
        </h3>
        <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
          Écris-moi directement, je te répondrai avec plaisir.
        </p>
        <div className="mt-5">
          <MagneticButton>
            <Link
              href="/contact"
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold transition ${accent.button}`}
            >
              <span>Me contacter</span>
              <span aria-hidden="true">→</span>
            </Link>
          </MagneticButton>
        </div>
      </div>
    </div>
  );
}
