"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  tilt?: boolean;
  cursor?: "project" | "interactive";
}

/**
 * Carte interactive dotée d'une lueur douce qui suit le curseur (--mx / --my)
 * et d'un très léger effet de perspective 3D (desktop uniquement).
 */
export default function SpotlightCard({
  children,
  className = "",
  tilt = true,
  cursor,
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);

    if (tilt) {
      const rx = ((y / rect.height) - 0.5) * -3.5;
      const ry = ((x / rect.width) - 0.5) * 3.5;
      el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
    }
  }

  function handleMouseLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.removeProperty("--mx");
    el.style.removeProperty("--my");
    if (tilt) {
      el.style.transform = "";
    }
  }

  return (
    <div
      ref={ref}
      data-cursor={cursor}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`spotlight-card will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}
