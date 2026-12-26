"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import ThemeLogo from "@/app/components/Theme/ThemeLogo";

type ErrorCard3DProps = {
  isAccessDenied: boolean;
  errorCode: string;
};

export default function ErrorCard3D({
  isAccessDenied,
  errorCode,
}: ErrorCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState(
    "perspective(1000px) rotateX(0deg) rotateY(0deg)"
  );
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -8;
    const rotateY = ((x - centerX) / centerX) * 8;

    setTransform(
      `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`
    );
    setGlare({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
      opacity: 0.14,
    });
  };

  const handleMouseLeave = () => {
    setTransform("perspective(1000px) rotateX(0deg) rotateY(0deg)");
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transform, transformStyle: "preserve-3d" }}
      className="relative w-full max-w-lg rounded-2xl border border-zinc-800/90 bg-zinc-950/90 p-8 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-transform duration-200 ease-out"
    >
      {/* Reflet dynamique suivant le curseur */}
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
        style={{
          opacity: glare.opacity,
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(244, 63, 94, 0.45), transparent 65%)`,
        }}
      />

      {/* Liseré supérieur rouge */}
      <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-rose-500/70 to-transparent" />

      {/* Élément flottant en profondeur 3D (translateZ) */}
      <div style={{ transform: "translateZ(35px)" }} className="space-y-6">
        <ThemeLogo className="h-10 w-10 object-contain" />
        {/* En-tête statut */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-500 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-500" />
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-rose-400">
              {isAccessDenied ? "HTTP 403 // REJETÉ" : "AUTH // INCIDENT"}
            </span>
          </div>

          <span className="rounded border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[11px] text-zinc-400">
            {errorCode}
          </span>
        </div>

        {/* Bloc visuel central : cadenas géométrique en relief */}
        <div className="flex items-start gap-4">
          <div
            style={{ transform: "translateZ(20px)" }}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 shadow-inner"
          >
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
              />
            </svg>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
              {isAccessDenied
                ? "Identifiant non habilité."
                : "Échec de vérification."}
            </h1>
            <p className="text-sm leading-relaxed text-zinc-400">
              {isAccessDenied
                ? "Cet espace est strictement verrouillé sur une liste blanche Discord. Cette tentative d'accès vient d'être enregistrée."
                : "La session OAuth n'a pas pu être validée par le serveur d'authentification."}
            </p>
          </div>
        </div>

        {/* Encart journalisation façon console */}
        <div className="rounded-lg border border-zinc-800/80 bg-black/60 p-3.5 font-mono text-xs text-zinc-400">
          <div className="flex items-center justify-between text-[11px] text-zinc-500">
            <span>AUDIT_TRAIL</span>
            <span className="text-emerald-400/90">LOGGED</span>
          </div>
          <p className="mt-1.5 truncate text-zinc-300">
            <span className="text-rose-400">&gt;</span> discord_id non reconnu — accès bloqué.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-white active:scale-[0.98]"
          >
            <span>Changer de compte</span>
            <span className="transition-transform group-hover:translate-x-0.5">
              →
            </span>
          </Link>

          <a
            href={
              process.env.NODE_ENV === "production"
                ? "https://kylianhouedec.fr"
                : "http://localhost:3000"
            }
            className="text-xs font-medium text-zinc-500 transition hover:text-zinc-300"
          >
            Quitter la zone admin
          </a>
        </div>
      </div>
    </div>
  );
}