"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  getHomeAccent,
  type HomeAccentId,
  type HomeProjectSummary,
} from "@/lib/home-config";
import ThemeImage from "@/app/components/Theme/ThemeImage";
import Reveal from "@/app/components/Motion/Reveal";
import SpotlightCard from "@/app/components/Motion/SpotlightCard";
import MagneticButton from "@/app/components/Motion/MagneticButton";
import CountUp from "@/app/components/Motion/CountUp";

export interface PublicSkillItem {
  _id: string;
  name: string;
  categories: string[];
  level: string;
  description: string;
  imageUrl: string;
  imageUrlDark?: string;
}

export default function PublicSkillsCatalog({
  skills,
  projects,
  accentColor,
}: {
  skills: PublicSkillItem[];
  projects: HomeProjectSummary[];
  accentColor: HomeAccentId;
}) {
  const accent = getHomeAccent(accentColor);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [search, setSearch] = useState("");

  // Catégories extraites dynamiquement depuis la BDD
  const categoryStats = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of skills) {
      for (const cat of s.categories) {
        const clean = cat.trim();
        if (!clean) continue;
        map.set(clean, (map.get(clean) ?? 0) + 1);
      }
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [skills]);

  // Nombre de projets liés par compétence (correspondance insensible à la casse)
  const projectCountByTech = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of projects) {
      for (const tech of p.technologies) {
        const key = tech.trim().toLowerCase();
        if (!key) continue;
        map.set(key, (map.get(key) ?? 0) + 1);
      }
    }
    return map;
  }, [projects]);

  const filteredSkills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return skills.filter((skill) => {
      const matchesCat =
        selectedCategory === "all" ||
        skill.categories.some((c) => c === selectedCategory);
      const matchesSearch =
        !q ||
        skill.name.toLowerCase().includes(q) ||
        skill.categories.some((c) => c.toLowerCase().includes(q)) ||
        skill.level.toLowerCase().includes(q) ||
        skill.description.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [skills, selectedCategory, search]);

  // Sélection intelligente de 3 à 4 projets liés au filtre actif
  const suggestedProjects = useMemo(() => {
    if (projects.length === 0) return [];

    if (selectedCategory === "all" && !search.trim()) {
      return projects.slice(0, 4);
    }

    const activeTechNames = new Set(
      filteredSkills.map((s) => s.name.trim().toLowerCase())
    );
    const catLower = selectedCategory.toLowerCase();

    const scored = projects.map((project) => {
      let score = project.featured ? 1 : 0;
      if (
        selectedCategory !== "all" &&
        project.categories.some((c) => c.toLowerCase().includes(catLower))
      ) {
        score += 3;
      }
      for (const tech of project.technologies) {
        if (activeTechNames.has(tech.trim().toLowerCase())) {
          score += 2;
        }
      }
      return { project, score };
    });

    const matches = scored
      .filter((entry) => entry.score > 1)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.project);

    if (matches.length >= 3) {
      return matches.slice(0, 4);
    }

    // Complète avec les projets récents/vedettes si moins de 3 correspondances
    const seen = new Set(matches.map((p) => p.publicId));
    const extras = projects.filter((p) => !seen.has(p.publicId));
    return [...matches, ...extras].slice(0, 4);
  }, [projects, filteredSkills, selectedCategory, search]);

  return (
    <div className="space-y-14 animate-page-in">
      {/* En-tête moderne */}
      <header className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2.5">
            <span
              className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-semibold ${accent.badge}`}
            >
              Stack technique &amp; savoir-faire
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl lg:text-5xl dark:text-white">
              Mes{" "}
              <span className={`${accent.gradientText} animate-gradient-x`}>
                compétences
              </span>
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base dark:text-neutral-400">
              Technologies, outils et méthodologies que j&apos;utilise au
              quotidien dans mes projets web, backend, DevOps et système.
            </p>
          </div>

          <MagneticButton>
            <Link
              href="/projets"
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${accent.button}`}
            >
              <span>Voir les projets</span>
              <span aria-hidden="true">→</span>
            </Link>
          </MagneticButton>
        </div>

        {/* Résumé rapide animé */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { label: "Compétences répertoriées", value: String(skills.length) },
            {
              label: "Catégories principales",
              value: String(categoryStats.length),
            },
            { label: "Projets publiés", value: String(projects.length) },
          ].map((stat, idx) => (
            <Reveal key={stat.label} delayMs={idx * 60}>
              <div className="rounded-2xl border border-neutral-200 bg-white/80 p-4 backdrop-blur-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900/60">
                <p
                  className={`text-2xl font-extrabold tracking-tight ${accent.text}`}
                >
                  <CountUp value={stat.value} />
                </p>
                <p className="mt-0.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  {stat.label}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </header>

      {/* Barre de recherche & filtres par catégorie */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white/85 p-3.5 backdrop-blur-md lg:flex-row lg:items-center lg:justify-between dark:border-neutral-800 dark:bg-neutral-900/60">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                selectedCategory === "all"
                  ? `${accent.button} scale-[1.02]`
                  : "border border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-300 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:text-white"
              }`}
            >
              Tout ({skills.length})
            </button>
            {categoryStats.map(([category, count]) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                  selectedCategory === category
                    ? `${accent.button} scale-[1.02]`
                    : "border border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-300 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                }`}
              >
                {category} ({count})
              </button>
            ))}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher une technologie..."
            aria-label="Rechercher une compétence"
            className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-xs text-neutral-900 placeholder-neutral-400 transition focus:border-indigo-500 focus:outline-none lg:w-64 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder-neutral-500"
          />
        </div>

        {/* Grille de compétences */}
        {filteredSkills.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/50 p-12 text-center text-sm text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/30 dark:text-neutral-400">
            Aucune compétence ne correspond à ce filtre.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredSkills.map((skill, idx) => {
              const linkedCount =
                projectCountByTech.get(skill.name.trim().toLowerCase()) ?? 0;

              return (
                <Reveal
                  key={skill._id}
                  delayMs={Math.min(idx * 40, 280)}
                  className="flex"
                >
                  <SpotlightCard
                    cursor="interactive"
                    className="flex w-full flex-col justify-between rounded-2xl border border-neutral-200 bg-white/90 p-5 shadow-sm backdrop-blur-sm hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-900/60"
                  >
                    <div className="relative z-10 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 p-2 dark:border-neutral-800 dark:bg-neutral-950">
                          <ThemeImage
                            src={skill.imageUrl}
                            darkSrc={skill.imageUrlDark}
                            alt={skill.name}
                            fallbackToLogo
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-contain"
                            logoClassName="object-contain opacity-35"
                          />
                        </div>

                        {skill.level && (
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${accent.badge}`}
                          >
                            {skill.level}
                          </span>
                        )}
                      </div>

                      <div>
                        <h2 className="text-base font-bold tracking-tight text-neutral-900 dark:text-white">
                          {skill.name}
                        </h2>
                        {skill.categories.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {skill.categories.map((cat) => (
                              <span
                                key={cat}
                                className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[10px] font-medium text-neutral-600 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400"
                              >
                                {cat}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {skill.description && (
                        <p className="line-clamp-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                          {skill.description}
                        </p>
                      )}
                    </div>

                    {linkedCount > 0 && (
                      <div className="relative z-10 mt-4 border-t border-neutral-200/80 pt-3 dark:border-neutral-800/80">
                        <Link
                          href={`/projets?tech=${encodeURIComponent(skill.name)}`}
                          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold transition hover:underline ${accent.text}`}
                        >
                          <span>
                            {linkedCount} projet{linkedCount > 1 ? "s" : ""} lié
                            {linkedCount > 1 ? "s" : ""}
                          </span>
                          <span aria-hidden="true">→</span>
                        </Link>
                      </div>
                    )}
                  </SpotlightCard>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>

      {/* Section projets à découvrir */}
      {suggestedProjects.length > 0 && (
        <section className="space-y-6 border-t border-neutral-200 pt-12 dark:border-neutral-800">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span
                className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-semibold ${accent.badge}`}
              >
                {selectedCategory === "all"
                  ? "Sélection du portfolio"
                  : `Liés à ${selectedCategory}`}
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
                Voici quelques projets à découvrir
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Des réalisations concrètes mettant en pratique ces compétences.
              </p>
            </div>

            <MagneticButton>
              <Link
                href="/projets"
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition ${accent.outlineButton}`}
              >
                <span>Voir tous les projets</span>
                <span aria-hidden="true">→</span>
              </Link>
            </MagneticButton>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {suggestedProjects.map((project, idx) => (
              <Reveal
                key={project.publicId}
                delayMs={Math.min(idx * 65, 260)}
                className="flex"
              >
                <SpotlightCard
                  cursor="project"
                  className="flex w-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white/90 shadow-sm hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-900/60"
                >
                  <Link
                    href={`/projets?id=${encodeURIComponent(project.publicId)}`}
                    className="group relative z-10 flex h-full flex-col"
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden border-b border-neutral-200 bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-950">
                      <ThemeImage
                        src={project.imageUrl}
                        darkSrc={project.imageUrlDark}
                        alt={project.title}
                        fallbackToLogo
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.04]"
                        logoClassName="h-full w-full object-contain p-8 opacity-25"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                      <div>
                        <h3 className="truncate text-sm font-bold text-neutral-900 dark:text-white">
                          {project.title}
                        </h3>
                        {project.summary && (
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                            {project.summary}
                          </p>
                        )}
                      </div>

                      {project.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {project.technologies.slice(0, 3).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-[10px] font-medium text-neutral-600 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </Link>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
