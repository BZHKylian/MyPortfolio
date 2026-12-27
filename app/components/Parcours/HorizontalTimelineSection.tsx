"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  getHomeAccent,
  type HomeAccentId,
  type HomeTimelineItem,
} from "@/lib/home-config";
import { parsePeriodSpan } from "@/lib/timeline-parser";
import { prefersReducedMotion } from "@/lib/motion";
import Reveal from "@/app/components/Motion/Reveal";

interface HorizontalTimelineSectionProps {
  id: string;
  anchor?: string;
  title: string;
  subtitle: string;
  layout?: "horizontal" | "vertical";
  items: HomeTimelineItem[];
  accentColor: HomeAccentId;
  padCls: string;
  bandCls: string;
  widthClass: string;
  cardRadius: string;
  btnRadius: string;
  cardCls: string;
  alignCentered: boolean;
}

/**
 * Section Parcours avec scroll horizontal piloté par le scroll vertical
 * sur desktop (conteneur sticky + translation GPU + ligne de progression +
 * bords floutés). Bascule en liste verticale si choisi dans l'admin, sur
 * mobile, si `prefers-reduced-motion` est actif ou s'il y a moins de 2 étapes.
 * Les éléments sont triés en ordre chronologique inversé (plus récent en premier).
 */
export default function HorizontalTimelineSection({
  id,
  anchor,
  title,
  subtitle,
  layout = "horizontal",
  items,
  accentColor,
  padCls,
  bandCls,
  widthClass,
  cardRadius,
  btnRadius,
  cardCls,
  alignCentered,
}: HorizontalTimelineSectionProps) {
  const accent = getHomeAccent(accentColor);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  // Tri chronologique inversé : le plus récent en premier
  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      const spanA = parsePeriodSpan(a.period);
      const spanB = parsePeriodSpan(b.period);
      if (spanB.end !== spanA.end) return spanB.end - spanA.end;
      return spanB.start - spanA.start;
    });
  }, [items]);

  const [isHorizontal, setIsHorizontal] = useState(false);
  const [maxScroll, setMaxScroll] = useState(0);
  const [viewportH, setViewportH] = useState(760);
  const [progress, setProgress] = useState(0);

  // Active le scroll horizontal uniquement si layout === "horizontal", desktop & sans reduced-motion
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 1024px)");
    function evaluate() {
      setIsHorizontal(
        layout === "horizontal" &&
          sortedItems.length >= 2 &&
          mq.matches &&
          !prefersReducedMotion()
      );
    }
    evaluate();
    mq.addEventListener("change", evaluate);
    return () => mq.removeEventListener("change", evaluate);
  }, [layout, sortedItems.length]);

  // Calcule la distance horizontale réelle et la hauteur du conteneur parent
  useEffect(() => {
    if (!isHorizontal) return;

    function measure() {
      const vp = viewportRef.current;
      const track = trackRef.current;
      if (!vp || !track) return;
      const overflow = Math.max(0, track.scrollWidth - vp.clientWidth + 48);
      setMaxScroll(overflow);
      setViewportH(window.innerHeight);
    }

    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [isHorizontal, items.length]);

  // Pilote la translation horizontale et la ligne de progression au scroll vertical
  useEffect(() => {
    if (!isHorizontal || maxScroll <= 0) return;

    let rafId = 0;

    function update() {
      const wrapper = wrapperRef.current;
      if (!wrapper) {
        rafId = 0;
        return;
      }
      const rect = wrapper.getBoundingClientRect();
      const stickyH = Math.min(window.innerHeight, 600);
      const scrollable = Math.max(1, wrapper.offsetHeight - stickyH);
      const raw = (window.innerHeight * 0.1 - rect.top) / scrollable;
      const clamped = Math.min(1, Math.max(0, raw));
      setProgress(clamped);

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${-(clamped * maxScroll)}px, 0, 0)`;
      }
      rafId = 0;
    }

    function onScroll() {
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isHorizontal, maxScroll]);

  const activeIndex =
    sortedItems.length > 0
      ? Math.min(
          sortedItems.length - 1,
          Math.round(progress * (sortedItems.length - 1))
        )
      : 0;

  // Fallback vertical propre (mobile, réduit-motion, ou < 2 éléments)
  if (!isHorizontal) {
    return (
      <section key={id} id={anchor || "parcours"} className={`${padCls} ${bandCls}`}>
        <div className={`mx-auto ${widthClass} px-4 @sm:px-6`}>
          {(title || subtitle) && (
            <div className={`mb-8 space-y-2 ${alignCentered ? "text-center" : ""}`}>
              {title && (
                <h2 className="text-2xl font-bold tracking-tight text-neutral-900 @3xl:text-3xl dark:text-neutral-50">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  {subtitle}
                </p>
              )}
            </div>
          )}

          <div className="space-y-4 border-l-2 border-neutral-200 pl-5 @3xl:pl-6 dark:border-neutral-800">
            {sortedItems.map((item, idx) => (
              <Reveal key={item.id} delayMs={Math.min(idx * 65, 300)}>
                <div className="group relative">
                  <span
                    className={`absolute -left-[27px] top-2 h-3 w-3 rounded-full border-2 border-white transition-transform duration-300 group-hover:scale-125 @3xl:-left-[31px] dark:border-neutral-950 ${accent.swatch}`}
                  />
                  <div
                    className={`p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md @3xl:p-5 ${cardRadius} ${cardCls}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
                        {item.title}
                      </h3>
                      {item.period && (
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${accent.badge}`}
                        >
                          {item.period}
                        </span>
                      )}
                    </div>
                    {item.organization && (
                      <p className={`mt-1 text-xs font-medium ${accent.text}`}>
                        {item.organization}
                      </p>
                    )}
                    {item.description && (
                      <p className="mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <div className={`mt-6 ${alignCentered ? "text-center" : ""}`}>
            <Link
              href="/parcours"
              className={`inline-flex items-center gap-2 border px-4 py-2 text-xs font-semibold transition hover:-translate-y-0.5 ${btnRadius} ${accent.outlineButton}`}
            >
              <span>Voir la frise interactive</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const wrapperHeight =
    maxScroll > 0 ? Math.min(viewportH, 600) + maxScroll : undefined;

  return (
    <div
      ref={wrapperRef}
      id={anchor || "parcours"}
      className={`relative py-6 ${bandCls}`}
      style={wrapperHeight ? { height: `${wrapperHeight}px` } : undefined}
    >
      <div className="sticky top-[10vh] flex h-[min(76vh,560px)] flex-col justify-center overflow-hidden">
        <div className={`mx-auto w-full ${widthClass} px-6`}>
          {/* En-tête + compteur d'étape */}
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              {title && (
                <h2 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-neutral-50">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  {subtitle}
                </p>
              )}
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-baseline gap-1 font-mono text-xs text-neutral-500 dark:text-neutral-400">
                <span className={`text-lg font-bold ${accent.text}`}>
                  {String(activeIndex + 1).padStart(2, "0")}
                </span>
                <span>/ {String(sortedItems.length).padStart(2, "0")}</span>
              </div>
              <Link
                href="/parcours"
                className={`inline-flex items-center gap-2 border px-4 py-2 text-xs font-semibold transition hover:-translate-y-0.5 ${btnRadius} ${accent.outlineButton}`}
              >
                <span>Frise complète</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          {/* Barre de progression horizontale */}
          <div className="relative mb-4 h-[3px] w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
            <div
              className="h-full origin-left rounded-full will-change-transform"
              style={{
                transform: `scaleX(${Math.max(0.05, progress)})`,
                backgroundImage:
                  "linear-gradient(90deg, var(--site-accent-start, #6366f1), var(--site-accent-end, #38bdf8))",
              }}
            />
          </div>

          {/* Rail horizontal avec flou et fondu progressifs discrets tout au bord */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-20 w-14 bg-gradient-to-r from-white/90 via-white/35 to-transparent backdrop-blur-[5px] dark:from-neutral-950/90 dark:via-neutral-950/35"
              style={{
                maskImage:
                  "linear-gradient(to right, black 0%, black 15%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to right, black 0%, black 15%, transparent 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-20 w-14 bg-gradient-to-l from-white/90 via-white/35 to-transparent backdrop-blur-[5px] dark:from-neutral-950/90 dark:via-neutral-950/35"
              style={{
                maskImage:
                  "linear-gradient(to left, black 0%, black 15%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to left, black 0%, black 15%, transparent 100%)",
              }}
            />

            <div
              ref={viewportRef}
              className="w-full overflow-hidden px-5 py-2"
              style={{
                maskImage:
                  "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
              }}
            >
              <div
                ref={trackRef}
                className="flex w-max items-stretch gap-6 will-change-transform"
              >
                {sortedItems.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <article
                      key={item.id}
                      className={`flex w-[370px] shrink-0 flex-col justify-between p-6 transition-all duration-300 ${cardRadius} ${cardCls} ${
                        isActive
                          ? "scale-[1.02] border-indigo-500/40 shadow-xl"
                          : "opacity-80 hover:opacity-100"
                      }`}
                    >
                      <div>
                        <div className="mb-4 flex items-center justify-between gap-3">
                          <span
                            className={`font-mono text-2xl font-extrabold tracking-tight ${
                              isActive
                                ? accent.text
                                : "text-neutral-400 dark:text-neutral-600"
                            }`}
                          >
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          {item.period && (
                            <span
                              className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${accent.badge}`}
                            >
                              {item.period}
                            </span>
                          )}
                        </div>

                        <h3 className="text-lg font-bold leading-snug text-neutral-900 dark:text-neutral-50">
                          {item.title}
                        </h3>

                        {item.organization && (
                          <p className={`mt-1.5 text-xs font-semibold ${accent.text}`}>
                            {item.organization}
                          </p>
                        )}

                        {item.description && (
                          <p className="mt-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="mt-5 flex items-center gap-2 border-t border-neutral-200/80 pt-3 dark:border-neutral-800/80">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isActive ? accent.swatch : "bg-neutral-300 dark:bg-neutral-700"
                          }`}
                        />
                        <span className="text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                          Étape {idx + 1} sur {sortedItems.length}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="mt-3 text-right text-[11px] text-neutral-400 dark:text-neutral-500">
            Fais défiler vers le bas pour parcourir la frise →
          </p>
        </div>
      </div>
    </div>
  );
}
