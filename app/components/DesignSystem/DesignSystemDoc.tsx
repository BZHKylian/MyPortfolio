"use client";

import { useState } from "react";
import Link from "next/link";
import {
  getHomeAccent,
  HOME_ACCENT_OPTIONS,
  type HomeAccentId,
  type HomeThemeConfig,
} from "@/lib/home-config";
import { CV_ACCENT_HEX } from "@/lib/cv-config";
import { MOTION_DURATION, MOTION_EASE, MOTION_SPRING } from "@/lib/motion";
import SpotlightCard from "@/app/components/Motion/SpotlightCard";
import MagneticButton from "@/app/components/Motion/MagneticButton";
import ThemeLogo from "@/app/components/Theme/ThemeLogo";

const TOC_ITEMS = [
  { id: "identite", label: "A. Identité visuelle" },
  { id: "couleurs", label: "B. Palette de couleurs" },
  { id: "typographie", label: "C. Typographie" },
  { id: "espacements", label: "D. Espacements & grilles" },
  { id: "composants", label: "E. Composants UI" },
  { id: "iconographie", label: "F. Iconographie & motifs" },
  { id: "animations", label: "G. Animations & interactions" },
  { id: "responsive", label: "H. Responsive Design" },
  { id: "applications", label: "I. Applications écosystème" },
  { id: "regles", label: "J. À faire / À éviter" },
] as const;

const NEUTRAL_TOKENS = [
  {
    name: "Background (Clair)",
    hex: "#FFFFFF",
    rgb: "255, 255, 255",
    token: "--background",
    usage: "Fond principal du site public en mode clair",
  },
  {
    name: "Background (Sombre)",
    hex: "#09090B",
    rgb: "9, 9, 11",
    token: "--background (.dark)",
    usage: "Fond principal du portfolio, admin, en-tête CV, bannière LinkedIn & signature mail",
  },
  {
    name: "Surface (Clair)",
    hex: "#FAFAFA",
    rgb: "250, 250, 250",
    token: "neutral-50 / zinc-50",
    usage: "Cartes discrètes, colonnes CV, fonds de badges et pied de page",
  },
  {
    name: "Surface (Sombre)",
    hex: "#18181B",
    rgb: "24, 24, 27",
    token: "zinc-900 / neutral-900",
    usage: "Surfaces de cartes, formulaires, modales et barre latérale",
  },
  {
    name: "Bordure (Clair)",
    hex: "#E4E4E7",
    rgb: "228, 228, 231",
    token: "neutral-200 / zinc-200",
    usage: "Séparateurs fins, contours de cartes et champs de formulaire",
  },
  {
    name: "Bordure (Sombre)",
    hex: "#27272A",
    rgb: "39, 39, 42",
    token: "zinc-800 / neutral-800",
    usage: "Contours discrets sur fond sombre",
  },
  {
    name: "Texte principal (Clair)",
    hex: "#171717",
    rgb: "23, 23, 23",
    token: "--foreground",
    usage: "Titres et contenu courant en mode clair",
  },
  {
    name: "Texte principal (Sombre)",
    hex: "#F4F4F5",
    rgb: "244, 244, 245",
    token: "--foreground (.dark)",
    usage: "Titres et contenu courant en mode sombre",
  },
  {
    name: "Texte secondaire",
    hex: "#52525B",
    rgb: "82, 82, 91",
    token: "zinc-600 / neutral-600",
    usage: "Descriptions, métadonnées et sous-titres",
  },
];

const STATE_TOKENS = [
  {
    label: "Succès",
    hex: "#10B981",
    soft: "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300",
    usage: "Confirmation d'envoi, statut publié, SMTP configuré",
  },
  {
    label: "Erreur / Danger",
    hex: "#F43F5E",
    soft: "bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300",
    usage: "Erreurs de validation, actions de suppression",
  },
  {
    label: "Avertissement",
    hex: "#F59E0B",
    soft: "bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-300",
    usage: "Mode maintenance, brouillons, éléments à compléter",
  },
  {
    label: "Information",
    hex: "#6366F1",
    soft: "bg-indigo-500/10 border-indigo-500/30 text-indigo-700 dark:text-indigo-300",
    usage: "Badges contextuels, infos techniques, filtres actifs",
  },
];

const SPACING_SCALE = [
  { label: "xs", px: "8px", cls: "gap-2 / p-2", usage: "Entre icône et libellé, puces" },
  { label: "sm", px: "12px", cls: "gap-3 / p-3", usage: "Champs de formulaire, badges" },
  { label: "md", px: "16px", cls: "gap-4 / p-4", usage: "Grilles mobiles, cartes compactes" },
  { label: "lg", px: "24px", cls: "gap-6 / p-6", usage: "Cartes bureau, blocs éditoriaux" },
  { label: "xl", px: "32px", cls: "gap-8 / p-8", usage: "Séparation entre sections" },
  { label: "2xl", px: "48px–64px", cls: "py-12 / py-16", usage: "Rythme vertical des sections" },
];

const BREAKPOINTS = [
  { name: "Mobile", width: "< 640px", grid: "1 colonne", note: "Navigation drawer, frise verticale forcée" },
  { name: "Tablette (sm / md)", width: "640px – 1023px", grid: "2 colonnes", note: "Grilles projets/compétences en 2 colonnes" },
  { name: "Desktop (lg)", width: "1024px – 1279px", grid: "3 colonnes", note: "Sidebar admin fixe (288px), frise horizontale sticky" },
  { name: "Grand écran (xl / 2xl)", width: "≥ 1280px", grid: "3 à 4 colonnes", note: "Conteneurs max-w-6xl / max-w-7xl centrés" },
];

function hexToRgb(hex: string): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

export default function DesignSystemDoc({
  theme,
}: {
  theme: HomeThemeConfig;
}) {
  const activeAccentId: HomeAccentId = theme.accentColor;
  const activeAccent = getHomeAccent(activeAccentId);
  const activePalette = CV_ACCENT_HEX[activeAccentId];
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [demoSwitch, setDemoSwitch] = useState(true);
  const [demoCheck, setDemoCheck] = useState(true);
  const [demoTab, setDemoTab] = useState<"a" | "b">("a");

  async function copyHex(hex: string) {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex(null), 1500);
    } catch {
      // ignore
    }
  }

  return (
    <div className="animate-page-in grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
      {/* Navigation latérale sticky par ancres */}
      <aside className="hidden lg:block">
        <nav className="sticky top-24 space-y-1 rounded-2xl border border-neutral-200 bg-white/85 p-3 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-900/60">
          <p className="px-2.5 pb-2 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Sommaire
          </p>
          {TOC_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="block rounded-lg px-2.5 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800/80 dark:hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </aside>

      {/* Contenu principal de la charte */}
      <div className="min-w-0 space-y-14">
        {/* En-tête éditorial */}
        <header className="space-y-4 border-b border-neutral-200 pb-8 dark:border-neutral-800">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${activeAccent.badge}`}
            >
              Documentation Design System
            </span>
            <span className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 font-mono text-[11px] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
              Accent actif : {activeAccentId}
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl dark:text-white">
            Charte graphique &amp;{" "}
            <span className={activeAccent.gradientText}>Design System</span>
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-neutral-600 sm:text-base dark:text-neutral-400">
            Référence officielle extraite directement du code source de{" "}
            <strong>kylianhouedec.fr</strong> : tokens CSS, palettes clair /
            sombre, typographies Geist, composants UI, animations et règles de
            déclinaison sur le CV, la signature e-mail, la bannière LinkedIn et
            le panneau d&apos;administration.
          </p>
        </header>

        {/* A. Identité visuelle */}
        <section id="identite" className="scroll-mt-24 space-y-4">
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            A. Identité visuelle
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex items-center gap-5 rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900/60">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-800 dark:bg-neutral-950">
                <ThemeLogo className="h-full w-full object-contain" />
              </div>
              <div>
                <p className="text-lg font-extrabold text-neutral-900 dark:text-white">
                  Kylian Houedec
                </p>
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  Développeur Fullstack · Architecture Web
                </p>
                <p className="mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
                  Variantes automatiques <code>logo_light.png</code> et{" "}
                  <code>logo_dark.png</code> sans flash d&apos;hydratation.
                </p>
              </div>
            </div>

            <div className="space-y-2 rounded-2xl border border-neutral-200 bg-white p-6 text-xs leading-relaxed text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-300">
              <p className="font-semibold text-neutral-900 dark:text-white">
                Principes directeurs
              </p>
              <ul className="list-disc space-y-1 pl-4">
                <li>
                  <strong>Esthétique tech sobre</strong> : fonds neutres
                  (`#09090B` / `#FFFFFF`), grille subtile en arrière-plan et
                  accent unique paramétrable.
                </li>
                <li>
                  <strong>Lisibilité avant tout</strong> : contrastes forts
                  dans les deux thèmes, typographie sans-serif géométrique
                  (Geist) et monospace (Geist Mono).
                </li>
                <li>
                  <strong>Cohérence multi-supports</strong> : même vocabulaire
                  de grille sombre et nom en dégradé entre Hero, CV, signature
                  mail et bannière LinkedIn.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* B. Palette de couleurs */}
        <section id="couleurs" className="scroll-mt-24 space-y-6">
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            B. Palette de couleurs
          </h2>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Couleurs neutres (fond, surface, bordure, texte)
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {NEUTRAL_TOKENS.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => copyHex(c.hex)}
                  className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-white p-3 text-left transition hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900/60 dark:hover:border-neutral-600"
                >
                  <span
                    className="h-11 w-11 shrink-0 rounded-lg border border-neutral-300 dark:border-neutral-700"
                    style={{ backgroundColor: c.hex }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-bold text-neutral-900 dark:text-white">
                        {c.name}
                      </p>
                      <span className="shrink-0 font-mono text-[10px] text-neutral-500">
                        {copiedHex === c.hex ? "Copié ✓" : c.hex}
                      </span>
                    </div>
                    <p className="font-mono text-[10px] text-neutral-500">
                      RGB({c.rgb}) · {c.token}
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-neutral-600 dark:text-neutral-400">
                      {c.usage}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Palettes d&apos;accentuation disponibles ({HOME_ACCENT_OPTIONS.length})
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {HOME_ACCENT_OPTIONS.map((opt) => {
                const hex = CV_ACCENT_HEX[opt.id];
                const isCurrent = opt.id === activeAccentId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => copyHex(hex.primary)}
                    className={`rounded-xl border bg-white p-3 text-left transition dark:bg-neutral-900/60 ${
                      isCurrent
                        ? "border-indigo-500 ring-2 ring-indigo-500/20"
                        : "border-neutral-200 hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
                    }`}
                  >
                    <div
                      className="mb-2.5 h-10 w-full rounded-lg"
                      style={{
                        backgroundImage: `linear-gradient(90deg, ${hex.primary}, ${hex.gradEnd})`,
                      }}
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-neutral-900 dark:text-white">
                        {opt.label}
                        {isCurrent ? " (actif)" : ""}
                      </span>
                      <span className="font-mono text-[10px] text-neutral-500">
                        {copiedHex === hex.primary ? "Copié ✓" : hex.primary}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-[10px] text-neutral-500">
                      Fin : {hex.gradEnd} · RGB({hexToRgb(hex.primary)})
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Couleurs d&apos;état
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {STATE_TOKENS.map((s) => (
                <div
                  key={s.label}
                  className={`rounded-xl border p-3.5 text-xs ${s.soft}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="font-bold">{s.label}</strong>
                    <span className="font-mono text-[10px]">{s.hex}</span>
                  </div>
                  <p className="mt-1 opacity-90">{s.usage}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* C. Typographie */}
        <section id="typographie" className="scroll-mt-24 space-y-5">
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            C. Typographie
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/60">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                Police principale · --font-geist-sans
              </p>
              <p className="mt-2 text-2xl font-bold text-neutral-900 dark:text-white">
                Geist Sans
              </p>
              <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                Graisses 400 (Regular), 500 (Medium), 600 (Semibold), 700
                (Bold), 800 (Extrabold). Utilisée pour les titres, paragraphes,
                boutons et navigation.
              </p>
            </div>
            <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/60">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                Police technique · --font-geist-mono
              </p>
              <p className="mt-2 font-mono text-2xl font-bold text-neutral-900 dark:text-white">
                Geist Mono
              </p>
              <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                Utilisée pour les extraits de code, dates, numéros d&apos;étapes
                (`01 / 04`), variables de templates (`{"{{name}}"}`) et codes
                HEX.
              </p>
            </div>
          </div>

          <div className="divide-y divide-neutral-200 overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-900/60">
            {[
              { role: "Display / Hero", spec: "48–60px · 800 · tight", cls: "text-4xl font-extrabold tracking-tight", sample: "Kylian Houedec" },
              { role: "H1", spec: "30–36px · 800 · tight", cls: "text-3xl font-extrabold tracking-tight", sample: "Mes projets & études de cas" },
              { role: "H2", spec: "20–24px · 700 · tight", cls: "text-xl font-bold tracking-tight", sample: "Compétences & savoir-faire" },
              { role: "H3", spec: "16–18px · 600", cls: "text-base font-semibold", sample: "Architecture & choix techniques" },
              { role: "Corps (Body)", spec: "14px · 400 · 1.6", cls: "text-sm leading-relaxed", sample: "Je conçois des applications web modernes, rapides et maintenables." },
              { role: "Secondaire", spec: "12px · 400 · 1.5", cls: "text-xs text-neutral-600 dark:text-neutral-400", sample: "Métadonnées, descriptions courtes de cartes et aides contextuelles." },
              { role: "Label / Micro", spec: "10–11px · 600 · uppercase", cls: "text-[11px] font-semibold uppercase tracking-wider text-neutral-500", sample: "Catégorie · Étape 01" },
            ].map((row) => (
              <div
                key={row.role}
                className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="shrink-0 sm:w-48">
                  <p className="text-xs font-bold text-neutral-900 dark:text-white">
                    {row.role}
                  </p>
                  <p className="font-mono text-[10px] text-neutral-500">
                    {row.spec}
                  </p>
                </div>
                <p className={`min-w-0 flex-1 text-neutral-900 dark:text-neutral-100 ${row.cls}`}>
                  {row.sample}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* D. Espacements & grilles */}
        <section id="espacements" className="scroll-mt-24 space-y-4">
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            D. Espacements, rayons &amp; grilles
          </h2>

          <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900/60">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-[10px] uppercase tracking-wider text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950">
                <tr>
                  <th className="px-4 py-2.5">Échelle</th>
                  <th className="px-4 py-2.5">Valeur</th>
                  <th className="px-4 py-2.5">Aperçu</th>
                  <th className="px-4 py-2.5">Classes</th>
                  <th className="px-4 py-2.5">Utilisation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {SPACING_SCALE.map((s) => (
                  <tr key={s.label}>
                    <td className="px-4 py-2.5 font-mono font-bold text-neutral-900 dark:text-white">
                      {s.label}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-neutral-600 dark:text-neutral-400">
                      {s.px}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className="inline-block h-2.5 rounded-full"
                        style={{
                          width: s.label === "xs" ? 16 : s.label === "sm" ? 24 : s.label === "md" ? 36 : s.label === "lg" ? 52 : s.label === "xl" ? 72 : 96,
                          backgroundColor: activePalette.primary,
                        }}
                      />
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-neutral-500">
                      {s.cls}
                    </td>
                    <td className="px-4 py-2.5 text-neutral-600 dark:text-neutral-400">
                      {s.usage}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* E. Composants UI */}
        <section id="composants" className="scroll-mt-24 space-y-5">
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            E. Composants UI
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/60">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                Boutons &amp; états
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <MagneticButton>
                  <button
                    type="button"
                    className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${activeAccent.button}`}
                  >
                    Primaire (Magnétique)
                  </button>
                </MagneticButton>
                <button
                  type="button"
                  className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${activeAccent.outlineButton}`}
                >
                  Secondaire
                </button>
                <button
                  type="button"
                  disabled
                  className={`rounded-xl px-4 py-2 text-xs font-semibold opacity-45 ${activeAccent.button}`}
                >
                  Désactivé
                </button>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/60">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                Badges &amp; onglets
              </p>
              <div className="flex flex-wrap gap-2">
                <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${activeAccent.badge}`}>
                  Accent actif
                </span>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  Publié
                </span>
                <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                  Brouillon
                </span>
              </div>
              <div className="inline-flex rounded-xl border border-neutral-200 bg-neutral-100 p-1 dark:border-neutral-800 dark:bg-neutral-950">
                {(["a", "b"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setDemoTab(t)}
                    className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                      demoTab === t
                        ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-white"
                        : "text-neutral-500 dark:text-neutral-400"
                    }`}
                  >
                    {t === "a" ? "Onglet actif" : "Onglet B"}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/60">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                Champs &amp; contrôles
              </p>
              <input
                type="text"
                placeholder="Input texte (retour curseur natif)..."
                className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-xs text-neutral-900 placeholder-neutral-400 focus:border-indigo-500 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
              />
              <div className="flex flex-wrap items-center gap-5 text-xs text-neutral-700 dark:text-neutral-300">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={demoCheck}
                    onChange={(e) => setDemoCheck(e.target.checked)}
                    className="h-4 w-4 accent-indigo-600"
                  />
                  <span>Checkbox</span>
                </label>
                <button
                  type="button"
                  onClick={() => setDemoSwitch((v) => !v)}
                  className="inline-flex items-center gap-2"
                >
                  <span
                    className={`flex h-5 w-9 items-center rounded-full p-0.5 transition ${
                      demoSwitch ? "bg-indigo-600" : "bg-neutral-300 dark:bg-neutral-700"
                    }`}
                  >
                    <span
                      className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
                        demoSwitch ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </span>
                  <span>Switch</span>
                </button>
              </div>
            </div>

            <SpotlightCard
              cursor="project"
              className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/60"
            >
              <div className="relative z-10 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  Carte Spotlight (survoler)
                </p>
                <p className="text-sm font-bold text-neutral-900 dark:text-white">
                  Lueur radiale + tilt 3D discret
                </p>
                <p className="text-xs text-neutral-600 dark:text-neutral-400">
                  Déclenche l&apos;état « Voir » sur le curseur personnalisé
                  bureau grâce à <code>data-cursor=&quot;project&quot;</code>.
                </p>
              </div>
            </SpotlightCard>
          </div>
        </section>

        {/* F. Iconographie & motifs */}
        <section id="iconographie" className="scroll-mt-24 space-y-4">
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            F. Iconographie &amp; motifs graphiques
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="relative h-32 overflow-hidden rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#09090b]">
              <div className="bg-site-grid pointer-events-none absolute inset-0 opacity-80" />
              <span className="relative z-10 rounded-lg border border-neutral-200 bg-white/90 px-2.5 py-1 font-mono text-[11px] font-semibold text-neutral-800 dark:border-neutral-800 dark:bg-neutral-900/90 dark:text-neutral-200">
                .bg-site-grid (36px × 36px)
              </span>
            </div>
            <div className="relative h-32 overflow-hidden rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#09090b]">
              <div className="bg-site-dots pointer-events-none absolute inset-0 opacity-80" />
              <span className="relative z-10 rounded-lg border border-neutral-200 bg-white/90 px-2.5 py-1 font-mono text-[11px] font-semibold text-neutral-800 dark:border-neutral-800 dark:bg-neutral-900/90 dark:text-neutral-200">
                .bg-site-dots (22px × 22px)
              </span>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
            Zéro émoji décoratif dans l&apos;interface : uniquement des icônes
            SVG géométriques minimalistes (14–20px, <code>currentColor</code>)
            et des images AVIF/WebP avec variantes <code>light/dark</code> et
            fallback automatique sur le logo du portfolio.
          </p>
        </section>

        {/* G. Animations & interactions */}
        <section id="animations" className="scroll-mt-24 space-y-4">
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            G. Animations &amp; interactions
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900/60">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-[10px] uppercase tracking-wider text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950">
                <tr>
                  <th className="px-4 py-2.5">Animation</th>
                  <th className="px-4 py-2.5">Durée / Ressort</th>
                  <th className="px-4 py-2.5">Easing</th>
                  <th className="px-4 py-2.5">Déclencheur</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-neutral-900 dark:text-white">Reveal (Scroll)</td>
                  <td className="px-4 py-2.5 font-mono">{MOTION_DURATION.reveal}ms</td>
                  <td className="px-4 py-2.5 font-mono text-[11px]">{MOTION_EASE.outExpo}</td>
                  <td className="px-4 py-2.5 text-neutral-600 dark:text-neutral-400">IntersectionObserver (once)</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-neutral-900 dark:text-white">CustomCursor</td>
                  <td className="px-4 py-2.5 font-mono">dot {MOTION_SPRING.cursorDot} / ring {MOTION_SPRING.cursorRing}</td>
                  <td className="px-4 py-2.5 font-mono text-[11px]">rAF spring lerp</td>
                  <td className="px-4 py-2.5 text-neutral-600 dark:text-neutral-400">Souris desktop uniquement</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-neutral-900 dark:text-white">MagneticButton</td>
                  <td className="px-4 py-2.5 font-mono">{MOTION_DURATION.fast}ms</td>
                  <td className="px-4 py-2.5 font-mono text-[11px]">{MOTION_EASE.outExpo}</td>
                  <td className="px-4 py-2.5 text-neutral-600 dark:text-neutral-400">Survol CTA principal</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-neutral-900 dark:text-white">Frise horizontale</td>
                  <td className="px-4 py-2.5 font-mono">Temps réel</td>
                  <td className="px-4 py-2.5 font-mono text-[11px]">translate3d + sticky</td>
                  <td className="px-4 py-2.5 text-neutral-600 dark:text-neutral-400">Scroll vertical desktop</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Toutes les animations respectent automatiquement{" "}
            <code>prefers-reduced-motion: reduce</code>.
          </p>
        </section>

        {/* H. Responsive Design */}
        <section id="responsive" className="scroll-mt-24 space-y-4">
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            H. Responsive Design
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900/60">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-[10px] uppercase tracking-wider text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950">
                <tr>
                  <th className="px-4 py-2.5">Format</th>
                  <th className="px-4 py-2.5">Largeur</th>
                  <th className="px-4 py-2.5">Grille</th>
                  <th className="px-4 py-2.5">Comportement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {BREAKPOINTS.map((bp) => (
                  <tr key={bp.name}>
                    <td className="px-4 py-2.5 font-semibold text-neutral-900 dark:text-white">{bp.name}</td>
                    <td className="px-4 py-2.5 font-mono text-neutral-600 dark:text-neutral-400">{bp.width}</td>
                    <td className="px-4 py-2.5 font-mono text-neutral-600 dark:text-neutral-400">{bp.grid}</td>
                    <td className="px-4 py-2.5 text-neutral-600 dark:text-neutral-400">{bp.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* I. Applications écosystème */}
        <section id="applications" className="scroll-mt-24 space-y-4">
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            I. Applications sur l&apos;écosystème
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              { title: "Portfolio public", href: "/", desc: "Hero quadrillé, sections modulaires pilotées par /admin/home, thèmes clair/sombre et animations GPU." },
              { title: "CV A4 (Web & PDF)", href: "/cv", desc: "En-tête #09090B quadrillé + nom en dégradé, 2 colonnes équilibrées, Formations au-dessus d'Expériences, marges PDF à 0mm." },
              { title: "Signature e-mail", href: "/admin/cv", desc: "Format horizontal (820×156px en PNG 2x, 720px max en HTML inline), photo CV à gauche, liens sociaux en dégradé." },
              { title: "Bannière LinkedIn", href: "/admin/cv", desc: "Format 4:1 (1584×396px et export ×3), contenu décalé à droite (x=470), lien site en dégradé sous la stack." },
              { title: "Administration", href: "/admin", desc: "Shell unifié .admin-shell, sidebar fixe desktop / drawer mobile, formulaires homogènes clair/sombre." },
            ].map((app) => (
              <Link
                key={app.title}
                href={app.href}
                className="group rounded-2xl border border-neutral-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900/60 dark:hover:border-neutral-600"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                    {app.title}
                  </h3>
                  <span className={`text-xs font-semibold ${activeAccent.text}`}>
                    →
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {app.desc}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* J. À faire / À éviter */}
        <section id="regles" className="scroll-mt-24 space-y-4">
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            J. Règles : À faire / À éviter
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5">
              <h3 className="mb-3 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                À faire
              </h3>
              <ul className="space-y-1.5 text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
                <li>• Réutiliser les tokens <code>getHomeAccent()</code> et <code>CV_ACCENT_HEX</code>.</li>
                <li>• Utiliser <code>&lt;ThemeImage fallbackToLogo /&gt;</code> pour toute image dynamique.</li>
                <li>• Définir systématiquement des paires <code>light / dark</code> pour le texte.</li>
                <li>• Conserver des transitions GPU (<code>transform</code>, <code>opacity</code>).</li>
                <li>• Rester sous une seule page A4 pour le CV exporté en PDF.</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-5">
              <h3 className="mb-3 text-sm font-bold text-rose-700 dark:text-rose-300">
                À éviter
              </h3>
              <ul className="space-y-1.5 text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
                <li>• Coder <code>text-white</code> sans fond plein opaque ni variante <code>dark:</code>.</li>
                <li>• Ajouter des émojis ou icônes décoratives superflues dans l&apos;interface.</li>
                <li>• Mélanger plusieurs couleurs d&apos;accent sur une même page.</li>
                <li>• Envelopper un conteneur <code>sticky</code> dans un parent avec <code>transform</code>.</li>
                <li>• Laisser des images sans compression AVIF/WebP ni nettoyage EXIF.</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
