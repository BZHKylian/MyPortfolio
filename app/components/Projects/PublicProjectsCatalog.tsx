"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import ThemeLogo from "@/app/components/Theme/ThemeLogo";
import ThemeImage from "@/app/components/Theme/ThemeImage";
import Reveal from "@/app/components/Motion/Reveal";
import SpotlightCard from "@/app/components/Motion/SpotlightCard";
import AnnouncementBanner from "@/app/components/Home/AnnouncementBanner";
import CompanionPopup from "@/app/components/Home/CompanionPopup";
import {
  HomeProjectSummary,
  HomeThemeConfig,
  getHomeAccent,
} from "@/lib/home-config";
import { PROJECT_CATEGORIES } from "@/lib/projects";

export function PublicSiteChrome({
  theme,
  children,
}: {
  theme: HomeThemeConfig;
  children: React.ReactNode;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const accent = getHomeAccent(theme.accentColor);

  useEffect(() => {
    document.documentElement.dataset.accent = theme.accentColor;
  }, [theme.accentColor]);
  const widthClass =
    theme.containerWidth === "normal"
      ? "max-w-4xl"
      : theme.containerWidth === "full"
        ? "max-w-7xl"
        : "max-w-6xl";
  const fontCls = theme.fontStyle === "mono" ? "font-mono" : "font-sans";
  const btnRadius =
    theme.radius === "sharp"
      ? "rounded-md"
      : theme.radius === "pill"
        ? "rounded-full"
        : "rounded-xl";

  function resolveNavHref(url: string) {
    if (url.startsWith("#")) return `/${url}`;
    return url;
  }

  const nav = theme.navbar;
  const validLinks = (nav?.links ?? []).filter((l) => l.label && l.url);

  return (
    <div
      className={`relative isolate min-h-screen w-full overflow-x-clip bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100 ${fontCls}`}
    >
      {/* Ambiance de fond partagée */}
      {theme.backgroundStyle === "aurora" && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden print:hidden">
          <div
            className={`absolute -top-32 left-1/2 h-80 w-[34rem] -translate-x-1/2 rounded-full blur-3xl md:h-96 md:w-[46rem] ${accent.glow}`}
          />
        </div>
      )}
      {theme.backgroundStyle === "mesh" && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-60 print:hidden">
          <div
            className={`absolute -left-24 top-0 h-96 w-96 rounded-full blur-3xl ${accent.glow}`}
          />
          <div
            className={`absolute -right-24 top-1/4 h-96 w-96 rounded-full opacity-50 blur-3xl ${accent.glow}`}
          />
        </div>
      )}
      {theme.backgroundStyle === "grid" && (
        <div
          className="site-pattern-overlay pointer-events-none absolute inset-0 z-0 print:hidden"
          style={
            {
              backgroundImage: `linear-gradient(to right, rgb(var(--site-pattern-rgb)) ${theme.patternSize}px, transparent ${theme.patternSize}px), linear-gradient(to bottom, rgb(var(--site-pattern-rgb)) ${theme.patternSize}px, transparent ${theme.patternSize}px)`,
              backgroundSize: `${Math.max(36, theme.patternSize * 2 + 24)}px ${Math.max(36, theme.patternSize * 2 + 24)}px`,
              "--pattern-opacity-light": theme.patternOpacityLight / 100,
              "--pattern-opacity-dark": theme.patternOpacityDark / 100,
            } as CSSProperties
          }
        />
      )}
      {theme.backgroundStyle === "dots" && (
        <div
          className="site-pattern-overlay pointer-events-none absolute inset-0 z-0 print:hidden"
          style={
            {
              backgroundImage: `radial-gradient(rgb(var(--site-pattern-rgb)) ${theme.patternSize}px, transparent ${theme.patternSize}px)`,
              backgroundSize: `${Math.max(22, theme.patternSize * 2 + 16)}px ${Math.max(22, theme.patternSize * 2 + 16)}px`,
              "--pattern-opacity-light": theme.patternOpacityLight / 100,
              "--pattern-opacity-dark": theme.patternOpacityDark / 100,
            } as CSSProperties
          }
        />
      )}

      <div className="relative z-10 flex min-h-screen flex-col">
        <AnnouncementBanner
          announcement={theme.announcement}
          accentColor={theme.accentColor}
          onSubpage
        />
        {nav?.enabled && (
          <header
            className={`${
              nav.sticky ? "sticky top-0" : "relative"
            } z-30 border-b border-neutral-200/80 bg-white/80 backdrop-blur-lg print:hidden dark:border-neutral-800/80 dark:bg-neutral-950/80`}
          >
            <div
              className={`mx-auto flex h-16 ${widthClass} items-center justify-between gap-4 px-4 sm:px-6`}
            >
              <Link
                href="/"
                className="flex min-w-0 items-center gap-2.5 text-sm font-bold tracking-tight text-neutral-900 dark:text-white"
              >
                {nav.showLogo && (
                  <ThemeLogo className="h-7 w-7 shrink-0 object-contain" />
                )}
                <span className="truncate">{nav.brandName || "Portfolio"}</span>
              </Link>

              <nav className="hidden items-center gap-1 md:flex">
                {validLinks.map((link) => {
                  const isProjects = link.url === "/projets";
                  return (
                    <a
                      key={link.id}
                      href={resolveNavHref(link.url)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                        isProjects
                          ? `${accent.badge} border`
                          : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-800/80 dark:hover:text-white"
                      }`}
                    >
                      {link.label}
                    </a>
                  );
                })}
                {nav.cta.label && (
                  <a
                    href={resolveNavHref(nav.cta.url || "#contact")}
                    className={`ml-2 px-3.5 py-1.5 text-xs font-medium transition ${btnRadius} ${accent.button}`}
                  >
                    {nav.cta.label}
                  </a>
                )}
              </nav>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((p) => !p)}
                aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-800 md:hidden dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
              >
                {mobileMenuOpen ? (
                  "✕"
                ) : (
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                )}
              </button>
            </div>

            {mobileMenuOpen && (
              <div className="border-t border-neutral-200/80 bg-white px-4 pb-4 pt-2 md:hidden dark:border-neutral-800/80 dark:bg-neutral-950">
                <nav className="flex flex-col gap-1">
                  {validLinks.map((link) => (
                    <a
                      key={link.id}
                      href={resolveNavHref(link.url)}
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-900"
                    >
                      {link.label}
                    </a>
                  ))}
                  {nav.cta.label && (
                    <a
                      href={resolveNavHref(nav.cta.url || "#contact")}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`mt-2 flex w-full items-center justify-center px-4 py-2.5 text-sm font-medium ${btnRadius} ${accent.button}`}
                    >
                      {nav.cta.label}
                    </a>
                  )}
                </nav>
              </div>
            )}
          </header>
        )}

        <main className={`mx-auto w-full flex-1 ${widthClass} px-4 py-10 sm:px-6 sm:py-14 print:m-0 print:max-w-none print:p-0`}>
          {children}
        </main>

        {theme.showFooter && (
          <footer className="border-t border-neutral-200 py-8 text-xs text-neutral-500 print:hidden dark:border-neutral-800 dark:text-neutral-400">
            <div
              className={`mx-auto flex ${widthClass} flex-col items-center justify-between gap-4 px-4 text-center md:flex-row md:text-left sm:px-6`}
            >
              <p className="text-neutral-500">{theme.footerText}</p>
              <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-neutral-500 dark:text-neutral-400">
                <Link
                  href="/mentions-legales"
                  className="transition hover:text-neutral-700 dark:hover:text-neutral-300"
                >
                  Mentions légales
                </Link>
                <span>·</span>
                <Link
                  href="/confidentialite"
                  className="transition hover:text-neutral-700 dark:hover:text-neutral-300"
                >
                  Confidentialité
                </Link>
              </div>
              {theme.showSocialsInFooter && theme.socials.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2">
                  {theme.socials
                    .filter((s) => s.label && s.url)
                    .map((soc) => (
                      <a
                        key={soc.id}
                        href={soc.url}
                        target={
                          soc.url.startsWith("http") ? "_blank" : undefined
                        }
                        rel={
                          soc.url.startsWith("http")
                            ? "noopener noreferrer"
                            : undefined
                        }
                        className={`inline-flex items-center gap-2 border border-neutral-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900/70 dark:text-neutral-300 ${btnRadius}`}
                      >
                        {(soc.logoUrl || soc.logoUrlDark) && (
                          <ThemeImage
                            src={soc.logoUrl}
                            darkSrc={soc.logoUrlDark}
                            alt=""
                            className="h-4 w-4 shrink-0 object-contain"
                          />
                        )}
                        <span>{soc.label}</span>
                      </a>
                    ))}
                </div>
              )}
            </div>
          </footer>
        )}
      </div>

      <CompanionPopup
        companion={theme.companion}
        accentColor={theme.accentColor}
        onSubpage
      />
    </div>
  );
}

export default function PublicProjectsCatalog({
  projects,
  theme,
  initialCategory = "",
  initialTech = "",
}: {
  projects: HomeProjectSummary[];
  theme: HomeThemeConfig;
  initialCategory?: string;
  initialTech?: string;
}) {
  const [search, setSearch] = useState(initialTech);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);

  const accent = getHomeAccent(theme.accentColor);

  useEffect(() => {
    document.documentElement.dataset.accent = theme.accentColor;
  }, [theme.accentColor]);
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
  const cardStyle =
    theme.cardStyle === "solid"
      ? "border border-neutral-300 bg-white shadow-sm dark:border-neutral-700 dark:bg-neutral-900"
      : theme.cardStyle === "minimal"
        ? "border border-transparent bg-neutral-100/70 dark:bg-neutral-900/40"
        : "border border-neutral-300/90 bg-white/80 backdrop-blur-md shadow-sm dark:border-neutral-800/80 dark:bg-neutral-900/55 dark:shadow-none";

  const hoverCls =
    theme.hoverEffect === "lift"
      ? "transition hover:-translate-y-0.5 hover:shadow-lg"
      : theme.hoverEffect === "glow"
        ? `transition hover:${accent.ring}`
        : "";

  const availableCategories = PROJECT_CATEGORIES.filter((cat) =>
    projects.some((p) => p.categories.includes(cat))
  );

  const filtered = projects.filter((p) => {
    if (selectedCategory && !p.categories.includes(selectedCategory)) {
      return false;
    }
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q) ||
      p.categories.some((c) => c.toLowerCase().includes(q)) ||
      p.technologies.some((t) => t.toLowerCase().includes(q)) ||
      p.period.toLowerCase().includes(q)
    );
  });

  return (
    <PublicSiteChrome theme={theme}>
      <div className="space-y-8">
        <div className="space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
          >
            ← Retour à l&apos;accueil
          </Link>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl dark:text-neutral-50">
            Tous les{" "}
            <span className={accent.gradientText}>projets</span>
          </h1>
          <p className="max-w-2xl text-sm text-neutral-600 dark:text-neutral-400">
            Clique sur un projet pour explorer l&apos;étude de cas complète :
            contexte, architecture, choix techniques, code et FAQ.
          </p>
        </div>

        {/* Barre de recherche et filtres */}
        <div className={`space-y-3 p-4 ${cardRadius} ${cardStyle}`}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un projet, une technologie..."
              className={`w-full border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 placeholder-neutral-400 focus:outline-none sm:max-w-sm dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:placeholder-neutral-500 ${btnRadius}`}
            />
            <span className="text-xs text-neutral-500">
              {filtered.length} projet{filtered.length > 1 ? "s" : ""}
            </span>
          </div>

          {availableCategories.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-t border-neutral-200/80 pt-3 dark:border-neutral-800/80">
              <button
                type="button"
                onClick={() => setSelectedCategory("")}
                className={`px-3 py-1.5 text-xs font-medium transition ${btnRadius} ${
                  !selectedCategory
                    ? accent.button
                    : "border border-neutral-200 bg-white text-neutral-600 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400"
                }`}
              >
                Toutes
              </button>
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium transition ${btnRadius} ${
                    selectedCategory === cat
                      ? `${accent.badge} border`
                      : "border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Grille de projets */}
        {filtered.length === 0 ? (
          <div
            className={`border border-dashed border-neutral-300 p-12 text-center text-sm text-neutral-500 dark:border-neutral-800 ${cardRadius}`}
          >
            Aucun projet ne correspond à ta recherche.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project, idx) => (
              <Reveal
                key={project.publicId}
                delayMs={Math.min(idx * 55, 320)}
                className="flex"
              >
                <SpotlightCard
                  cursor="project"
                  className={`flex w-full ${cardRadius} ${cardStyle} ${hoverCls}`}
                >
                  <Link
                    href={`/projets?id=${encodeURIComponent(project.publicId)}`}
                    className="group flex w-full min-w-0 flex-col overflow-hidden"
                  >
                <div className="aspect-[16/9] w-full overflow-hidden border-b border-neutral-200 bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-950">
                  <ThemeImage
                    src={project.imageUrl}
                    darkSrc={project.imageUrlDark}
                    alt={project.title}
                    fallbackToLogo
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    logoClassName="h-full w-full object-contain p-10 opacity-25"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="truncate text-base font-semibold text-neutral-900 dark:text-neutral-50">
                        {project.title}
                      </h2>
                      <span
                        className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-medium ${accent.badge}`}
                      >
                        {project.state}
                      </span>
                    </div>

                    {project.summary && (
                      <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                        {project.summary}
                      </p>
                    )}

                    {project.technologies.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {project.technologies.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-neutral-200 bg-neutral-100 px-2 py-0.5 text-[10px] font-medium text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-neutral-200/80 pt-3 text-[11px] dark:border-neutral-800/80">
                    <span className="text-neutral-500">
                      {project.blocksCount > 0
                        ? `${project.blocksCount} section${project.blocksCount > 1 ? "s" : ""}`
                        : project.period || "Étude de cas"}
                    </span>
                    <span className={`font-medium ${accent.text}`}>
                      Lire le projet →
                    </span>
                  </div>
                </div>
                </Link>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </PublicSiteChrome>
  );
}
