"use client";

import { useEffect, useRef, useState } from "react";
import { MOTION_SPRING, prefersReducedMotion } from "@/lib/motion";

type CursorMode = "default" | "interactive" | "project" | "hidden";

/**
 * Curseur personnalisé sobre et précis (point central + anneau fluide).
 * - Désactivé automatiquement sur tactile / mobile et avec prefers-reduced-motion.
 * - Ne masque le curseur natif (`custom-cursor-active`) qu'après le montage
 *   client et le premier mouvement de souris (aucun risque de curseur invisible).
 * - Reprend le curseur natif sur les champs de saisie (input / textarea / select).
 */
export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [mode, setMode] = useState<CursorMode>("hidden");
  const [pressed, setPressed] = useState(false);

  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const visibleRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (prefersReducedMotion()) return;

    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!pointerQuery.matches) return;

    let rafId = 0;
    let targetX = -100;
    let targetY = -100;
    let dotX = -100;
    let dotY = -100;
    let ringX = -100;
    let ringY = -100;

    function resolveMode(target: EventTarget | null): CursorMode {
      if (!(target instanceof Element)) return "default";
      if (target.closest("input, textarea, select, [contenteditable='true']")) {
        return "hidden";
      }
      if (target.closest("[data-cursor='project']")) {
        return "project";
      }
      if (
        target.closest(
          "a, button, [role='button'], summary, label[for], [data-cursor='interactive']"
        )
      ) {
        return "interactive";
      }
      return "default";
    }

    function activateCursor() {
      if (visibleRef.current) return;
      visibleRef.current = true;
      setEnabled(true);
      document.documentElement.classList.add("custom-cursor-active");
    }

    function loop() {
      dotX += (targetX - dotX) * MOTION_SPRING.cursorDot;
      dotY += (targetY - dotY) * MOTION_SPRING.cursorDot;
      ringX += (targetX - ringX) * MOTION_SPRING.cursorRing;
      ringY += (targetY - ringY) * MOTION_SPRING.cursorRing;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(loop);
    }

    function onMouseMove(e: MouseEvent) {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visibleRef.current) {
        dotX = e.clientX;
        dotY = e.clientY;
        ringX = e.clientX;
        ringY = e.clientY;
        activateCursor();
      }
      setMode(resolveMode(e.target));
    }

    function onMouseDown() {
      setPressed(true);
    }

    function onMouseUp() {
      setPressed(false);
    }

    function onMouseLeave() {
      setMode("hidden");
    }

    function onBeforePrint() {
      setPrinting(true);
      document.documentElement.classList.remove("custom-cursor-active");
    }

    function onAfterPrint() {
      setPrinting(false);
      if (visibleRef.current) {
        document.documentElement.classList.add("custom-cursor-active");
      }
    }

    const printQuery = window.matchMedia("print");
    function onPrintMediaChange(e: MediaQueryListEvent) {
      if (e.matches) onBeforePrint();
      else onAfterPrint();
    }

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("mouseup", onMouseUp, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("beforeprint", onBeforePrint);
    window.addEventListener("afterprint", onAfterPrint);
    printQuery.addEventListener("change", onPrintMediaChange);
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("beforeprint", onBeforePrint);
      window.removeEventListener("afterprint", onAfterPrint);
      printQuery.removeEventListener("change", onPrintMediaChange);
      document.documentElement.classList.remove("custom-cursor-active");
    };
  }, []);

  if (!enabled || printing) return null;

  const isHidden = mode === "hidden";
  const isInteractive = mode === "interactive";
  const isProject = mode === "project";

  return (
    <div
      aria-hidden="true"
      data-custom-cursor="true"
      className="pointer-events-none fixed inset-0 z-[100] overflow-hidden print:hidden"
    >
      {/* Anneau / halo externe fluide */}
      <div
        ref={ringRef}
        className="fixed left-0 top-0 will-change-transform"
        style={{ opacity: isHidden ? 0 : 1, transition: "opacity 160ms ease" }}
      >
        <div
          className="flex items-center justify-center rounded-full transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            width: isProject ? 62 : isInteractive ? 46 : 32,
            height: isProject ? 62 : isInteractive ? 46 : 32,
            border: isProject
              ? "1.5px solid var(--site-accent-start, #6366f1)"
              : isInteractive
                ? "1.5px solid var(--site-accent-start, #6366f1)"
                : "1.5px solid color-mix(in srgb, var(--site-accent-start, #6366f1) 60%, transparent)",
            backgroundColor: isProject
              ? "color-mix(in srgb, var(--site-accent-start, #6366f1) 20%, transparent)"
              : isInteractive
                ? "color-mix(in srgb, var(--site-accent-start, #6366f1) 12%, transparent)"
                : "transparent",
            backdropFilter: isProject ? "blur(3px)" : "none",
            transform: `scale(${pressed ? 0.84 : 1})`,
          }}
        >
          {isProject && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-900 dark:text-white">
              Voir
            </span>
          )}
        </div>
      </div>

      {/* Point central précis */}
      <div
        ref={dotRef}
        className="fixed left-0 top-0 will-change-transform"
        style={{
          opacity: isHidden || isProject ? 0 : 1,
          transition: "opacity 120ms ease",
        }}
      >
        <div
          className="rounded-full transition-transform duration-150 ease-out"
          style={{
            width: isInteractive ? 5 : 6,
            height: isInteractive ? 5 : 6,
            backgroundImage:
              "linear-gradient(135deg, var(--site-accent-start, #6366f1), var(--site-accent-end, #38bdf8))",
            boxShadow: "0 0 8px var(--site-accent-start, #6366f1)",
            transform: `scale(${pressed ? 1.5 : 1})`,
          }}
        />
      </div>
    </div>
  );
}
