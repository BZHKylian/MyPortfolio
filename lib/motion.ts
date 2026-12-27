/**
 * Constantes de motion centralisées pour garder un rythme cohérent
 * sur l'ensemble du portfolio (accueil, projets, parcours, curseur).
 */
export const MOTION_EASE = {
  outExpo: "cubic-bezier(0.22, 1, 0.36, 1)",
  smooth: "cubic-bezier(0.4, 0, 0.2, 1)",
  springCss: "cubic-bezier(0.34, 1.56, 0.64, 1)",
} as const;

export const MOTION_DURATION = {
  fast: 180,
  normal: 320,
  reveal: 680,
  hero: 760,
} as const;

export const MOTION_SPRING = {
  cursorRing: 0.16,
  cursorDot: 0.55,
  magnetic: 0.22,
} as const;

export function getStaggerDelay(index: number, stepMs = 55, maxMs = 360): number {
  return Math.min(index * stepMs, maxMs);
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
