"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import ThemeLogo from "@/app/components/Theme/ThemeLogo";
import ThemeImage from "@/app/components/Theme/ThemeImage";
import AnnouncementBanner from "@/app/components/Home/AnnouncementBanner";
import CompanionPopup from "@/app/components/Home/CompanionPopup";
import Reveal from "@/app/components/Motion/Reveal";
import CountUp from "@/app/components/Motion/CountUp";
import SpotlightCard from "@/app/components/Motion/SpotlightCard";
import MagneticButton from "@/app/components/Motion/MagneticButton";
import HorizontalTimelineSection from "@/app/components/Parcours/HorizontalTimelineSection";
import {
  HomeCardStyle,
  HomeConfig,
  HomeProjectSummary,
  HomeRadiusStyle,
  HomeSection,
  HomeSectionStyle,
  HomeSkillSummary,
  HomeSpacingStyle,
  getHomeAccent,
} from "@/lib/home-config";

function getRadiusClasses(radius: HomeRadiusStyle) {
  switch (radius) {
    case "sharp":
      return { card: "rounded-lg", btn: "rounded-md", img: "rounded-lg" };
    case "pill":
      return { card: "rounded-3xl", btn: "rounded-full", img: "rounded-2xl" };
    case "rounded":
    default:
      return { card: "rounded-2xl", btn: "rounded-xl", img: "rounded-2xl" };
  }
}

function getCardClasses(cardStyle: HomeCardStyle) {
  switch (cardStyle) {
    case "solid":
      return "border border-neutral-300 bg-white shadow-sm dark:border-neutral-700 dark:bg-neutral-900";
    case "minimal":
      return "border border-transparent bg-neutral-100/60 dark:bg-neutral-900/40";
    case "glass":
    default:
      return "border border-neutral-300/90 bg-white/80 backdrop-blur-md shadow-sm dark:border-neutral-800/80 dark:bg-neutral-900/55 dark:shadow-none";
  }
}

function getSectionPadding(
  secPad: HomeSectionStyle["padding"] | undefined,
  globalSpacing: HomeSpacingStyle
) {
  const effective = secPad && secPad !== "inherit" ? secPad : globalSpacing;
  switch (effective) {
    case "compact":
      return "py-8 @3xl:py-12";
    case "spacious":
      return "py-16 @3xl:py-28";
    case "normal":
    default:
      return "py-12 @3xl:py-20";
  }
}

function getSectionBandClass(
  bg: HomeSectionStyle["background"] | undefined,
  accentTint: string
) {
  switch (bg) {
    case "subtle":
      return "bg-neutral-100/60 dark:bg-neutral-900/35";
    case "tinted":
      return accentTint;
    case "bordered":
      return "border-y border-neutral-200/80 bg-neutral-50/50 dark:border-neutral-800/80 dark:bg-neutral-900/25";
    case "none":
    default:
      return "";
  }
}

function CtaButton({
  label,
  url,
  className,
}: {
  label: string;
  url: string;
  className: string;
}) {
  if (!label) return null;
  const href = url || "#";
  const isExternal = href.startsWith("http://") || href.startsWith("https://");
  return (
    <a
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className={`inline-flex w-full items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium transition active:scale-[0.98] @sm:w-auto ${className}`}
    >
      <span>{label}</span>
      {isExternal && <span aria-hidden="true">↗</span>}
    </a>
  );
}

export default function HomeRenderer({
  config,
  projects,
  skills,
  sectionImageOverrides = {},
  showCompanion = true,
}: {
  config: HomeConfig;
  projects: HomeProjectSummary[];
  skills: HomeSkillSummary[];
  sectionImageOverrides?: Record<string, string>;
  showCompanion?: boolean;
}) {
  const [openFaqIds, setOpenFaqIds] = useState<string[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const accent = getHomeAccent(config.theme.accentColor);

  useEffect(() => {
    document.documentElement.dataset.accent = config.theme.accentColor;
  }, [config.theme.accentColor]);
  const radii = getRadiusClasses(config.theme.radius);
  const cardCls = getCardClasses(config.theme.cardStyle);
  const hoverCls =
    config.theme.hoverEffect === "lift"
      ? "transition hover:-translate-y-0.5 hover:shadow-lg"
      : config.theme.hoverEffect === "glow"
        ? `transition hover:${accent.ring}`
        : "";
  const headingCls =
    config.theme.headingStyle === "gradient"
      ? accent.gradientText
      : config.theme.headingStyle === "uppercase"
        ? "uppercase tracking-wider text-neutral-900 dark:text-neutral-50"
        : "text-neutral-900 dark:text-neutral-50";

  const widthClass =
    config.theme.containerWidth === "normal"
      ? "max-w-4xl"
      : config.theme.containerWidth === "full"
        ? "max-w-7xl"
        : "max-w-6xl";

  const fontCls =
    config.theme.fontStyle === "mono" ? "font-mono" : "font-sans";

  function toggleFaq(id: string) {
    setOpenFaqIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function renderBackgroundOverlay() {
    switch (config.theme.backgroundStyle) {
      case "aurora":
        return (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className={`absolute -top-32 left-1/2 h-80 w-[34rem] -translate-x-1/2 rounded-full blur-3xl @3xl:h-96 @3xl:w-[46rem] ${accent.glow}`}
            />
            <div
              className={`absolute right-0 top-1/3 h-64 w-64 rounded-full opacity-40 blur-3xl ${accent.glow}`}
            />
          </div>
        );
      case "mesh":
        return (
          <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-70">
            <div
              className={`absolute -left-24 top-0 h-96 w-96 rounded-full blur-3xl ${accent.glow}`}
            />
            <div
              className={`absolute -right-24 top-1/4 h-96 w-96 rounded-full opacity-60 blur-3xl ${accent.glow}`}
            />
            <div
              className={`absolute bottom-0 left-1/3 h-80 w-80 rounded-full opacity-40 blur-3xl ${accent.glow}`}
            />
          </div>
        );
      case "grid": {
        const size = config.theme.patternSize;
        const cellSize = Math.max(36, size * 2 + 24);
        return (
          <div
            className="site-pattern-overlay pointer-events-none absolute inset-0 z-0"
            style={
              {
                backgroundImage: `linear-gradient(to right, rgb(var(--site-pattern-rgb)) ${size}px, transparent ${size}px), linear-gradient(to bottom, rgb(var(--site-pattern-rgb)) ${size}px, transparent ${size}px)`,
                backgroundSize: `${cellSize}px ${cellSize}px`,
                "--pattern-opacity-light":
                  config.theme.patternOpacityLight / 100,
                "--pattern-opacity-dark":
                  config.theme.patternOpacityDark / 100,
              } as CSSProperties
            }
          />
        );
      }
      case "dots": {
        const size = config.theme.patternSize;
        const cellSize = Math.max(22, size * 2 + 16);
        return (
          <div
            className="site-pattern-overlay pointer-events-none absolute inset-0 z-0"
            style={
              {
                backgroundImage: `radial-gradient(rgb(var(--site-pattern-rgb)) ${size}px, transparent ${size}px)`,
                backgroundSize: `${cellSize}px ${cellSize}px`,
                "--pattern-opacity-light":
                  config.theme.patternOpacityLight / 100,
                "--pattern-opacity-dark":
                  config.theme.patternOpacityDark / 100,
              } as CSSProperties
            }
          />
        );
      }
      case "clean":
      default:
        return null;
    }
  }

  function renderSocialsRow(centered: boolean) {
    const valid = config.theme.socials.filter((s) => s.label && s.url);
    if (valid.length === 0) return null;
    return (
      <div
        className={`flex flex-wrap gap-2 ${centered ? "justify-center" : ""}`}
      >
        {valid.map((soc) => {
          const external =
            soc.url.startsWith("http://") || soc.url.startsWith("https://");
          const logoLight =
            sectionImageOverrides[`social_${soc.id}`] || soc.logoUrl || "";
          const logoDark =
            sectionImageOverrides[`social_dark_${soc.id}`] ||
            soc.logoUrlDark ||
            "";
          return (
            <a
              key={soc.id}
              href={soc.url}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              className={`inline-flex items-center gap-2 border border-neutral-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:border-neutral-400 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900/70 dark:text-neutral-300 dark:hover:border-neutral-600 dark:hover:text-white ${radii.btn}`}
            >
              {(logoLight || logoDark) && (
                <ThemeImage
                  src={logoLight}
                  darkSrc={logoDark}
                  alt=""
                  className="h-4 w-4 shrink-0 object-contain"
                />
              )}
              <span>{soc.label}</span>
            </a>
          );
        })}
      </div>
    );
  }

  function renderNavbar() {
    const nav = config.theme.navbar;
    if (!nav || !nav.enabled) return null;
    const validLinks = nav.links.filter((l) => l.label && l.url);

    return (
      <header
        className={`${
          nav.sticky ? "sticky top-0" : "relative"
        } z-30 border-b border-neutral-200/80 bg-white/80 backdrop-blur-lg dark:border-neutral-800/80 dark:bg-neutral-950/80`}
      >
        <div
          className={`mx-auto flex h-16 ${widthClass} items-center justify-between gap-4 px-4 @sm:px-6`}
        >
          <a
            href="#accueil"
            className="flex min-w-0 items-center gap-2.5 text-sm font-bold tracking-tight text-neutral-900 dark:text-white"
          >
            {nav.showLogo && (
              <ThemeLogo className="h-7 w-7 shrink-0 object-contain" />
            )}
            <span className="truncate">{nav.brandName || "Portfolio"}</span>
          </a>

          {/* Navigation bureau (>= 768px container) */}
          <nav className="hidden items-center gap-1 @3xl:flex">
            {validLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-800/80 dark:hover:text-white"
              >
                {link.label}
              </a>
            ))}
            {nav.cta.label && (
              <a
                href={nav.cta.url || "#contact"}
                className={`ml-2 px-3.5 py-1.5 text-xs font-medium transition ${radii.btn} ${accent.button}`}
              >
                {nav.cta.label}
              </a>
            )}
          </nav>

          {/* Bouton hamburger mobile (< 768px container) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-800 transition hover:bg-neutral-100 @3xl:hidden dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
          >
            {mobileMenuOpen ? (
              <span className="text-base leading-none">✕</span>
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

        {/* Menu mobile déroulant */}
        {mobileMenuOpen && (
          <div className="border-t border-neutral-200/80 bg-white px-4 pb-4 pt-2 @3xl:hidden dark:border-neutral-800/80 dark:bg-neutral-950">
            <nav className="flex flex-col gap-1">
              {validLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-900"
                >
                  {link.label}
                </a>
              ))}
              {nav.cta.label && (
                <a
                  href={nav.cta.url || "#contact"}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`mt-2 flex w-full items-center justify-center px-4 py-2.5 text-sm font-medium ${radii.btn} ${accent.button}`}
                >
                  {nav.cta.label}
                </a>
              )}
            </nav>
          </div>
        )}
      </header>
    );
  }

  function renderSectionHeader(
    title: string,
    subtitle: string,
    centered: boolean
  ) {
    if (!title && !subtitle) return null;
    return (
      <div
        className={`mb-6 space-y-2 @3xl:mb-8 ${
          centered ? "mx-auto max-w-2xl text-center" : ""
        }`}
      >
        {title && (
          <h2
            className={`text-xl font-bold tracking-tight @md:text-2xl @3xl:text-3xl ${headingCls}`}
          >
            {title}
          </h2>
        )}
        {subtitle && (
          <p className="text-xs leading-relaxed text-neutral-600 @md:text-sm dark:text-neutral-400">
            {subtitle}
          </p>
        )}
      </div>
    );
  }

  function renderSection(section: HomeSection) {
    if (!section.enabled) return null;

    const secStyle = section.style;
    const padCls = getSectionPadding(secStyle?.padding, config.theme.spacing);
    const bandCls = getSectionBandClass(secStyle?.background, accent.tint);
    const alignCentered =
      secStyle?.alignment === "center"
        ? true
        : secStyle?.alignment === "left"
          ? false
          : false;

    const anchor = secStyle?.anchorId || undefined;

    switch (section.type) {
      case "hero": {
        const heroImg = sectionImageOverrides[section.id] || section.imageUrl;
        const heroImgDark =
          sectionImageOverrides[`${section.id}_dark`] ||
          section.imageUrlDark ||
          "";
        const hasVisual = Boolean(heroImg || heroImgDark || section.showLogo);
        const heroCentered =
          secStyle?.alignment === "center"
            ? true
            : secStyle?.alignment === "left"
              ? false
              : config.theme.heroAlignment === "center";
        const shapeCls =
          section.imageShape === "circle" ? "rounded-full" : radii.card;

        return (
          <section
            key={section.id}
            id={anchor || "accueil"}
            className={`relative ${padCls} ${bandCls}`}
          >
            <div
              className={`mx-auto ${widthClass} px-4 @sm:px-6 ${
                heroCentered || !hasVisual
                  ? "flex flex-col items-center text-center"
                  : "grid grid-cols-1 items-center gap-8 @4xl:grid-cols-[1.35fr_0.65fr] @4xl:gap-12"
              }`}
            >
              <div
                className={`order-2 min-w-0 space-y-4 @3xl:space-y-5 ${
                  heroCentered || !hasVisual ? "max-w-3xl" : "@4xl:order-1"
                }`}
              >
                {section.badge && (
                  <span
                    className={`inline-flex max-w-full items-center gap-2 border px-3 py-1 text-[11px] font-medium @sm:text-xs ${radii.btn} ${accent.badge}`}
                  >
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${accent.swatch}`}
                    />
                    <span className="truncate">{section.badge}</span>
                  </span>
                )}

                <h1 className="break-words text-3xl font-bold leading-tight tracking-tight text-neutral-900 @md:text-4xl @3xl:text-5xl @5xl:text-6xl dark:text-neutral-50">
                  {section.title}{" "}
                  {section.highlightedWord && (
                    <span className={`${accent.gradientText} animate-gradient-x`}>
                      {section.highlightedWord}
                    </span>
                  )}
                </h1>

                {section.subtitle && (
                  <p className="text-base font-medium text-neutral-700 @3xl:text-xl dark:text-neutral-200">
                    {section.subtitle}
                  </p>
                )}

                {section.description && (
                  <p className="text-sm leading-relaxed text-neutral-600 @3xl:text-base dark:text-neutral-400">
                    {section.description}
                  </p>
                )}

                {(section.primaryCta.label || section.secondaryCta.label) && (
                  <div
                    className={`flex flex-col gap-2.5 pt-2 @sm:flex-row @sm:flex-wrap ${
                      heroCentered || !hasVisual ? "@sm:justify-center" : ""
                    }`}
                  >
                    <MagneticButton>
                      <CtaButton
                        label={section.primaryCta.label}
                        url={section.primaryCta.url}
                        className={`${radii.btn} ${accent.button}`}
                      />
                    </MagneticButton>
                    <CtaButton
                      label={section.secondaryCta.label}
                      url={section.secondaryCta.url}
                      className={`${radii.btn} border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800`}
                    />
                  </div>
                )}

                {section.showSocials && (
                  <div className="pt-2">
                    {renderSocialsRow(heroCentered || !hasVisual)}
                  </div>
                )}
              </div>

              {hasVisual && (
                <div
                  className={`order-1 flex justify-center ${
                    heroCentered ? "mb-6" : "@4xl:order-2 @4xl:justify-end"
                  }`}
                >
                  {heroImg || heroImgDark ? (
                    <div
                      className={`animate-float-slow overflow-hidden border bg-neutral-100 p-2 shadow-xl dark:bg-neutral-900 ${shapeCls} ${accent.ring}`}
                    >
                      <ThemeImage
                        src={heroImg}
                        darkSrc={heroImgDark}
                        alt={section.highlightedWord || section.title}
                        loading="eager"
                        decoding="async"
                        fetchPriority="high"
                        className={`h-44 w-44 object-cover @md:h-56 @md:w-56 @4xl:h-64 @4xl:w-64 ${
                          section.imageShape === "circle"
                            ? "rounded-full"
                            : radii.img
                        }`}
                      />
                    </div>
                  ) : (
                    <div
                      className={`flex h-36 w-36 items-center justify-center border bg-neutral-100/80 p-6 shadow-lg backdrop-blur-sm @md:h-48 @md:w-48 @4xl:h-60 @4xl:w-60 dark:bg-neutral-900/70 ${shapeCls} ${accent.ring}`}
                    >
                      <ThemeLogo className="h-full w-full object-contain" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        );
      }

      case "stats":
        if (section.items.length === 0) return null;
        return (
          <section
            key={section.id}
            id={anchor}
            className={`${padCls} ${bandCls}`}
          >
            <div className={`mx-auto ${widthClass} px-4 @sm:px-6`}>
              {section.title && (
                <h2 className="mb-5 text-center text-xs font-semibold uppercase tracking-wider text-neutral-500 @3xl:mb-6 dark:text-neutral-400">
                  {section.title}
                </h2>
              )}
              <div className="grid grid-cols-1 gap-3 @sm:grid-cols-2 @3xl:grid-cols-3 @3xl:gap-4">
                {section.items.map((item) => (
                  <div
                    key={item.id}
                    className={`card-interactive p-5 text-center @3xl:p-6 ${radii.card} ${cardCls}`}
                  >
                    <p
                      className={`text-2xl font-bold tracking-tight @3xl:text-3xl ${accent.text}`}
                    >
                      <CountUp value={item.value} />
                    </p>
                    <p className="mt-1 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case "about": {
        const aboutImg = sectionImageOverrides[section.id] || section.imageUrl;
        const aboutImgDark =
          sectionImageOverrides[`${section.id}_dark`] ||
          section.imageUrlDark ||
          "";
        const hasAboutVisual = Boolean(aboutImg || aboutImgDark);
        return (
          <section
            key={section.id}
            id={anchor || "a-propos"}
            className={`${padCls} ${bandCls}`}
          >
            <div className={`mx-auto ${widthClass} px-4 @sm:px-6`}>
              <div
                className={`grid grid-cols-1 items-center gap-6 @3xl:gap-10 ${
                  hasAboutVisual ? "@4xl:grid-cols-[0.8fr_1.2fr]" : ""
                }`}
              >
                {hasAboutVisual && (
                  <div
                    className={`overflow-hidden border border-neutral-200 bg-neutral-100 p-2 dark:border-neutral-800 dark:bg-neutral-900 ${radii.card}`}
                  >
                    <ThemeImage
                      src={aboutImg}
                      darkSrc={aboutImgDark}
                      alt={section.title || "À propos"}
                      loading="lazy"
                      decoding="async"
                      className={`aspect-[4/3] w-full object-cover ${radii.img}`}
                    />
                  </div>
                )}

                <div
                  className={`min-w-0 space-y-4 ${
                    alignCentered ? "mx-auto max-w-2xl text-center" : ""
                  }`}
                >
                  {section.title && (
                    <h2 className="text-xl font-bold tracking-tight text-neutral-900 @md:text-2xl @3xl:text-3xl dark:text-neutral-50">
                      {section.title}
                    </h2>
                  )}
                  {section.subtitle && (
                    <p className={`text-xs font-medium @md:text-sm ${accent.text}`}>
                      {section.subtitle}
                    </p>
                  )}
                  {section.content && (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap text-neutral-600 dark:text-neutral-300">
                      {section.content}
                    </p>
                  )}
                  {section.highlights.length > 0 && (
                    <ul
                      className={`space-y-2 pt-1 ${
                        alignCentered ? "inline-block text-left" : ""
                      }`}
                    >
                      {section.highlights.map((item, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-xs @md:text-sm text-neutral-700 dark:text-neutral-200"
                        >
                          <span className={`font-bold ${accent.text}`}>✓</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </section>
        );
      }

      case "custom_cards":
        return (
          <section
            key={section.id}
            id={anchor}
            className={`${padCls} ${bandCls}`}
          >
            <div className={`mx-auto ${widthClass} px-4 @sm:px-6`}>
              {renderSectionHeader(
                section.title,
                section.subtitle,
                alignCentered
              )}

              <div
                className={`grid grid-cols-1 gap-4 @3xl:gap-5 ${
                  section.columns === 2
                    ? "@2xl:grid-cols-2"
                    : "@2xl:grid-cols-2 @4xl:grid-cols-3"
                }`}
              >
                {section.cards.map((card) => (
                  <article
                    key={card.id}
                    className={`card-interactive p-5 @3xl:p-6 ${radii.card} ${cardCls}`}
                  >
                    {card.title && (
                      <h3 className="text-sm font-semibold text-neutral-900 @3xl:text-base dark:text-neutral-50">
                        {card.title}
                      </h3>
                    )}
                    {!card.title && (
                      <h3 className="text-sm font-semibold text-neutral-900 @3xl:text-base dark:text-neutral-50">
                        Carte
                      </h3>
                    )}
                    {card.description && (
                      <p className="mt-1.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                        {card.description}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>
          </section>
        );

      case "featured_projects": {
        const filtered = section.onlyFeatured
          ? projects.filter((p) => p.featured)
          : projects;
        const displayed = filtered.slice(0, section.maxItems);

        return (
          <section
            key={section.id}
            id={anchor || "projets"}
            className={`${padCls} ${bandCls}`}
          >
            <div className={`mx-auto ${widthClass} px-4 @sm:px-6`}>
              <div
                className={`mb-6 flex flex-col gap-3 @2xl:flex-row @2xl:items-end @2xl:justify-between @3xl:mb-8 ${
                  alignCentered ? "@2xl:flex-col @2xl:items-center @2xl:text-center" : ""
                }`}
              >
                <div className="space-y-1.5">
                  {section.title && (
                    <h2 className="text-xl font-bold tracking-tight text-neutral-900 @md:text-2xl @3xl:text-3xl dark:text-neutral-50">
                      {section.title}
                    </h2>
                  )}
                  {section.subtitle && (
                    <p className="text-xs text-neutral-600 @md:text-sm dark:text-neutral-400">
                      {section.subtitle}
                    </p>
                  )}
                </div>
                {section.ctaLabel && (
                  <CtaButton
                    label={section.ctaLabel}
                    url={section.ctaUrl || "/projets"}
                    className={`border text-xs ${radii.btn} ${accent.outlineButton}`}
                  />
                )}
              </div>

              {displayed.length === 0 ? (
                <div
                  className={`border border-dashed border-neutral-300 bg-neutral-50/60 p-8 text-center text-xs text-neutral-500 @3xl:p-10 @3xl:text-sm dark:border-neutral-800 dark:bg-neutral-900/30 dark:text-neutral-400 ${radii.card}`}
                >
                  Les projets publiés depuis l&apos;admin apparaîtront
                  automatiquement ici.
                </div>
              ) : (
                <div
                  className={`grid grid-cols-1 gap-4 @3xl:gap-5 ${
                    section.columns === 2
                      ? "@2xl:grid-cols-2"
                      : "@2xl:grid-cols-2 @5xl:grid-cols-3"
                  }`}
                >
                  {displayed.map((project) => {
                    const detailHref = `/projets?id=${encodeURIComponent(project.publicId || project._id)}`;
                    return (
                    <SpotlightCard
                      key={project.publicId || project._id}
                      cursor="project"
                      className={`group flex min-w-0 flex-col overflow-hidden ${hoverCls} ${radii.card} ${cardCls}`}
                    >
                      {section.showImage && (
                        <a
                          href={detailHref}
                          className="block aspect-[16/9] w-full overflow-hidden border-b border-neutral-200 bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-950"
                        >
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
                        </a>
                      )}

                      <div className="flex flex-1 flex-col justify-between gap-4 p-4 @3xl:p-5">
                        <div className="min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <a
                              href={detailHref}
                              className="truncate text-sm font-semibold text-neutral-900 hover:underline @3xl:text-base dark:text-neutral-50"
                            >
                              {project.title}
                            </a>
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
                          {section.showTech &&
                            project.technologies.length > 0 && (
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

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200/80 pt-3 text-[11px] dark:border-neutral-800/80">
                          <a
                            href={detailHref}
                            className={`font-medium ${accent.text} hover:underline`}
                          >
                            Voir les détails →
                          </a>
                          <div className="flex items-center gap-3">
                            {project.repoUrl && (
                              <a
                                href={project.repoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                              >
                                Code ↗
                              </a>
                            )}
                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                              >
                                Démo ↗
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </SpotlightCard>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        );
      }

      case "skills_showcase": {
        const displayed = skills.slice(0, section.maxItems);
        const skillLayout = section.layout;
        const showSkillLevel = section.showLevel;

        function renderSkillGroup(items: HomeSkillSummary[]) {
          if (skillLayout === "chips") {
            return (
              <div
                className={`flex flex-wrap gap-2 ${
                  alignCentered ? "justify-center" : ""
                }`}
              >
                {items.map((skill) => (
                  <div
                    key={skill._id}
                    className={`inline-flex items-center gap-2 border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/70 dark:text-neutral-100 ${radii.btn}`}
                  >
                      <ThemeImage
                        src={skill.imageUrl}
                        darkSrc={skill.imageUrlDark}
                        alt={skill.name}
                        fallbackToLogo
                        loading="lazy"
                        decoding="async"
                        className="h-4 w-4 object-contain"
                        logoClassName="object-contain opacity-60"
                      />
                    <span>{skill.name}</span>
                    {showSkillLevel && skill.level && (
                      <span className="text-[10px] text-neutral-500">
                        • {skill.level}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            );
          }

          if (skillLayout === "list") {
            return (
              <div className="grid grid-cols-1 gap-2.5 @2xl:grid-cols-2">
                {items.map((skill) => (
                  <div
                    key={skill._id}
                    className={`flex items-center gap-3 p-3 ${radii.card} ${cardCls}`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center border border-neutral-200 bg-white p-1.5 dark:border-neutral-800 dark:bg-neutral-950 ${radii.img}`}
                    >
                      <ThemeImage
                        src={skill.imageUrl}
                        darkSrc={skill.imageUrlDark}
                        alt={skill.name}
                        fallbackToLogo
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain"
                        logoClassName="object-contain opacity-40"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                        {skill.name}
                      </p>
                      {showSkillLevel && skill.level && (
                        <p className="truncate text-[10px] text-neutral-500">
                          {skill.level}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            );
          }

          return (
            <div className="grid grid-cols-2 gap-3 @lg:grid-cols-3 @3xl:grid-cols-4 @5xl:grid-cols-6 @3xl:gap-4">
              {items.map((skill) => (
                <div
                  key={skill._id}
                  className={`flex flex-col items-center gap-2 p-3.5 text-center transition hover:-translate-y-0.5 @3xl:p-4 ${radii.card} ${cardCls}`}
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center border border-neutral-200 bg-white p-2 @3xl:h-11 @3xl:w-11 dark:border-neutral-800 dark:bg-neutral-950 ${radii.img}`}
                  >
                    <ThemeImage
                      src={skill.imageUrl}
                      darkSrc={skill.imageUrlDark}
                      alt={skill.name}
                      fallbackToLogo
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain"
                      logoClassName="object-contain opacity-40"
                    />
                  </div>
                  <p className="truncate text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                    {skill.name}
                  </p>
                  {showSkillLevel && skill.level && (
                    <p className="line-clamp-1 text-[10px] text-neutral-500">
                      {skill.level}
                    </p>
                  )}
                </div>
              ))}
            </div>
          );
        }

        const grouped = new Map<string, HomeSkillSummary[]>();
        if (section.groupByCategory) {
          for (const skill of displayed) {
            const cat = skill.categories[0] || "Autres";
            const arr = grouped.get(cat) ?? [];
            arr.push(skill);
            grouped.set(cat, arr);
          }
        }

        return (
          <section
            key={section.id}
            id={anchor || "competences"}
            className={`${padCls} ${bandCls}`}
          >
            <div className={`mx-auto ${widthClass} px-4 @sm:px-6`}>
              {renderSectionHeader(
                section.title,
                section.subtitle,
                alignCentered
              )}

              {displayed.length === 0 ? (
                <div
                  className={`border border-dashed border-neutral-300 bg-neutral-50/60 p-8 text-center text-xs text-neutral-500 @3xl:p-10 @3xl:text-sm dark:border-neutral-800 dark:bg-neutral-900/30 dark:text-neutral-400 ${radii.card}`}
                >
                  Vos compétences ajoutées dans l&apos;admin s&apos;afficheront
                  ici.
                </div>
              ) : section.groupByCategory ? (
                <div className="space-y-6">
                  {[...grouped.entries()].map(([cat, items]) => (
                    <div key={cat} className="space-y-3">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                        {cat}
                      </h3>
                      {renderSkillGroup(items)}
                    </div>
                  ))}
                </div>
              ) : (
                renderSkillGroup(displayed)
              )}

              <div className={`mt-6 ${alignCentered ? "text-center" : ""}`}>
                <Link
                  href="/skills"
                  className={`inline-flex items-center gap-2 border px-4 py-2 text-xs font-semibold transition hover:-translate-y-0.5 ${radii.btn} ${accent.outlineButton}`}
                >
                  <span>Explorer toutes les compétences</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </section>
        );
      }

      case "timeline":
        return (
          <HorizontalTimelineSection
            key={section.id}
            id={section.id}
            anchor={anchor}
            title={section.title}
            subtitle={section.subtitle}
            layout={section.layout}
            items={section.items}
            accentColor={config.theme.accentColor}
            padCls={padCls}
            bandCls={bandCls}
            widthClass={widthClass}
            cardRadius={radii.card}
            btnRadius={radii.btn}
            cardCls={cardCls}
            alignCentered={alignCentered}
          />
        );

      case "quote":
        return (
          <section
            key={section.id}
            id={anchor}
            className={`${padCls} ${bandCls}`}
          >
            <div className={`mx-auto ${widthClass} px-4 @sm:px-6`}>
              <figure
                className={`mx-auto max-w-3xl p-6 text-center @3xl:p-10 ${radii.card} ${cardCls}`}
              >
                <blockquote className="text-base font-medium leading-relaxed text-neutral-800 @3xl:text-xl dark:text-neutral-100">
                  {section.quote}
                </blockquote>
                {(section.author || section.role) && (
                  <figcaption className="mt-4 text-xs text-neutral-500 dark:text-neutral-400">
                    <span className="font-semibold text-neutral-900 dark:text-neutral-200">
                      {section.author}
                    </span>
                    {section.author && section.role ? " — " : ""}
                    {section.role}
                  </figcaption>
                )}
              </figure>
            </div>
          </section>
        );

      case "links_grid":
        return (
          <section
            key={section.id}
            id={anchor || "liens"}
            className={`${padCls} ${bandCls}`}
          >
            <div className={`mx-auto ${widthClass} px-4 @sm:px-6`}>
              {renderSectionHeader(
                section.title,
                section.subtitle,
                alignCentered
              )}

              <div
                className={`grid grid-cols-1 gap-3 @2xl:grid-cols-2 @3xl:gap-4 ${
                  section.columns === 3 ? "@4xl:grid-cols-3" : ""
                }`}
              >
                {section.items.map((item) => {
                  const external =
                    item.url.startsWith("http://") ||
                    item.url.startsWith("https://");
                  return (
                    <a
                      key={item.id}
                      href={item.url || "#"}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noopener noreferrer" : undefined}
                      className={`group flex min-w-0 items-center justify-between gap-3 p-4 transition hover:-translate-y-0.5 hover:shadow-md ${radii.card} ${cardCls}`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-neutral-900 dark:text-neutral-50">
                            {item.title || "Lien"}
                          </p>
                          {item.subtitle && (
                            <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 text-sm transition group-hover:translate-x-0.5 ${accent.text}`}
                      >
                        ↗
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          </section>
        );

      case "faq": {
        const featuredFaq = section.items.filter((i) => i.featured);
        const homeFaqItems =
          featuredFaq.length > 0 ? featuredFaq : section.items;

        return (
          <section
            key={section.id}
            id={anchor || "faq"}
            className={`${padCls} ${bandCls}`}
          >
            <div className={`mx-auto ${widthClass} px-4 @sm:px-6`}>
              {renderSectionHeader(
                section.title,
                section.subtitle,
                alignCentered
              )}

              <div className="space-y-2.5">
                {homeFaqItems.map((item) => {
                  const isOpen = openFaqIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`overflow-hidden border transition ${radii.card} ${cardCls} ${
                        isOpen ? accent.ring : ""
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleFaq(item.id)}
                        className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition hover:bg-neutral-100/70 @3xl:px-5 @3xl:py-4 dark:hover:bg-neutral-900"
                      >
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                          {item.category && (
                            <span
                              className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${accent.badge}`}
                            >
                              {item.category}
                            </span>
                          )}
                          <span
                            className={`text-xs font-semibold @md:text-sm ${
                              isOpen
                                ? accent.text
                                : "text-neutral-900 dark:text-neutral-100"
                            }`}
                          >
                            {item.question || "Question"}
                          </span>
                        </div>
                        <span
                          className={`shrink-0 text-xs transition-transform ${
                            isOpen
                              ? `rotate-180 ${accent.text}`
                              : "text-neutral-500"
                          }`}
                        >
                          ▾
                        </span>
                      </button>
                      {isOpen && (
                        <div className="space-y-3 border-t border-neutral-200 px-4 py-3.5 text-xs leading-relaxed whitespace-pre-wrap text-neutral-600 @3xl:px-5 @3xl:py-4 dark:border-neutral-800 dark:text-neutral-300">
                          <p>{item.answer || "Réponse à rédiger."}</p>
                          {item.ctaLabel && item.ctaUrl && (
                            <div className="pt-1">
                              <CtaButton
                                label={`${item.ctaLabel} →`}
                                url={item.ctaUrl}
                                className={`inline-flex w-fit items-center gap-1.5 px-3.5 py-2 text-xs font-semibold ${radii.btn} ${accent.button}`}
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className={`mt-6 ${alignCentered ? "text-center" : ""}`}>
                <Link
                  href="/faq"
                  className={`inline-flex items-center gap-2 border px-4 py-2 text-xs font-semibold transition hover:-translate-y-0.5 ${radii.btn} ${accent.outlineButton}`}
                >
                  <span>Voir toute la FAQ</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </section>
        );
      }

      case "cta":
        return (
          <section
            key={section.id}
            id={anchor || "contact"}
            className={`${padCls} ${bandCls}`}
          >
            <div className={`mx-auto ${widthClass} px-4 @sm:px-6`}>
              <div
                className={`relative overflow-hidden border bg-neutral-50 p-6 text-center @3xl:p-12 dark:bg-neutral-900/70 ${radii.card} ${accent.ring}`}
              >
                <div
                  className={`pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full blur-3xl ${accent.glow}`}
                />
                <div className="relative mx-auto max-w-2xl space-y-4">
                  {section.badge && (
                    <span
                      className={`inline-flex border px-3 py-1 text-xs font-medium ${radii.btn} ${accent.badge}`}
                    >
                      {section.badge}
                    </span>
                  )}
                  <h2 className="text-xl font-bold tracking-tight text-neutral-900 @md:text-2xl @3xl:text-3xl dark:text-neutral-50">
                    {section.title}
                  </h2>
                  {section.description && (
                    <p className="text-xs leading-relaxed text-neutral-600 @md:text-sm dark:text-neutral-300">
                      {section.description}
                    </p>
                  )}
                  <div className="flex flex-col gap-2.5 pt-2 @sm:flex-row @sm:flex-wrap @sm:justify-center">
                    <MagneticButton>
                      <CtaButton
                        label={section.primaryCta.label}
                        url={section.primaryCta.url}
                        className={`${radii.btn} ${accent.button}`}
                      />
                    </MagneticButton>
                    <CtaButton
                      label={section.secondaryCta.label}
                      url={section.secondaryCta.url}
                      className={`${radii.btn} border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800`}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
    }
  }

  return (
    <div
      className={`@container relative isolate w-full overflow-x-clip bg-white text-neutral-900 transition-colors dark:bg-neutral-950 dark:text-neutral-100 ${fontCls} ${
        showCompanion ? "min-h-screen" : "min-h-full"
      }`}
    >
      {renderBackgroundOverlay()}

      <div className="relative z-10 flex min-h-full flex-col">
        <AnnouncementBanner
          announcement={config.theme.announcement}
          accentColor={config.theme.accentColor}
        />
        {renderNavbar()}

        <div className="flex-1">
          {config.sections.map((section, idx) =>
            section.type === "timeline" ? (
              renderSection(section)
            ) : (
              <Reveal
                key={section.id}
                variant={section.type === "hero" ? "fade" : "up"}
                delayMs={idx === 0 ? 0 : 40}
              >
                {renderSection(section)}
              </Reveal>
            )
          )}
        </div>

        {config.theme.showFooter && (
          <footer className="border-t border-neutral-200 py-8 text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
            <div
              className={`mx-auto flex ${widthClass} flex-col items-center justify-between gap-4 px-4 text-center @3xl:flex-row @3xl:text-left @sm:px-6`}
            >
              <div className="flex flex-col items-center gap-1.5 @3xl:items-start">
                <p>{config.theme.footerText}</p>
                <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-neutral-500 @3xl:justify-start dark:text-neutral-400">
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
              </div>
              {config.theme.showSocialsInFooter && renderSocialsRow(true)}
            </div>
          </footer>
        )}
      </div>

      {showCompanion && (
        <CompanionPopup
          companion={config.theme.companion}
          accentColor={config.theme.accentColor}
        />
      )}
    </div>
  );
}
