"use client";

import { useState } from "react";
import {
  HomeAccentId,
  HomeAnnouncementConfig,
  HomeAnnouncementVariant,
  getHomeAccent,
} from "@/lib/home-config";

const VARIANT_STYLES: Record<
  Exclude<HomeAnnouncementVariant, "accent">,
  { bar: string; badge: string; dot: string; link: string }
> = {
  emerald: {
    bar: "border-emerald-500/25 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100",
    badge:
      "border-emerald-500/30 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200",
    dot: "bg-emerald-500",
    link: "bg-emerald-600 text-white hover:bg-emerald-500",
  },
  amber: {
    bar: "border-amber-500/25 bg-amber-500/10 text-amber-950 dark:text-amber-100",
    badge:
      "border-amber-500/30 bg-amber-500/15 text-amber-800 dark:text-amber-200",
    dot: "bg-amber-500",
    link: "bg-amber-600 text-white hover:bg-amber-500",
  },
  rose: {
    bar: "border-rose-500/25 bg-rose-500/10 text-rose-950 dark:text-rose-100",
    badge:
      "border-rose-500/30 bg-rose-500/15 text-rose-800 dark:text-rose-200",
    dot: "bg-rose-500",
    link: "bg-rose-600 text-white hover:bg-rose-500",
  },
  neutral: {
    bar: "border-neutral-200 bg-neutral-100 text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100",
    badge:
      "border-neutral-300 bg-white text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
    dot: "bg-neutral-500",
    link: "bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200",
  },
};

/**
 * Bandeau d'annonce affiché tout en haut de la page (ex. recherche d'alternance).
 * Paramétrable depuis l'onglet « Annonce » de l'éditeur de page d'accueil.
 */
export default function AnnouncementBanner({
  announcement,
  accentColor,
  onSubpage = false,
}: {
  announcement?: HomeAnnouncementConfig;
  accentColor: HomeAccentId;
  onSubpage?: boolean;
}) {
  const [dismissed, setDismissed] = useState(false);

  if (!announcement || !announcement.enabled || !announcement.message.trim()) {
    return null;
  }
  if (onSubpage && !announcement.showOnSubpages) {
    return null;
  }
  if (dismissed) {
    return null;
  }

  const accent = getHomeAccent(accentColor);
  const style =
    announcement.variant === "accent"
      ? {
          bar: `${accent.ring} ${accent.tint} text-neutral-900 dark:text-neutral-100`,
          badge: accent.badge,
          dot: accent.swatch,
          link: accent.button,
        }
      : VARIANT_STYLES[announcement.variant];

  const rawHref = announcement.ctaUrl || "#contact";
  const resolvedHref =
    onSubpage && rawHref.startsWith("#") ? `/${rawHref}` : rawHref;
  const isExternal =
    resolvedHref.startsWith("http://") || resolvedHref.startsWith("https://");

  return (
    <div
      role="region"
      aria-label="Annonce"
      className={`relative z-40 w-full border-b px-4 py-2.5 backdrop-blur-md print:hidden ${style.bar}`}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-2 pr-7 text-center text-xs sm:text-[13px]">
        {announcement.badge && (
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${style.badge}`}
          >
            {announcement.pulseDot && (
              <span className="relative flex h-2 w-2">
                <span
                  className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${style.dot}`}
                />
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${style.dot}`}
                />
              </span>
            )}
            {announcement.badge}
          </span>
        )}

        <p className="font-medium leading-snug">{announcement.message}</p>

        {announcement.ctaLabel && (
          <a
            href={resolvedHref}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition active:scale-[0.98] ${style.link}`}
          >
            <span>{announcement.ctaLabel}</span>
            <span aria-hidden="true">{isExternal ? "↗" : "→"}</span>
          </a>
        )}
      </div>

      {announcement.dismissible && (
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Fermer l'annonce"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-xs opacity-60 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
        >
          ✕
        </button>
      )}
    </div>
  );
}
