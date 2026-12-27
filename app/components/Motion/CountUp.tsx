"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Anime progressivement une statistique numérique (ex. "10+", "100%", "3 ans")
 * lorsqu'elle entre dans le viewport, en respectant prefers-reduced-motion.
 */
export default function CountUp({
  value,
  durationMs = 1100,
  className = "",
}: {
  value: string;
  durationMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const match = value.match(/^([^\d-]*)(-?\d+(?:[.,]\d+)?)(.*)$/);
    if (!match) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const prefix = match[1];
    const numStr = match[2];
    const suffix = match[3];
    const target = Number(numStr.replace(",", "."));
    const decimals = (numStr.split(/[.,]/)[1] ?? "").length;
    const usesComma = numStr.includes(",");

    let started = false;
    let rafId = 0;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started) return;
        started = true;
        observer.disconnect();

        const startTime = performance.now();
        function tick(now: number) {
          const t = Math.min(1, (now - startTime) / durationMs);
          // Ease-out quartic pour un atterrissage ultra fluide
          const eased = 1 - Math.pow(1 - t, 4);
          const current = target * eased;
          const formatted = current
            .toFixed(decimals)
            .replace(".", usesComma ? "," : ".");
          setDisplay(`${prefix}${t >= 1 ? numStr : formatted}${suffix}`);
          if (t < 1) {
            rafId = requestAnimationFrame(tick);
          }
        }
        rafId = requestAnimationFrame(tick);
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [value, durationMs]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}
