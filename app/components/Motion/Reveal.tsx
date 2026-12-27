"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  variant?: "up" | "fade" | "scale";
}

/**
 * Révèle progressivement un bloc à son entrée dans le viewport via
 * IntersectionObserver (animations GPU opacity/transform, respecte
 * prefers-reduced-motion).
 */
export default function Reveal({
  children,
  className = "",
  delayMs = 0,
  variant = "up",
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenClass =
    variant === "scale"
      ? "opacity-0 scale-[0.96] blur-[3px]"
      : variant === "fade"
        ? "opacity-0"
        : "opacity-0 translate-y-6 blur-[2px]";

  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${delayMs}ms` : "0ms" }}
      className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,opacity] ${
        visible
          ? "opacity-100 translate-y-0 scale-100 blur-0"
          : hiddenClass
      } ${className}`}
    >
      {children}
    </div>
  );
}
