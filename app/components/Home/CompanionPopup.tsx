"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ThemeLogo from "@/app/components/Theme/ThemeLogo";
import {
  HomeAccentId,
  HomeCompanionConfig,
  getHomeAccent,
} from "@/lib/home-config";

/**
 * Petit compagnon flottant 100% déterministe (aucune IA).
 * Affiche périodiquement un message choisi dans la liste configurée en admin.
 */
export default function CompanionPopup({
  companion,
  accentColor,
  onSubpage = false,
}: {
  companion?: HomeCompanionConfig;
  accentColor: HomeAccentId;
  onSubpage?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [mutedForVisit, setMutedForVisit] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const messages = companion?.messages ?? [];
  const enabled = Boolean(
    companion?.enabled &&
      messages.length > 0 &&
      !(onSubpage && !companion.showOnSubpages)
  );

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const pickNextIndex = useCallback(
    (prev: number) => {
      if (messages.length <= 1) return 0;
      if (companion?.shuffle) {
        let next = Math.floor(Math.random() * messages.length);
        if (next === prev) {
          next = (prev + 1) % messages.length;
        }
        return next;
      }
      return (prev + 1) % messages.length;
    },
    [messages.length, companion?.shuffle]
  );

  const showPopup = useCallback(
    (advance: boolean) => {
      if (!enabled || !companion) return;
      clearHideTimer();
      if (advance) {
        setCurrentIndex((prev) => pickNextIndex(prev));
      }
      setIsOpen(true);
      hideTimerRef.current = setTimeout(() => {
        setIsOpen(false);
      }, companion.displaySeconds * 1000);
    },
    [enabled, companion, clearHideTimer, pickNextIndex]
  );

  useEffect(() => {
    if (!enabled || mutedForVisit || !companion) return;

    const initialTimer = setTimeout(() => {
      showPopup(false);
    }, companion.initialDelaySeconds * 1000);

    const intervalMs = Math.max(30_000, companion.intervalMinutes * 60_000);
    const repeatTimer = setInterval(() => {
      showPopup(true);
    }, intervalMs);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(repeatTimer);
      clearHideTimer();
    };
  }, [enabled, mutedForVisit, companion, showPopup, clearHideTimer]);

  if (!enabled || !companion || mutedForVisit) {
    return null;
  }

  const accent = getHomeAccent(accentColor);
  const message = messages[currentIndex % messages.length];
  const isRight = companion.position === "bottom-right";

  // Sur bottom-right, décaler au-dessus du ThemeToggle (bottom-6 right-6)
  const containerPosClass = isRight
    ? "bottom-20 right-4 sm:right-6 items-end"
    : "bottom-4 left-4 sm:bottom-6 sm:left-6 items-start";

  const rawHref = message.ctaUrl || "#contact";
  const resolvedHref =
    onSubpage && rawHref.startsWith("#") ? `/${rawHref}` : rawHref;
  const isExternal =
    resolvedHref.startsWith("http://") || resolvedHref.startsWith("https://");

  function renderAvatar(sizeClass: string) {
    if (companion?.useLogo) {
      return (
        <span
          className={`flex shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white p-1.5 shadow-sm dark:border-neutral-700 dark:bg-neutral-900 ${sizeClass}`}
        >
          <ThemeLogo className="h-full w-full object-contain" />
        </span>
      );
    }
    return (
      <span
        className={`flex shrink-0 items-center justify-center rounded-full border text-lg leading-none shadow-sm ${accent.badge} ${sizeClass}`}
      >
        {companion?.name?.slice(0, 1).toUpperCase() || "B"}
      </span>
    );
  }

  return (
    <div
      className={`fixed z-40 flex max-w-[calc(100vw-2rem)] flex-col gap-2.5 print:hidden ${containerPosClass}`}
    >
      {/* Bulle popup du compagnon */}
      {isOpen && message && (
        <div
          role="dialog"
          aria-label={`Message de ${companion.name}`}
          className={`w-[280px] max-w-[calc(100vw-2rem)] rounded-2xl border bg-white/95 p-4 shadow-2xl backdrop-blur-lg transition dark:bg-neutral-900/95 sm:w-[320px] ${accent.ring}`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              {renderAvatar("h-8 w-8")}
              <div className="leading-tight">
                <p className="text-xs font-bold text-neutral-900 dark:text-white">
                  {companion.name}
                </p>
                <p className="text-[10px] text-neutral-500">
                  Petit compagnon (100% local)
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                clearHideTimer();
                setIsOpen(false);
              }}
              aria-label="Fermer la bulle"
              className="rounded-lg p-1 text-xs text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
            >
              ✕
            </button>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-neutral-700 dark:text-neutral-200">
            {message.text}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200/80 pt-2.5 dark:border-neutral-800">
            <div className="flex items-center gap-2">
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={() => showPopup(true)}
                  className="text-[11px] font-medium text-neutral-500 transition hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                >
                  Suivant ↻
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  clearHideTimer();
                  setIsOpen(false);
                  setMutedForVisit(true);
                }}
                className="text-[10px] text-neutral-400 transition hover:text-rose-500"
              >
                Ne plus afficher
              </button>
            </div>

            {message.ctaLabel && (
              <a
                href={resolvedHref}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                onClick={() => {
                  clearHideTimer();
                  setIsOpen(false);
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${accent.button}`}
              >
                <span>{message.ctaLabel}</span>
                <span>{isExternal ? "↗" : "→"}</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* Bouton mascotte flottant */}
      <button
        type="button"
        onClick={() => {
          if (isOpen) {
            showPopup(true);
          } else {
            showPopup(false);
          }
        }}
        title={`${companion.name} — Clique pour un message`}
        aria-label={`Ouvrir un message de ${companion.name}`}
        className="group relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-lg transition hover:-translate-y-0.5 hover:scale-105 dark:border-neutral-700 dark:bg-neutral-900"
      >
        {companion.useLogo ? (
          <ThemeLogo className="h-6 w-6 object-contain" />
        ) : (
          <span className="text-sm font-bold leading-none text-neutral-800 dark:text-neutral-100">
            {companion.name?.slice(0, 1).toUpperCase() || "B"}
          </span>
        )}
        {!isOpen && (
          <span
            className={`absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white dark:border-neutral-900 ${accent.swatch}`}
          />
        )}
      </button>
    </div>
  );
}
