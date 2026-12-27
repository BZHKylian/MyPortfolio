"use client";

import { useEffect, useState } from "react";

/**
 * Fine barre de progression de lecture collée en haut de l'écran,
 * colorée dynamiquement avec le dégradé d'accent du thème actif.
 */
export default function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    function update() {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
      } else {
        setProgress(Math.min(1, Math.max(0, scrollTop / docHeight)));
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
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[2.5px] bg-transparent print:hidden"
    >
      <div
        className="h-full origin-left transition-transform duration-75 ease-out will-change-transform"
        style={{
          transform: `scaleX(${progress})`,
          backgroundImage:
            "linear-gradient(90deg, var(--site-accent-start, #6366f1), var(--site-accent-end, #38bdf8))",
          boxShadow: "0 0 10px var(--site-accent-start, #6366f1)",
        }}
      />
    </div>
  );
}
