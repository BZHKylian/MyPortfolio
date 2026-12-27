"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
  { id: "identite", num: "01", label: "Identité visuelle" },
  { id: "couleurs", num: "02", label: "Palette de couleurs" },
  { id: "typographie", num: "03", label: "Typographie & titres" },
  { id: "espacements", num: "04", label: "Espacements & grilles" },
  { id: "composants", num: "05", label: "Composants UI" },
  { id: "iconographie", num: "06", label: "Motifs & médias" },
  { id: "animations", num: "07", label: "Animations & curseur" },
  { id: "responsive", num: "08", label: "Responsive Design" },
  { id: "applications", num: "09", label: "Applications" },
  { id: "regles", num: "10", label: "À faire / À éviter" },
] as const;

const NEUTRAL_TOKENS = [
  {
    name: "Background (Clair)",
    hex: "#FFFFFF",
    rgb: "255, 255, 255",
    token: "--background",
    usage: "Fond principal public en thème clair",
  },
  {
    name: "Background (Sombre)",
    hex: "#09090B",
    rgb: "9, 9, 11",
    token: "--background (.dark)",
    usage: "Portfolio, admin, en-tête CV, signature & bannière LinkedIn",
  },
  {
    name: "Surface (Clair)",
    hex: "#FAFAFA",
    rgb: "250, 250, 250",
    token: "neutral-50 / zinc-50",
    usage: "Cartes discrètes, colonne CV, fonds de badges",
  },
  {
    name: "Surface (Sombre)",
    hex: "#18181B",
    rgb: "24, 24, 27",
    token: "zinc-900 / neutral-900",
    usage: "Cartes, modales, formulaires et sidebar admin",
  },
  {
    name: "Bordure (Clair)",
    hex: "#E4E4E7",
    rgb: "228, 228, 231",
    token: "neutral-200 / zinc-200",
    usage: "Séparateurs fins, contours de cartes et champs",
  },
  {
    name: "Bordure (Sombre)",
    hex: "#27272A",
    rgb: "39, 39, 42",
    token: "zinc-800 / neutral-800",
    usage: "Contours subtils sur fond sombre",
  },
  {
    name: "Texte principal (Clair)",
    hex: "#171717",
    rgb: "23, 23, 23",
    token: "--foreground",
    usage: "Titres et textes courants en mode clair",
  },
  {
    name: "Texte principal (Sombre)",
    hex: "#F4F4F5",
    rgb: "244, 244, 245",
    token: "--foreground (.dark)",
    usage: "Titres et textes courants en mode sombre",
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
  { label: "xs", px: "8px", width: 18, cls: "gap-2 / p-2", usage: "Icône ↔ libellé, puces" },
  { label: "sm", px: "12px", width: 28, cls: "gap-3 / p-3", usage: "Champs, badges, filtres" },
  { label: "md", px: "16px", width: 42, cls: "gap-4 / p-4", usage: "Grilles mobiles, cartes compactes" },
  { label: "lg", px: "24px", width: 60, cls: "gap-6 / p-6", usage: "Cartes bureau, blocs éditoriaux" },
  { label: "xl", px: "32px", width: 82, cls: "gap-8 / p-8", usage: "Séparation entre sections" },
  { label: "2xl", px: "48–64px", width: 108, cls: "py-12 / py-16", usage: "Rythme vertical des sections" },
];

const BREAKPOINTS = [
  { name: "Mobile", width: "< 640px", grid: "1 colonne", note: "Menu drawer, frise verticale forcée" },
  { name: "Tablette (sm / md)", width: "640px – 1023px", grid: "2 colonnes", note: "Grilles projets & compétences en 2 colonnes" },
  { name: "Desktop (lg)", width: "1024px – 1279px", grid: "3 colonnes", note: "Sidebar admin fixe (288px), frise horizontale sticky" },
  { name: "Grand écran (xl / 2xl)", width: "≥ 1280px", grid: "3 à 4 colonnes", note: "Conteneurs max-w-6xl / max-w-7xl centrés" },
];

function hexToRgb(hex: string): string {
  const clean = hex.replace("#", "");
  return `${parseInt(clean.slice(0, 2), 16)}, ${parseInt(clean.slice(2, 4), 16)}, ${parseInt(clean.slice(4, 6), 16)}`;
}

/**
 * Titre de section cohérent avec la signature visuelle du portfolio :
 * numéro discret + titre principal + dernier mot en dégradé actif.
 */
function SectionHeading({
  num,
  lead,
  highlight,
  gradientClass,
  accentTextClass,
}: {
  num: string;
  lead: string;
  highlight: string;
  gradientClass: string;
  accentTextClass: string;
}) {
  return (
    <div className="print-keep-with-next print-avoid-break flex items-baseline gap-3 border-b border-neutral-200 pb-3 dark:border-neutral-800">
      <span className={`font-mono text-xs font-bold ${accentTextClass}`}>
        {num}
      </span>
      <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
        {lead}{" "}
        <span className={gradientClass}>{highlight}</span>
      </h2>
    </div>
  );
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
  const printRestoreRef = useRef<(() => void) | null>(null);

  const restoreThemeAfterPrint = useCallback(() => {
    if (printRestoreRef.current) {
      printRestoreRef.current();
      printRestoreRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      restoreThemeAfterPrint();
    };
  }, [restoreThemeAfterPrint]);

  function exportPdf(pdfTheme: "light" | "dark") {
    restoreThemeAfterPrint();

    const root = document.documentElement;
    const wasDark = root.classList.contains("dark");
    const prevPrintTheme = root.dataset.printTheme;

    root.dataset.printTheme = pdfTheme;
    root.classList.toggle("dark", pdfTheme === "dark");

    const cleanup = () => {
      root.classList.toggle("dark", wasDark);
      if (prevPrintTheme) root.dataset.printTheme = prevPrintTheme;
      else delete root.dataset.printTheme;
      window.removeEventListener("afterprint", cleanup);
    };

    printRestoreRef.current = cleanup;
    window.addEventListener("afterprint", cleanup);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
      });
    });
  }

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
    <div className="animate-page-in grid grid-cols-1 gap-8 lg:grid-cols-[232px_1fr] print:block">
      {/* Sommaire latéral sticky (masqué à l'impression) */}
      <aside className="hidden lg:block print:hidden">
        <div className="sticky top-24 space-y-3">
          <nav className="space-y-0.5 rounded-2xl border border-neutral-200 bg-white/85 p-3 shadow-sm backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-900/60">
            <p className="px-2.5 pb-2 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Sommaire
            </p>
            {TOC_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800/80 dark:hover:text-white"
              >
                <span className={`font-mono text-[10px] font-bold ${activeAccent.text}`}>
                  {item.num}
                </span>
                <span className="truncate">{item.label}</span>
              </a>
            ))}
          </nav>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => exportPdf("dark")}
              className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${activeAccent.button}`}
            >
              <span>PDF Thème sombre</span>
            </button>
            <button
              type="button"
              onClick={() => exportPdf("light")}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs font-semibold text-neutral-900 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800"
            >
              <span>PDF Thème clair</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Livre de marque imprimable en A4 */}
      <div id="brand-book-printable" className="min-w-0 space-y-12 print:space-y-8">
        {/* Barre d'export mobile / tablette */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white/85 px-4 py-3 lg:hidden print:hidden dark:border-neutral-800 dark:bg-neutral-900/60">
          <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-200">
            Export PDF A4
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => exportPdf("dark")}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${activeAccent.button}`}
            >
              Thème sombre
            </button>
            <button
              type="button"
              onClick={() => exportPdf("light")}
              className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-900 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800"
            >
              Thème clair
            </button>
          </div>
        </div>

        {/* Couverture éditoriale accordée à l'en-tête du CV / Hero / Bannière LinkedIn */}
        <header className="print-avoid-break relative mb-6 overflow-hidden rounded-3xl border border-zinc-800 bg-[#09090b] p-8 text-white shadow-2xl sm:p-12 print:mb-8 print:rounded-2xl print:p-9 print:shadow-none">
          <div
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />
          <div
            className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full opacity-35 blur-3xl"
            style={{ backgroundColor: activePalette.primary }}
          />
          <div
            className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full opacity-25 blur-3xl"
            style={{ backgroundColor: activePalette.gradEnd }}
          />

          <div className="relative z-10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/5 p-2">
                  <img
                    src="/assets/image/logo/logo_dark.png"
                    alt="Logo Kylian Houedec"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold tracking-wide text-white">
                    Kylian Houedec
                  </p>
                  <p className="font-mono text-[11px] text-zinc-400">
                    kylianhouedec.fr
                  </p>
                </div>
              </div>

              <span
                className="rounded-full border px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white"
                style={{
                  borderColor: `${activePalette.primary}88`,
                  backgroundColor: `${activePalette.primary}28`,
                }}
              >
                Édition 2026 · Accent {activeAccentId}
              </span>
            </div>

            <div className="max-w-3xl space-y-3 pt-2">
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                Charte graphique &amp;{" "}
                <span
                  style={{
                    backgroundImage: `linear-gradient(90deg, ${activePalette.primary}, ${activePalette.gradEnd})`,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  Identité
                </span>
              </h1>
              <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
                Documentation officielle extraite du code source du portfolio :
                couleurs, typographies, composants UI, animations et règles de
                déclinaison sur le site, le CV A4, la signature e-mail, la
                bannière LinkedIn et le panneau d&apos;administration.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-5 sm:grid-cols-4">
              {[
                { label: "Polices", value: "Geist / Mono" },
                { label: "Accents", value: `${HOME_ACCENT_OPTIONS.length} thèmes` },
                { label: "Format CV", value: "A4 · 0mm" },
                { label: "Supports", value: "5 déclinaisons" },
              ].map((m) => (
                <div key={m.label}>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    {m.label}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-bold text-white">
                    {m.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </header>

        {/* 01. Identité visuelle */}
        <section id="identite" className="scroll-mt-24 space-y-5">
          <SectionHeading
            num="01"
            lead="Identité"
            highlight="visuelle"
            gradientClass={activeAccent.gradientText}
            accentTextClass={activeAccent.text}
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="print-avoid-break grid grid-cols-2 overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
              <div className="flex flex-col items-center justify-center gap-2 bg-white p-6">
                <img
                  src="/assets/image/logo/logo_light.png"
                  alt="Logo version claire"
                  className="h-16 w-16 object-contain"
                />
                <span className="font-mono text-[10px] text-neutral-500">
                  logo_light.png
                </span>
              </div>
              <div className="print-dark-card flex flex-col items-center justify-center gap-2 bg-[#09090b] p-6">
                <img
                  src="/assets/image/logo/logo_dark.png"
                  alt="Logo version sombre"
                  className="h-16 w-16 object-contain"
                />
                <span className="font-mono text-[10px] text-zinc-400">
                  logo_dark.png
                </span>
              </div>
            </div>

            <div className="print-avoid-break space-y-2.5 rounded-2xl border border-neutral-200 bg-white p-5 text-xs leading-relaxed text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-300">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 p-1.5 dark:border-neutral-800 dark:bg-neutral-950">
                  <ThemeLogo className="h-full w-full object-contain" />
                </div>
                <div>
                  <p className="font-bold text-neutral-900 dark:text-white">
                    Positionnement &amp; principes
                  </p>
                  <p className="text-[11px] text-neutral-500">
                    Développeur Fullstack · Architecture Web
                  </p>
                </div>
              </div>
              <ul className="list-disc space-y-1 pl-4">
                <li>
                  <strong>Esthétique tech sobre</strong> : fonds neutres
                  (<code>#09090B</code> / <code>#FFFFFF</code>), grille subtile
                  et accent unique configurable.
                </li>
                <li>
                  <strong>Signature visuelle</strong> : titres de page avec le{" "}
                  <strong className={activeAccent.text}>
                    dernier mot en dégradé
                  </strong>
                  .
                </li>
                <li>
                  <strong>Multi-supports cohérents</strong> : même langage entre
                  Hero, CV A4, signature mail et bannière LinkedIn.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 02. Palette de couleurs */}
        <section id="couleurs" className="print-break-before scroll-mt-24 space-y-5">
          <SectionHeading
            num="02"
            lead="Palette de"
            highlight="couleurs"
            gradientClass={activeAccent.gradientText}
            accentTextClass={activeAccent.text}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {NEUTRAL_TOKENS.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => copyHex(c.hex)}
                className="print-avoid-break flex items-start gap-3 rounded-xl border border-neutral-200 bg-white p-3 text-left transition hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900/60 dark:hover:border-neutral-600"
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
                    RGB({c.rgb})
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-neutral-600 dark:text-neutral-400">
                    {c.usage}
                  </p>
                </div>
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Palettes d&apos;accentuation configurables ({HOME_ACCENT_OPTIONS.length})
            </h3>
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              {HOME_ACCENT_OPTIONS.map((opt) => {
                const hex = CV_ACCENT_HEX[opt.id];
                const isCurrent = opt.id === activeAccentId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => copyHex(hex.primary)}
                    className={`print-avoid-break rounded-xl border bg-white p-3 text-left transition dark:bg-neutral-900/60 ${
                      isCurrent
                        ? "border-indigo-500 ring-2 ring-indigo-500/20"
                        : "border-neutral-200 hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
                    }`}
                  >
                    <div
                      className="mb-2 h-8 w-full rounded-lg"
                      style={{
                        backgroundImage: `linear-gradient(90deg, ${hex.primary}, ${hex.gradEnd})`,
                      }}
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-neutral-900 dark:text-white">
                        {opt.label}
                        {isCurrent ? " *" : ""}
                      </span>
                      <span className="font-mono text-[10px] text-neutral-500">
                        {copiedHex === hex.primary ? "Copié ✓" : hex.primary}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-[9.5px] text-neutral-500">
                      → {hex.gradEnd} · RGB({hexToRgb(hex.primary)})
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {STATE_TOKENS.map((s) => (
              <div
                key={s.label}
                className={`print-avoid-break rounded-xl border p-3 text-xs ${s.soft}`}
              >
                <div className="flex items-center justify-between gap-1">
                  <strong className="font-bold">{s.label}</strong>
                  <span className="font-mono text-[10px]">{s.hex}</span>
                </div>
                <p className="mt-1 text-[11px] opacity-90">{s.usage}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 03. Typographie & règle des titres */}
        <section id="typographie" className="print-break-before scroll-mt-24 space-y-5">
          <SectionHeading
            num="03"
            lead="Typographie &"
            highlight="titres"
            gradientClass={activeAccent.gradientText}
            accentTextClass={activeAccent.text}
          />

          {/* Règle signature des titres avec dernier mot en dégradé */}
          <div className="print-avoid-break rounded-2xl border border-neutral-200 bg-neutral-50 p-5 dark:border-neutral-800 dark:bg-neutral-900/60">
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
              Règle signature des titres de page
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
              Discutons de ton{" "}
              <span className={activeAccent.gradientText}>projet</span>
            </p>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              Chaque titre principal (Hero, <code>/projets</code>,{" "}
              <code>/skills</code>, <code>/parcours</code>, <code>/faq</code>,{" "}
              <code>/contact</code>, <code>/charte-graphique</code>) associe un
              début en couleur de texte principale (<code>#171717</code> /{" "}
              <code>#F4F4F5</code>) et le <strong>dernier mot en dégradé</strong>{" "}
              issu de <code>accent.gradientText</code>.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="print-avoid-break rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/60">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                Police principale · --font-geist-sans
              </p>
              <p className="mt-2 text-2xl font-bold text-neutral-900 dark:text-white">
                Geist Sans
              </p>
              <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                Graisses 400, 500, 600, 700, 800. Titres, corps de texte,
                boutons et navigation.
              </p>
            </div>
            <div className="print-avoid-break rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/60">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                Police technique · --font-geist-mono
              </p>
              <p className="mt-2 font-mono text-2xl font-bold text-neutral-900 dark:text-white">
                Geist Mono
              </p>
              <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                Snippets de code, dates, étapes (<code>01 / 04</code>),
                variables (<code>{"{{name}}"}</code>) et codes HEX.
              </p>
            </div>
          </div>

          <div className="print-avoid-break divide-y divide-neutral-200 overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-900/60">
            {[
              { role: "Display / Hero", spec: "48–60px · 800", cls: "text-3xl font-extrabold tracking-tight", sample: "Kylian Houedec" },
              { role: "H1", spec: "30–36px · 800", cls: "text-2xl font-extrabold tracking-tight", sample: "Projets & études de cas" },
              { role: "H2", spec: "20–24px · 700", cls: "text-xl font-bold tracking-tight", sample: "Compétences & savoir-faire" },
              { role: "H3", spec: "16–18px · 600", cls: "text-base font-semibold", sample: "Architecture & choix techniques" },
              { role: "Corps (Body)", spec: "14px · 400 · 1.6", cls: "text-sm leading-relaxed", sample: "Je conçois des applications web modernes, rapides et maintenables." },
              { role: "Secondaire", spec: "12px · 400 · 1.5", cls: "text-xs text-neutral-600 dark:text-neutral-400", sample: "Descriptions courtes de cartes et métadonnées." },
              { role: "Label / Micro", spec: "10–11px · 600 · caps", cls: "text-[11px] font-semibold uppercase tracking-wider text-neutral-500", sample: "Catégorie · Étape 01" },
            ].map((row) => (
              <div
                key={row.role}
                className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="shrink-0 sm:w-44">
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

        {/* 04. Espacements & grilles */}
        <section id="espacements" className="scroll-mt-24 space-y-4">
          <SectionHeading
            num="04"
            lead="Espacements &"
            highlight="grilles"
            gradientClass={activeAccent.gradientText}
            accentTextClass={activeAccent.text}
          />
          <div className="print-avoid-break overflow-x-auto rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900/60">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-[10px] uppercase tracking-wider text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950">
                <tr>
                  <th className="px-4 py-2.5">Échelle</th>
                  <th className="px-4 py-2.5">Valeur</th>
                  <th className="px-4 py-2.5">Barre</th>
                  <th className="px-4 py-2.5">Classes</th>
                  <th className="px-4 py-2.5">Usage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {SPACING_SCALE.map((s) => (
                  <tr key={s.label}>
                    <td className="px-4 py-2.5 font-mono font-bold text-neutral-900 dark:text-white">{s.label}</td>
                    <td className="px-4 py-2.5 font-mono text-neutral-600 dark:text-neutral-400">{s.px}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className="inline-block h-2.5 rounded-full"
                        style={{
                          width: s.width,
                          backgroundImage: `linear-gradient(90deg, ${activePalette.primary}, ${activePalette.gradEnd})`,
                        }}
                      />
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-neutral-500">{s.cls}</td>
                    <td className="px-4 py-2.5 text-neutral-600 dark:text-neutral-400">{s.usage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 05. Composants UI */}
        <section id="composants" className="print-break-before scroll-mt-24 space-y-5">
          <SectionHeading
            num="05"
            lead="Composants"
            highlight="UI"
            gradientClass={activeAccent.gradientText}
            accentTextClass={activeAccent.text}
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="print-avoid-break space-y-3 rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/60">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                Boutons &amp; états
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <MagneticButton>
                  <button
                    type="button"
                    className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${activeAccent.button}`}
                  >
                    Primaire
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

            <div className="print-avoid-break space-y-3 rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/60">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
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

            <div className="print-avoid-break space-y-3 rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/60">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                Champs &amp; contrôles
              </p>
              <input
                type="text"
                placeholder="Input texte (curseur natif)..."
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
              className="print-avoid-break rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/60"
            >
              <div className="relative z-10 space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                  Carte Spotlight (survoler)
                </p>
                <p className="text-sm font-bold text-neutral-900 dark:text-white">
                  Lueur radiale + tilt 3D discret
                </p>
                <p className="text-xs text-neutral-600 dark:text-neutral-400">
                  Active le label « Voir » sur le curseur personnalisé bureau
                  via <code>data-cursor=&quot;project&quot;</code>.
                </p>
              </div>
            </SpotlightCard>
          </div>
        </section>

        {/* 06. Motifs & médias */}
        <section id="iconographie" className="scroll-mt-24 space-y-4">
          <SectionHeading
            num="06"
            lead="Motifs &"
            highlight="médias"
            gradientClass={activeAccent.gradientText}
            accentTextClass={activeAccent.text}
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="print-avoid-break relative h-28 overflow-hidden rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#09090b]">
              <div className="bg-site-grid pointer-events-none absolute inset-0 opacity-85" />
              <span className="relative z-10 rounded-lg border border-neutral-200 bg-white/90 px-2.5 py-1 font-mono text-[11px] font-semibold text-neutral-800 dark:border-neutral-800 dark:bg-neutral-900/90 dark:text-neutral-200">
                .bg-site-grid (36px × 36px)
              </span>
            </div>
            <div className="print-avoid-break relative h-28 overflow-hidden rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#09090b]">
              <div className="bg-site-dots pointer-events-none absolute inset-0 opacity-85" />
              <span className="relative z-10 rounded-lg border border-neutral-200 bg-white/90 px-2.5 py-1 font-mono text-[11px] font-semibold text-neutral-800 dark:border-neutral-800 dark:bg-neutral-900/90 dark:text-neutral-200">
                .bg-site-dots (22px × 22px)
              </span>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
            Zéro émoji décoratif dans l&apos;interface : icônes SVG
            géométriques (14–20px, <code>currentColor</code>), compression
            automatique AVIF &gt; WebP, nettoyage EXIF/GPS/XMP et variantes{" "}
            <code>light/dark</code> avec fallback logo automatique.
          </p>
        </section>

        {/* 07. Animations & curseur */}
        <section id="animations" className="print-break-before scroll-mt-24 space-y-4">
          <SectionHeading
            num="07"
            lead="Animations &"
            highlight="interactions"
            gradientClass={activeAccent.gradientText}
            accentTextClass={activeAccent.text}
          />
          <div className="print-avoid-break overflow-x-auto rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900/60">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-[10px] uppercase tracking-wider text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950">
                <tr>
                  <th className="px-4 py-2.5">Système</th>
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
                  <td className="px-4 py-2.5 text-neutral-600 dark:text-neutral-400">Desktop uniquement</td>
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
        </section>

        {/* 08. Responsive Design */}
        <section id="responsive" className="scroll-mt-24 space-y-4">
          <SectionHeading
            num="08"
            lead="Responsive"
            highlight="Design"
            gradientClass={activeAccent.gradientText}
            accentTextClass={activeAccent.text}
          />
          <div className="print-avoid-break overflow-x-auto rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900/60">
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

        {/* 09. Applications */}
        <section id="applications" className="print-break-before scroll-mt-24 space-y-4">
          <SectionHeading
            num="09"
            lead="Déclinaisons"
            highlight="écosystème"
            gradientClass={activeAccent.gradientText}
            accentTextClass={activeAccent.text}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "Portfolio public", href: "/", desc: "Sections modulaires, thèmes clair/sombre, titres dégradés et animations GPU." },
              { title: "CV A4 (Web & PDF)", href: "/cv", desc: "En-tête #09090B quadrillé, 2 colonnes équilibrées, export PDF marges 0mm." },
              { title: "Signature e-mail", href: "/admin/cv", desc: "Format horizontal (820×156px PNG 2× / 720px HTML), photo CV & liens dégradés." },
              { title: "Bannière LinkedIn", href: "/admin/cv", desc: "Format 4:1 (1584×396px / ×3), contenu décalé à droite, lien site dégradé." },
              { title: "Administration", href: "/admin", desc: "Shell .admin-shell unifié, sidebar fixe desktop / drawer mobile." },
            ].map((app) => (
              <Link
                key={app.title}
                href={app.href}
                className="print-avoid-break group rounded-2xl border border-neutral-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900/60 dark:hover:border-neutral-600"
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

        {/* 10. À faire / À éviter */}
        <section id="regles" className="scroll-mt-24 space-y-4">
          <SectionHeading
            num="10"
            lead="Règles &"
            highlight="bonnes pratiques"
            gradientClass={activeAccent.gradientText}
            accentTextClass={activeAccent.text}
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="print-avoid-break rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5">
              <h3 className="mb-2.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                À faire
              </h3>
              <ul className="space-y-1.5 text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
                <li>• Mettre le dernier mot des titres de page en dégradé (<code>accent.gradientText</code>).</li>
                <li>• Réutiliser <code>getHomeAccent()</code> et <code>CV_ACCENT_HEX</code>.</li>
                <li>• Passer par <code>&lt;ThemeImage fallbackToLogo /&gt;</code> pour toute image dynamique.</li>
                <li>• Définir systématiquement des paires <code>light / dark</code> pour le texte.</li>
                <li>• Garder les animations sur <code>transform</code> et <code>opacity</code>.</li>
              </ul>
            </div>

            <div className="print-avoid-break rounded-2xl border border-rose-500/30 bg-rose-500/5 p-5">
              <h3 className="mb-2.5 text-sm font-bold text-rose-700 dark:text-rose-300">
                À éviter
              </h3>
              <ul className="space-y-1.5 text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
                <li>• Coder <code>text-white</code> sans fond plein opaque ni variante <code>dark:</code>.</li>
                <li>• Ajouter des émojis ou icônes décoratives superflues.</li>
                <li>• Mélanger plusieurs palettes d&apos;accent sur une même page.</li>
                <li>• Envelopper un élément <code>sticky</code> dans un parent avec <code>transform</code>.</li>
                <li>• Importer des images sans compression AVIF/WebP ni nettoyage EXIF.</li>
              </ul>
            </div>
          </div>
        </section>

        <footer className="print-avoid-break border-t border-neutral-200 pt-4 text-center font-mono text-[10px] text-neutral-500 dark:border-neutral-800">
          Kylian Houedec — Charte graphique officielle · kylianhouedec.fr · Accent actif : {activeAccentId}
        </footer>
      </div>
    </div>
  );
}
