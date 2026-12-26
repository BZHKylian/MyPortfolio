"use client";

import { useEffect, useState } from "react";
import ThemeLogo from "@/app/components/Theme/ThemeLogo";

const LOADING_PHRASES = [
  "Je négocie avec MongoDB pour qu'il rende les données...",
  "Centrage d'une div en cours, merci de ne pas paniquer.",
  "Vérification que personne n'a fait de git push --force...",
  "Préparation du café virtuel pour le serveur...",
  "Je cherche le point-virgule manquant (il est sûrement tout en bas).",
  "Démarrage des hamsters dans le conteneur Docker...",
  "Compilation de l'humour et de quelques lignes de TypeScript.",
  "Promis, sur ma machine ça charge en 0,2 seconde !",
  "Polissage des pixels pour que ce soit tout propre...",
  "Chasse aux bugs furtifs sous le tapis...",
  "Négociation de la paix entre CSS et les écrans mobiles.",
  "Mise en orbite des projets et des compétences...",
  "Le serveur réfléchit intensément. Enfin, il fait semblant.",
  "Suppression discrète des console.log('test2_final_v3')...",
  "Chargement des bonnes idées et des choix techniques assumés.",
  "Un peu de patience, les électrons font la queue au feu rouge.",
  "Réassemblage des briques de l'architecture sans perdre de vis.",
  "Vérification que la prod ne brûle pas... c'est bon, ça va !",
] as const;

const ROTATION_MS = 6000;

/**
 * Écran d'attente global affichant le logo et une phrase humoristique renouvelée
 * toutes les 6 secondes. Démarre toujours sur l'index 0 pour éviter tout écart SSR/client.
 */
export default function LoadingScreen({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let swapTimeout: ReturnType<typeof setTimeout> | undefined;
    const interval = setInterval(() => {
      setVisible(false);
      swapTimeout = setTimeout(() => {
        setIndex((prev) => {
          if (LOADING_PHRASES.length <= 1) return 0;
          let next = Math.floor(Math.random() * LOADING_PHRASES.length);
          if (next === prev) {
            next = (prev + 1) % LOADING_PHRASES.length;
          }
          return next;
        });
        setVisible(true);
      }, 260);
    }, ROTATION_MS);

    return () => {
      clearInterval(interval);
      if (swapTimeout) clearTimeout(swapTimeout);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden bg-white px-6 text-center text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100 ${
        compact ? "min-h-[60vh]" : "min-h-screen"
      }`}
    >
      {/* Halo ambiant discret */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/15 blur-3xl dark:bg-indigo-500/20" />
      </div>

      <div className="relative z-10 flex max-w-md flex-col items-center gap-6">
        {/* Logo + anneau de chargement */}
        <div className="relative flex h-28 w-28 items-center justify-center">
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-neutral-200 border-t-indigo-500 [animation-duration:1.4s] dark:border-neutral-800 dark:border-t-indigo-400" />
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-neutral-200 bg-white p-3 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
            <ThemeLogo className="h-full w-full animate-pulse object-contain [animation-duration:2.4s]" />
          </div>
        </div>

        {/* Texte principal */}
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
            Chargement en cours
          </p>
          <p
            className={`min-h-[3rem] text-sm font-medium leading-relaxed text-neutral-700 transition-all duration-300 sm:text-base dark:text-neutral-200 ${
              visible
                ? "translate-y-0 opacity-100"
                : "translate-y-1 opacity-0"
            }`}
          >
            {LOADING_PHRASES[index]}
          </p>
        </div>

        {/* Points animés */}
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-500 [animation-delay:-0.3s]" />
          <span className="h-2 w-2 animate-bounce rounded-full bg-violet-500 [animation-delay:-0.15s]" />
          <span className="h-2 w-2 animate-bounce rounded-full bg-sky-500" />
        </div>
      </div>
    </div>
  );
}
