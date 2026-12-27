"use client";

import { useEffect, useRef, useState } from "react";
import HomeRenderer from "@/app/components/Home/HomeRenderer";
import MaintenanceScreen from "@/app/components/Home/MaintenanceScreen";
import {
  DEFAULT_HOME_CONFIG,
  HOME_ACCENT_OPTIONS,
  HOME_ANNOUNCEMENT_VARIANTS,
  HOME_BACKGROUND_OPTIONS,
  HOME_CARD_STYLE_OPTIONS,
  HOME_FONT_OPTIONS,
  HOME_HEADING_STYLE_OPTIONS,
  HOME_HOVER_OPTIONS,
  HOME_RADIUS_OPTIONS,
  HOME_SECTION_REGISTRY,
  HOME_SECTION_TYPES,
  HOME_SPACING_OPTIONS,
  HomeConfig,
  HomeProjectSummary,
  HomeSection,
  HomeSectionType,
  HomeSkillSummary,
  createEmptyHomeSection,
  generateHomeId,
} from "@/lib/home-config";
import HomeSectionEditor from "./home/HomeSectionEditor";

type ViewMode = "edit" | "split" | "preview";
type PreviewDevice = "desktop" | "tablet" | "mobile";
type SidebarTab =
  | "sections"
  | "announcement"
  | "companion"
  | "nav"
  | "theme"
  | "maintenance";

const INPUT_CLS =
  "w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 transition focus:border-indigo-500 focus:outline-none";

/**
 * Éditeur visuel complet de la page d'accueil et des options globales du site :
 * sections modulaires, bandeau d'annonce, compagnon local, menu, style et maintenance.
 */
export default function HomeBuilder({
  initialConfig,
  projects,
  skills,
}: {
  initialConfig: HomeConfig;
  projects: HomeProjectSummary[];
  skills: HomeSkillSummary[];
}) {
  const [config, setConfig] = useState<HomeConfig>(initialConfig);
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [previewDevice, setPreviewDevice] = useState<PreviewDevice>("desktop");
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>("sections");
  const [expandedId, setExpandedId] = useState<string | null>(
    initialConfig.sections[0]?.id ?? null
  );
  const [pendingFiles, setPendingFiles] = useState<Record<string, File>>({});
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const liveUrlsRef = useRef<Record<string, string>>({});
  useEffect(() => {
    liveUrlsRef.current = previewUrls;
  }, [previewUrls]);

  useEffect(() => {
    return () => {
      for (const url of Object.values(liveUrlsRef.current)) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  useEffect(() => {
    if (!dirty) return;
    function onBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault();
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  function updateConfig(updater: (prev: HomeConfig) => HomeConfig) {
    setConfig((prev) => updater(prev));
    setDirty(true);
    setFeedback(null);
  }

  function addSection(type: HomeSectionType) {
    const next = createEmptyHomeSection(type);
    updateConfig((prev) => ({
      ...prev,
      sections: [...prev.sections, next],
    }));
    setExpandedId(next.id);
  }

  function updateSection(updated: HomeSection) {
    updateConfig((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === updated.id ? updated : s)),
    }));
  }

  function toggleSectionEnabled(id: string) {
    updateConfig((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === id ? { ...s, enabled: !s.enabled } : s
      ),
    }));
  }

  function moveSection(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= config.sections.length) return;
    updateConfig((prev) => {
      const next = [...prev.sections];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, sections: next };
    });
  }

  function duplicateSection(index: number) {
    const source = config.sections[index];
    const cloned: HomeSection = {
      ...structuredClone(source),
      id: generateHomeId(),
    };
    updateConfig((prev) => {
      const next = [...prev.sections];
      next.splice(index + 1, 0, cloned);
      return { ...prev, sections: next };
    });
    setExpandedId(cloned.id);
  }

  function removeSection(id: string) {
    updateConfig((prev) => ({
      ...prev,
      sections: prev.sections.filter((s) => s.id !== id),
    }));
    if (expandedId === id) setExpandedId(null);
    handleSelectImage(id, null);
  }

  function handleSelectImage(sectionId: string, file: File | null) {
    setPreviewUrls((prev) => {
      if (prev[sectionId]) URL.revokeObjectURL(prev[sectionId]);
      const next = { ...prev };
      if (file) {
        next[sectionId] = URL.createObjectURL(file);
      } else {
        delete next[sectionId];
      }
      return next;
    });

    setPendingFiles((prev) => {
      const next = { ...prev };
      if (file) {
        next[sectionId] = file;
      } else {
        delete next[sectionId];
      }
      return next;
    });

    if (file) {
      setDirty(true);
      setFeedback(null);
    }
  }

  function handleClearImage(sectionId: string) {
    handleSelectImage(sectionId, null);
    const isDark = sectionId.endsWith("_dark");
    const baseId = isDark ? sectionId.slice(0, -5) : sectionId;
    updateConfig((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === baseId && (s.type === "hero" || s.type === "about")
          ? isDark
            ? { ...s, imageUrlDark: "" }
            : { ...s, imageUrl: "" }
          : s
      ),
    }));
  }

  async function handleSave() {
    setSaving(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append("config", JSON.stringify(config));

      const activeIds = new Set(config.sections.map((s) => s.id));
      const activeSocialIds = new Set(config.theme.socials.map((s) => s.id));
      for (const [secKey, file] of Object.entries(pendingFiles)) {
        if (secKey.startsWith("social_dark_")) {
          const socId = secKey.slice("social_dark_".length);
          if (activeSocialIds.has(socId)) {
            formData.append(`socialLogoDark_${socId}`, file);
          }
          continue;
        }
        if (secKey.startsWith("social_")) {
          const socId = secKey.slice("social_".length);
          if (activeSocialIds.has(socId)) {
            formData.append(`socialLogo_${socId}`, file);
          }
          continue;
        }
        const isDark = secKey.endsWith("_dark");
        const baseId = isDark ? secKey.slice(0, -5) : secKey;
        if (activeIds.has(baseId)) {
          formData.append(
            isDark ? `sectionImageDark_${baseId}` : `sectionImage_${baseId}`,
            file
          );
        }
      }

      const res = await fetch("/api/home", {
        method: "PUT",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Erreur lors de la sauvegarde.",
        });
        return;
      }

      for (const url of Object.values(previewUrls)) {
        URL.revokeObjectURL(url);
      }
      setPreviewUrls({});
      setPendingFiles({});
      setConfig(data.config as HomeConfig);
      setDirty(false);
      setFeedback({
        type: "success",
        message: "Page d'accueil enregistrée et publiée !",
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Erreur réseau lors de la sauvegarde.",
      });
    } finally {
      setSaving(false);
    }
  }

  function handleResetDefault() {
    const fresh = structuredClone(DEFAULT_HOME_CONFIG);
    for (const url of Object.values(previewUrls)) {
      URL.revokeObjectURL(url);
    }
    setPreviewUrls({});
    setPendingFiles({});
    setConfig(fresh);
    setExpandedId(fresh.sections[0]?.id ?? null);
    setDirty(true);
    setConfirmReset(false);
    setFeedback({
      type: "success",
      message: "Modèle par défaut chargé. Clique sur Enregistrer pour publier.",
    });
  }

  const availableAnchors = config.sections
    .map((s) => s.style?.anchorId?.trim())
    .filter((id): id is string => Boolean(id));

  const deviceMaxWidth =
    previewDevice === "mobile"
      ? "max-w-[390px]"
      : previewDevice === "tablet"
        ? "max-w-[768px]"
        : "max-w-full";

  const deviceLabel =
    previewDevice === "mobile"
      ? "390px"
      : previewDevice === "tablet"
        ? "768px"
        : "100%";

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Barre d'outils principale */}
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/50 p-3.5 backdrop-blur-md lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-zinc-800 bg-zinc-950/80 p-1">
            {(
              [
                { id: "edit", label: "Édition" },
                { id: "split", label: "Partagé" },
                { id: "preview", label: "Aperçu" },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition sm:px-3 ${
                  viewMode === mode.id
                    ? "bg-indigo-600 text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          {viewMode !== "edit" && (
            <div className="inline-flex rounded-xl border border-zinc-800 bg-zinc-950/80 p-1">
              {(
                [
                  { id: "desktop", label: "Bureau" },
                  { id: "tablet", label: "Tablette" },
                  { id: "mobile", label: "Mobile" },
                ] as const
              ).map((dev) => (
                <button
                  key={dev.id}
                  type="button"
                  onClick={() => setPreviewDevice(dev.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    previewDevice === dev.id
                      ? "bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {dev.label}
                </button>
              ))}
            </div>
          )}

          {dirty && (
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-700 dark:text-amber-300">
              Non enregistré
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            disabled={saving}
            className="flex-1 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-50 sm:flex-none"
          >
            Modèle par défaut
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 sm:flex-none"
          >
            {saving ? "Enregistrement..." : "Enregistrer & Publier"}
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            feedback.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Zone Éditeur + Aperçu en direct */}
      <div
        className={`grid grid-cols-1 gap-5 ${
          viewMode === "split" ? "xl:grid-cols-[440px_1fr]" : ""
        }`}
      >
        {/* Panneau Édition */}
        {viewMode !== "preview" && (
          <div className="min-w-0 space-y-4">
            {/* 6 onglets regroupés sur 2 lignes propres (lisible sur mobile et bureau) */}
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-1.5 sm:grid-cols-3">
              {(
                [
                  {
                    id: "sections",
                    label: `Sections (${config.sections.length})`,
                  },
                  { id: "announcement", label: "Annonce" },
                  { id: "companion", label: "Compagnon" },
                  { id: "nav", label: "Navigation" },
                  { id: "theme", label: "Style" },
                  {
                    id: "maintenance",
                    label: "Maintenance",
                    activeAlert: config.theme.maintenance.enabled,
                  },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSidebarTab(t.id)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[11px] font-medium transition ${
                    sidebarTab === t.id
                      ? "bg-indigo-600 text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <span>{t.label}</span>
                  {"activeAlert" in t && t.activeAlert && (
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                  )}
                </button>
              ))}
            </div>

            {/* TAB : MODE MAINTENANCE */}
            {sidebarTab === "maintenance" && (
              <div className="space-y-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4 sm:p-5">
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-xs font-medium text-amber-200">
                  <div>
                    <p className="font-semibold">
                      Activer le mode maintenance
                    </p>
                    <p className="mt-0.5 text-[11px] font-normal text-amber-200/80">
                      Rend / et /projets inaccessibles aux visiteurs. Le panel
                      admin reste accessible.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.theme.maintenance.enabled}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        theme: {
                          ...prev.theme,
                          maintenance: {
                            ...prev.theme.maintenance,
                            enabled: e.target.checked,
                          },
                        },
                      }))
                    }
                    className="h-4 w-4 shrink-0 accent-amber-500"
                  />
                </label>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                    Badge
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={config.theme.maintenance.badge}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        theme: {
                          ...prev.theme,
                          maintenance: {
                            ...prev.theme.maintenance,
                            badge: e.target.value,
                          },
                        },
                      }))
                    }
                    placeholder="Ex. Maintenance, Mise à jour..."
                    className={INPUT_CLS}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                    Titre affiché
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={config.theme.maintenance.title}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        theme: {
                          ...prev.theme,
                          maintenance: {
                            ...prev.theme.maintenance,
                            title: e.target.value,
                          },
                        },
                      }))
                    }
                    className={INPUT_CLS}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                    Message personnalisé
                  </label>
                  <textarea
                    rows={4}
                    maxLength={600}
                    value={config.theme.maintenance.message}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        theme: {
                          ...prev.theme,
                          maintenance: {
                            ...prev.theme.maintenance,
                            message: e.target.value,
                          },
                        },
                      }))
                    }
                    placeholder="Explique brièvement pourquoi le site est fermé..."
                    className={INPUT_CLS}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                    Indication de retour (optionnel)
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={config.theme.maintenance.estimatedReturn}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        theme: {
                          ...prev.theme,
                          maintenance: {
                            ...prev.theme.maintenance,
                            estimatedReturn: e.target.value,
                          },
                        },
                      }))
                    }
                    placeholder="Ex. Retour prévu ce soir vers 21h"
                    className={INPUT_CLS}
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                      Bouton contact (libellé)
                    </label>
                    <input
                      type="text"
                      maxLength={50}
                      value={config.theme.maintenance.contactLabel}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            maintenance: {
                              ...prev.theme.maintenance,
                              contactLabel: e.target.value,
                            },
                          },
                        }))
                      }
                      className={INPUT_CLS}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                      Bouton contact (URL / mailto)
                    </label>
                    <input
                      type="text"
                      value={config.theme.maintenance.contactUrl}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            maintenance: {
                              ...prev.theme.maintenance,
                              contactUrl: e.target.value,
                            },
                          },
                        }))
                      }
                      placeholder="mailto:..."
                      className={INPUT_CLS}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB : COMPAGNON (SANS IA) */}
            {sidebarTab === "companion" && (
              <div className="space-y-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4 sm:p-5">
                <label className="flex cursor-pointer items-center justify-between text-xs font-medium text-zinc-200">
                  <span>Activer le compagnon (100% sans IA)</span>
                  <input
                    type="checkbox"
                    checked={config.theme.companion.enabled}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        theme: {
                          ...prev.theme,
                          companion: {
                            ...prev.theme.companion,
                            enabled: e.target.checked,
                          },
                        },
                      }))
                    }
                    className="h-4 w-4 accent-indigo-600"
                  />
                </label>

                <div className="grid grid-cols-[1fr_5rem] gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                      Nom de la mascotte
                    </label>
                    <input
                      type="text"
                      maxLength={32}
                      value={config.theme.companion.name}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            companion: {
                              ...prev.theme.companion,
                              name: e.target.value,
                            },
                          },
                        }))
                      }
                      className={INPUT_CLS}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                      Icône
                    </label>
                    <input
                      type="text"
                      maxLength={8}
                      value={config.theme.companion.icon}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            companion: {
                              ...prev.theme.companion,
                              icon: e.target.value,
                            },
                          },
                        }))
                      }
                      className={`${INPUT_CLS} text-center`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-[11px] text-zinc-200">
                    <span>Utiliser mon logo</span>
                    <input
                      type="checkbox"
                      checked={config.theme.companion.useLogo}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            companion: {
                              ...prev.theme.companion,
                              useLogo: e.target.checked,
                            },
                          },
                        }))
                      }
                      className="h-3.5 w-3.5 accent-indigo-600"
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-[11px] text-zinc-200">
                    <span>Ordre aléatoire</span>
                    <input
                      type="checkbox"
                      checked={config.theme.companion.shuffle}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            companion: {
                              ...prev.theme.companion,
                              shuffle: e.target.checked,
                            },
                          },
                        }))
                      }
                      className="h-3.5 w-3.5 accent-indigo-600"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="mb-1 text-[11px] font-medium text-zinc-300">
                      Position
                    </p>
                    <div className="flex gap-1">
                      {(
                        [
                          { id: "bottom-left", label: "Gauche" },
                          { id: "bottom-right", label: "Droite" },
                        ] as const
                      ).map((pos) => (
                        <button
                          key={pos.id}
                          type="button"
                          onClick={() =>
                            updateConfig((prev) => ({
                              ...prev,
                              theme: {
                                ...prev.theme,
                                companion: {
                                  ...prev.theme.companion,
                                  position: pos.id,
                                },
                              },
                            }))
                          }
                          className={`flex-1 rounded-lg border py-1.5 text-[11px] font-medium ${
                            config.theme.companion.position === pos.id
                              ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                              : "border-zinc-800 bg-zinc-950 text-zinc-400"
                          }`}
                        >
                          {pos.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="mt-5 flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-1.5 text-[11px] text-zinc-200">
                    <span>Sur /projets</span>
                    <input
                      type="checkbox"
                      checked={config.theme.companion.showOnSubpages}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            companion: {
                              ...prev.theme.companion,
                              showOnSubpages: e.target.checked,
                            },
                          },
                        }))
                      }
                      className="h-3.5 w-3.5 accent-indigo-600"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="mb-1 block text-[10px] font-medium text-zinc-400">
                      1er délai (s)
                    </label>
                    <input
                      type="number"
                      min={3}
                      max={300}
                      value={config.theme.companion.initialDelaySeconds}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            companion: {
                              ...prev.theme.companion,
                              initialDelaySeconds: Math.min(
                                300,
                                Math.max(3, Number(e.target.value) || 20)
                              ),
                            },
                          },
                        }))
                      }
                      className={INPUT_CLS}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-medium text-zinc-400">
                      Toutes les (min)
                    </label>
                    <input
                      type="number"
                      step={0.5}
                      min={0.5}
                      max={60}
                      value={config.theme.companion.intervalMinutes}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            companion: {
                              ...prev.theme.companion,
                              intervalMinutes: Math.min(
                                60,
                                Math.max(0.5, Number(e.target.value) || 2)
                              ),
                            },
                          },
                        }))
                      }
                      className={INPUT_CLS}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-medium text-zinc-400">
                      Durée (s)
                    </label>
                    <input
                      type="number"
                      min={4}
                      max={60}
                      value={config.theme.companion.displaySeconds}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            companion: {
                              ...prev.theme.companion,
                              displaySeconds: Math.min(
                                60,
                                Math.max(4, Number(e.target.value) || 12)
                              ),
                            },
                          },
                        }))
                      }
                      className={INPUT_CLS}
                    />
                  </div>
                </div>

                {/* Liste des messages du compagnon */}
                <div className="space-y-2.5 border-t border-zinc-800/80 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      Messages ({config.theme.companion.messages.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            companion: {
                              ...prev.theme.companion,
                              messages: [
                                ...prev.theme.companion.messages,
                                {
                                  id: generateHomeId(),
                                  text: "",
                                  ctaLabel: "",
                                  ctaUrl: "",
                                },
                              ],
                            },
                          },
                        }))
                      }
                      className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:border-indigo-500/40"
                    >
                      + Message
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {config.theme.companion.messages.map((msg, idx) => (
                      <div
                        key={msg.id}
                        className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3"
                      >
                        <div className="flex items-start gap-2">
                          <textarea
                            rows={2}
                            maxLength={300}
                            value={msg.text}
                            onChange={(e) =>
                              updateConfig((prev) => {
                                const next = [
                                  ...prev.theme.companion.messages,
                                ];
                                next[idx] = { ...msg, text: e.target.value };
                                return {
                                  ...prev,
                                  theme: {
                                    ...prev.theme,
                                    companion: {
                                      ...prev.theme.companion,
                                      messages: next,
                                    },
                                  },
                                };
                              })
                            }
                            placeholder="Texte de la petite bulle..."
                            className={INPUT_CLS}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateConfig((prev) => ({
                                ...prev,
                                theme: {
                                  ...prev.theme,
                                  companion: {
                                    ...prev.theme.companion,
                                    messages:
                                      prev.theme.companion.messages.filter(
                                        (item) => item.id !== msg.id
                                      ),
                                  },
                                },
                              }))
                            }
                            aria-label="Supprimer ce message"
                            className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-2.5 py-2 text-xs text-rose-400"
                          >
                            ×
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <input
                            type="text"
                            maxLength={40}
                            value={msg.ctaLabel}
                            onChange={(e) =>
                              updateConfig((prev) => {
                                const next = [
                                  ...prev.theme.companion.messages,
                                ];
                                next[idx] = {
                                  ...msg,
                                  ctaLabel: e.target.value,
                                };
                                return {
                                  ...prev,
                                  theme: {
                                    ...prev.theme,
                                    companion: {
                                      ...prev.theme.companion,
                                      messages: next,
                                    },
                                  },
                                };
                              })
                            }
                            placeholder="Bouton optionnel (libellé)"
                            className={INPUT_CLS}
                          />
                          <input
                            type="text"
                            value={msg.ctaUrl}
                            onChange={(e) =>
                              updateConfig((prev) => {
                                const next = [
                                  ...prev.theme.companion.messages,
                                ];
                                next[idx] = { ...msg, ctaUrl: e.target.value };
                                return {
                                  ...prev,
                                  theme: {
                                    ...prev.theme,
                                    companion: {
                                      ...prev.theme.companion,
                                      messages: next,
                                    },
                                  },
                                };
                              })
                            }
                            placeholder="URL / #contact / /projets"
                            className={INPUT_CLS}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB : BANDEAU D'ANNONCE */}
            {sidebarTab === "announcement" && (
              <div className="space-y-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4 sm:p-5">
                <label className="flex cursor-pointer items-center justify-between text-xs font-medium text-zinc-200">
                  <span>Afficher le bandeau d&apos;annonce en haut</span>
                  <input
                    type="checkbox"
                    checked={config.theme.announcement.enabled}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        theme: {
                          ...prev.theme,
                          announcement: {
                            ...prev.theme.announcement,
                            enabled: e.target.checked,
                          },
                        },
                      }))
                    }
                    className="h-4 w-4 accent-indigo-600"
                  />
                </label>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                    Badge court
                  </label>
                  <input
                    type="text"
                    maxLength={32}
                    value={config.theme.announcement.badge}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        theme: {
                          ...prev.theme,
                          announcement: {
                            ...prev.theme.announcement,
                            badge: e.target.value,
                          },
                        },
                      }))
                    }
                    placeholder="Ex. Alternance, Stage, Dispo, Nouveau..."
                    className={INPUT_CLS}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                    Message de l&apos;annonce
                  </label>
                  <textarea
                    rows={3}
                    maxLength={240}
                    value={config.theme.announcement.message}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        theme: {
                          ...prev.theme,
                          announcement: {
                            ...prev.theme.announcement,
                            message: e.target.value,
                          },
                        },
                      }))
                    }
                    placeholder="Ex. Je recherche une alternance en développement web / fullstack pour 2027 !"
                    className={INPUT_CLS}
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                      Bouton (libellé)
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      value={config.theme.announcement.ctaLabel}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            announcement: {
                              ...prev.theme.announcement,
                              ctaLabel: e.target.value,
                            },
                          },
                        }))
                      }
                      placeholder="Ex. Me contacter"
                      className={INPUT_CLS}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                      Bouton (URL / #ancre)
                    </label>
                    <input
                      type="text"
                      value={config.theme.announcement.ctaUrl}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            announcement: {
                              ...prev.theme.announcement,
                              ctaUrl: e.target.value,
                            },
                          },
                        }))
                      }
                      placeholder="#contact ou mailto:..."
                      className={INPUT_CLS}
                    />
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-[11px] font-medium text-zinc-300">
                    Style du bandeau
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                    {HOME_ANNOUNCEMENT_VARIANTS.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() =>
                          updateConfig((prev) => ({
                            ...prev,
                            theme: {
                              ...prev.theme,
                              announcement: {
                                ...prev.theme.announcement,
                                variant: v.id,
                              },
                            },
                          }))
                        }
                        className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium transition ${
                          config.theme.announcement.variant === v.id
                            ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                            : "border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-[11px] text-zinc-200">
                    <span>Point animé</span>
                    <input
                      type="checkbox"
                      checked={config.theme.announcement.pulseDot}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            announcement: {
                              ...prev.theme.announcement,
                              pulseDot: e.target.checked,
                            },
                          },
                        }))
                      }
                      className="h-3.5 w-3.5 accent-indigo-600"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-[11px] text-zinc-200">
                    <span>Fermable (✕)</span>
                    <input
                      type="checkbox"
                      checked={config.theme.announcement.dismissible}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            announcement: {
                              ...prev.theme.announcement,
                              dismissible: e.target.checked,
                            },
                          },
                        }))
                      }
                      className="h-3.5 w-3.5 accent-indigo-600"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-[11px] text-zinc-200">
                    <span>Sur /projets</span>
                    <input
                      type="checkbox"
                      checked={config.theme.announcement.showOnSubpages}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            announcement: {
                              ...prev.theme.announcement,
                              showOnSubpages: e.target.checked,
                            },
                          },
                        }))
                      }
                      className="h-3.5 w-3.5 accent-indigo-600"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* TAB 1 : NAVIGATION */}
            {sidebarTab === "nav" && (
              <div className="space-y-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4 sm:p-5">
                <label className="flex cursor-pointer items-center justify-between text-xs font-medium text-zinc-200">
                  <span>Afficher la barre de navigation</span>
                  <input
                    type="checkbox"
                    checked={config.theme.navbar.enabled}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        theme: {
                          ...prev.theme,
                          navbar: {
                            ...prev.theme.navbar,
                            enabled: e.target.checked,
                          },
                        },
                      }))
                    }
                    className="h-4 w-4 accent-indigo-600"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-[11px] text-zinc-200">
                    <span>Barre fixe (sticky)</span>
                    <input
                      type="checkbox"
                      checked={config.theme.navbar.sticky}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            navbar: {
                              ...prev.theme.navbar,
                              sticky: e.target.checked,
                            },
                          },
                        }))
                      }
                      className="h-3.5 w-3.5 accent-indigo-600"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-[11px] text-zinc-200">
                    <span>Afficher le logo</span>
                    <input
                      type="checkbox"
                      checked={config.theme.navbar.showLogo}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            navbar: {
                              ...prev.theme.navbar,
                              showLogo: e.target.checked,
                            },
                          },
                        }))
                      }
                      className="h-3.5 w-3.5 accent-indigo-600"
                    />
                  </label>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                    Nom de marque / titre
                  </label>
                  <input
                    type="text"
                    value={config.theme.navbar.brandName}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        theme: {
                          ...prev.theme,
                          navbar: {
                            ...prev.theme.navbar,
                            brandName: e.target.value,
                          },
                        },
                      }))
                    }
                    className={INPUT_CLS}
                  />
                </div>

                <div className="space-y-2 border-t border-zinc-800/80 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      Liens du menu
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            navbar: {
                              ...prev.theme.navbar,
                              links: [
                                ...prev.theme.navbar.links,
                                {
                                  id: generateHomeId(),
                                  label: "",
                                  url: "#accueil",
                                },
                              ],
                            },
                          },
                        }))
                      }
                      className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:border-indigo-500/40"
                    >
                      + Lien
                    </button>
                  </div>

                  {availableAnchors.length > 0 && (
                    <p className="text-[10px] text-zinc-500">
                      Ancres disponibles :{" "}
                      {availableAnchors.map((a) => `#${a}`).join(", ")}
                    </p>
                  )}

                  {config.theme.navbar.links.map((lnk, idx) => (
                    <div
                      key={lnk.id}
                      className="grid grid-cols-[1fr_1fr_auto] gap-2"
                    >
                      <input
                        type="text"
                        value={lnk.label}
                        onChange={(e) =>
                          updateConfig((prev) => {
                            const next = [...prev.theme.navbar.links];
                            next[idx] = { ...lnk, label: e.target.value };
                            return {
                              ...prev,
                              theme: {
                                ...prev.theme,
                                navbar: { ...prev.theme.navbar, links: next },
                              },
                            };
                          })
                        }
                        placeholder="Libellé"
                        className={INPUT_CLS}
                      />
                      <input
                        type="text"
                        value={lnk.url}
                        onChange={(e) =>
                          updateConfig((prev) => {
                            const next = [...prev.theme.navbar.links];
                            next[idx] = { ...lnk, url: e.target.value };
                            return {
                              ...prev,
                              theme: {
                                ...prev.theme,
                                navbar: { ...prev.theme.navbar, links: next },
                              },
                            };
                          })
                        }
                        placeholder="#projets"
                        className={INPUT_CLS}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateConfig((prev) => ({
                            ...prev,
                            theme: {
                              ...prev.theme,
                              navbar: {
                                ...prev.theme.navbar,
                                links: prev.theme.navbar.links.filter(
                                  (item) => item.id !== lnk.id
                                ),
                              },
                            },
                          }))
                        }
                        className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-2.5 text-xs text-rose-400"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-3 border-t border-zinc-800/80 pt-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                      Bouton CTA (libellé)
                    </label>
                    <input
                      type="text"
                      value={config.theme.navbar.cta.label}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            navbar: {
                              ...prev.theme.navbar,
                              cta: {
                                ...prev.theme.navbar.cta,
                                label: e.target.value,
                              },
                            },
                          },
                        }))
                      }
                      className={INPUT_CLS}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                      Bouton CTA (URL)
                    </label>
                    <input
                      type="text"
                      value={config.theme.navbar.cta.url}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            navbar: {
                              ...prev.theme.navbar,
                              cta: {
                                ...prev.theme.navbar.cta,
                                url: e.target.value,
                              },
                            },
                          },
                        }))
                      }
                      className={INPUT_CLS}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2 : STYLE & RÉSEAUX */}
            {sidebarTab === "theme" && (
              <div className="space-y-5 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4 sm:p-5">
                <div>
                  <p className="mb-2 text-xs font-semibold text-zinc-900 dark:text-white">
                    Couleur principale
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {HOME_ACCENT_OPTIONS.map((opt) => {
                      const active = config.theme.accentColor === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            updateConfig((prev) => ({
                              ...prev,
                              theme: { ...prev.theme, accentColor: opt.id },
                            }))
                          }
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                            active
                              ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-950 dark:text-white"
                              : "border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-700"
                          }`}
                        >
                          <span
                            className={`h-3.5 w-3.5 rounded-full ${opt.swatch}`}
                          />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold text-zinc-900 dark:text-white">
                    Ambiance de fond
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                    {HOME_BACKGROUND_OPTIONS.map((bg) => (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() =>
                          updateConfig((prev) => ({
                            ...prev,
                            theme: { ...prev.theme, backgroundStyle: bg.id },
                          }))
                        }
                        className={`rounded-xl border px-2.5 py-2 text-[11px] font-medium transition ${
                          config.theme.backgroundStyle === bg.id
                            ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                            : "border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        {bg.label}
                      </button>
                    ))}
                  </div>

                  {(config.theme.backgroundStyle === "grid" ||
                    config.theme.backgroundStyle === "dots") && (
                    <div className="mt-3 space-y-3 rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3">
                      <div>
                        <div className="mb-1.5 flex items-center justify-between text-[11px]">
                          <label
                            htmlFor="pattern-opacity-light"
                            className="font-medium text-zinc-300"
                          >
                            Visibilité (thème clair)
                          </label>
                          <span className="font-mono font-semibold text-indigo-400">
                            {config.theme.patternOpacityLight}%
                          </span>
                        </div>
                        <input
                          id="pattern-opacity-light"
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={config.theme.patternOpacityLight}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              theme: {
                                ...prev.theme,
                                patternOpacityLight: Number(e.target.value),
                              },
                            }))
                          }
                          className="h-2 w-full cursor-pointer accent-indigo-500"
                        />
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between text-[11px]">
                          <label
                            htmlFor="pattern-opacity-dark"
                            className="font-medium text-zinc-300"
                          >
                            Visibilité (thème sombre)
                          </label>
                          <span className="font-mono font-semibold text-indigo-400">
                            {config.theme.patternOpacityDark}%
                          </span>
                        </div>
                        <input
                          id="pattern-opacity-dark"
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={config.theme.patternOpacityDark}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              theme: {
                                ...prev.theme,
                                patternOpacityDark: Number(e.target.value),
                              },
                            }))
                          }
                          className="h-2 w-full cursor-pointer accent-indigo-500"
                        />
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between text-[11px]">
                          <label
                            htmlFor="pattern-size"
                            className="font-medium text-zinc-300"
                          >
                            {config.theme.backgroundStyle === "grid"
                              ? "Épaisseur des lignes"
                              : "Grosseur des points"}
                          </label>
                          <span className="font-mono font-semibold text-indigo-400">
                            {config.theme.patternSize}px
                          </span>
                        </div>
                        <input
                          id="pattern-size"
                          type="range"
                          min={1}
                          max={30}
                          step={1}
                          value={config.theme.patternSize}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              theme: {
                                ...prev.theme,
                                patternSize: Number(e.target.value),
                              },
                            }))
                          }
                          className="h-2 w-full cursor-pointer accent-indigo-500"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="mb-2 text-xs font-semibold text-zinc-900 dark:text-white">
                      Style des cartes
                    </p>
                    <div className="grid grid-cols-3 gap-1">
                      {HOME_CARD_STYLE_OPTIONS.map((cs) => (
                        <button
                          key={cs.id}
                          type="button"
                          onClick={() =>
                            updateConfig((prev) => ({
                              ...prev,
                              theme: { ...prev.theme, cardStyle: cs.id },
                            }))
                          }
                          className={`rounded-lg border py-1.5 text-[11px] font-medium ${
                            config.theme.cardStyle === cs.id
                              ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                              : "border-zinc-800 bg-zinc-950/70 text-zinc-400"
                          }`}
                        >
                          {cs.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold text-zinc-900 dark:text-white">
                      Arrondis
                    </p>
                    <div className="grid grid-cols-3 gap-1">
                      {HOME_RADIUS_OPTIONS.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() =>
                            updateConfig((prev) => ({
                              ...prev,
                              theme: { ...prev.theme, radius: r.id },
                            }))
                          }
                          className={`rounded-lg border py-1.5 text-[11px] font-medium ${
                            config.theme.radius === r.id
                              ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                              : "border-zinc-800 bg-zinc-950/70 text-zinc-400"
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="mb-2 text-xs font-semibold text-zinc-900 dark:text-white">
                      Typographie
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {HOME_FONT_OPTIONS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() =>
                            updateConfig((prev) => ({
                              ...prev,
                              theme: { ...prev.theme, fontStyle: f.id },
                            }))
                          }
                          className={`rounded-lg border py-1.5 text-[11px] font-medium ${
                            config.theme.fontStyle === f.id
                              ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                              : "border-zinc-800 bg-zinc-950/70 text-zinc-400"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold text-zinc-900 dark:text-white">
                      Espacement
                    </p>
                    <div className="grid grid-cols-3 gap-1">
                      {HOME_SPACING_OPTIONS.map((sp) => (
                        <button
                          key={sp.id}
                          type="button"
                          onClick={() =>
                            updateConfig((prev) => ({
                              ...prev,
                              theme: { ...prev.theme, spacing: sp.id },
                            }))
                          }
                          className={`rounded-lg border py-1.5 text-[10px] font-medium ${
                            config.theme.spacing === sp.id
                              ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                              : "border-zinc-800 bg-zinc-950/70 text-zinc-400"
                          }`}
                        >
                          {sp.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="mb-2 text-xs font-semibold text-zinc-900 dark:text-white">
                      Effet au survol
                    </p>
                    <div className="grid grid-cols-3 gap-1">
                      {HOME_HOVER_OPTIONS.map((hv) => (
                        <button
                          key={hv.id}
                          type="button"
                          onClick={() =>
                            updateConfig((prev) => ({
                              ...prev,
                              theme: { ...prev.theme, hoverEffect: hv.id },
                            }))
                          }
                          className={`rounded-lg border py-1.5 text-[10px] font-medium ${
                            config.theme.hoverEffect === hv.id
                              ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                              : "border-zinc-800 bg-zinc-950/70 text-zinc-400"
                          }`}
                        >
                          {hv.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold text-zinc-900 dark:text-white">
                      Style des titres
                    </p>
                    <div className="grid grid-cols-3 gap-1">
                      {HOME_HEADING_STYLE_OPTIONS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() =>
                            updateConfig((prev) => ({
                              ...prev,
                              theme: { ...prev.theme, headingStyle: hs.id },
                            }))
                          }
                          className={`rounded-lg border py-1.5 text-[10px] font-medium ${
                            config.theme.headingStyle === hs.id
                              ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                              : "border-zinc-800 bg-zinc-950/70 text-zinc-400"
                          }`}
                        >
                          {hs.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="mb-2 text-xs font-semibold text-zinc-900 dark:text-white">
                      Alignement Hero
                    </p>
                    <div className="flex gap-1.5">
                      {(
                        [
                          { id: "left", label: "Gauche" },
                          { id: "center", label: "Centré" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            updateConfig((prev) => ({
                              ...prev,
                              theme: { ...prev.theme, heroAlignment: opt.id },
                            }))
                          }
                          className={`flex-1 rounded-xl border py-2 text-[11px] font-medium ${
                            config.theme.heroAlignment === opt.id
                              ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                              : "border-zinc-800 bg-zinc-950/70 text-zinc-400"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold text-zinc-900 dark:text-white">
                      Largeur de page
                    </p>
                    <div className="grid grid-cols-3 gap-1">
                      {(
                        [
                          { id: "normal", label: "Étroit" },
                          { id: "wide", label: "Large" },
                          { id: "full", label: "Max" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            updateConfig((prev) => ({
                              ...prev,
                              theme: { ...prev.theme, containerWidth: opt.id },
                            }))
                          }
                          className={`rounded-lg border py-2 text-[10px] font-medium ${
                            config.theme.containerWidth === opt.id
                              ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                              : "border-zinc-800 bg-zinc-950/70 text-zinc-400"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Réseaux sociaux */}
                <div className="space-y-2 border-t border-zinc-800/80 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-900 dark:text-white">
                      Réseaux sociaux
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            socials: [
                              ...prev.theme.socials,
                              {
                                id: generateHomeId(),
                                icon: "",
                                label: "",
                                url: "",
                              },
                            ],
                          },
                        }))
                      }
                      className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-200"
                    >
                      + Réseau
                    </button>
                  </div>

                  {config.theme.socials.map((soc, idx) => {
                    const lightLogo =
                      previewUrls[`social_${soc.id}`] || soc.logoUrl || "";
                    const darkLogo =
                      previewUrls[`social_dark_${soc.id}`] ||
                      soc.logoUrlDark ||
                      "";
                    return (
                      <div
                        key={soc.id}
                        className="space-y-2 rounded-xl border border-zinc-800/80 bg-zinc-950/50 p-2.5"
                      >
                        <div className="grid grid-cols-[0.9fr_1.3fr_auto] gap-1.5">
                          <input
                            type="text"
                            value={soc.label}
                            onChange={(e) =>
                              updateConfig((prev) => {
                                const next = [...prev.theme.socials];
                                next[idx] = { ...soc, label: e.target.value };
                                return {
                                  ...prev,
                                  theme: { ...prev.theme, socials: next },
                                };
                              })
                            }
                            placeholder="GitHub"
                            className={INPUT_CLS}
                          />
                          <input
                            type="text"
                            value={soc.url}
                            onChange={(e) =>
                              updateConfig((prev) => {
                                const next = [...prev.theme.socials];
                                next[idx] = { ...soc, url: e.target.value };
                                return {
                                  ...prev,
                                  theme: { ...prev.theme, socials: next },
                                };
                              })
                            }
                            placeholder="https://..."
                            className={INPUT_CLS}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateConfig((prev) => ({
                                ...prev,
                                theme: {
                                  ...prev.theme,
                                  socials: prev.theme.socials.filter(
                                    (item) => item.id !== soc.id
                                  ),
                                },
                              }))
                            }
                            className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-2 text-xs text-rose-400"
                          >
                            ×
                          </button>
                        </div>

                        {/* Logos clair / sombre du réseau */}
                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-white px-2 py-1.5">
                            <div className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded">
                              {lightLogo ? (
                                <img
                                  src={lightLogo}
                                  alt={`${soc.label} clair`}
                                  className="h-full w-full object-contain"
                                />
                              ) : (
                                <span className="text-[9px] font-semibold text-neutral-400">
                                  C
                                </span>
                              )}
                            </div>
                            <label className="min-w-0 flex-1 cursor-pointer truncate text-[10px] font-medium text-neutral-700 hover:text-indigo-600">
                              Logo clair
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
                                onChange={(e) => {
                                  const f = e.target.files?.[0] ?? null;
                                  e.target.value = "";
                                  handleSelectImage(`social_${soc.id}`, f);
                                }}
                                className="sr-only"
                              />
                            </label>
                            {lightLogo && (
                              <button
                                type="button"
                                onClick={() => {
                                  handleSelectImage(`social_${soc.id}`, null);
                                  updateConfig((prev) => {
                                    const next = [...prev.theme.socials];
                                    next[idx] = { ...soc, logoUrl: "" };
                                    return {
                                      ...prev,
                                      theme: { ...prev.theme, socials: next },
                                    };
                                  });
                                }}
                                className="text-[11px] font-bold text-rose-500"
                              >
                                ×
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-[#09090b] px-2 py-1.5">
                            <div className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded">
                              {darkLogo ? (
                                <img
                                  src={darkLogo}
                                  alt={`${soc.label} sombre`}
                                  className="h-full w-full object-contain"
                                />
                              ) : (
                                <span className="text-[9px] font-semibold text-zinc-500">
                                  S
                                </span>
                              )}
                            </div>
                            <label className="min-w-0 flex-1 cursor-pointer truncate text-[10px] font-medium text-zinc-300 hover:text-indigo-400">
                              Logo sombre
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
                                onChange={(e) => {
                                  const f = e.target.files?.[0] ?? null;
                                  e.target.value = "";
                                  handleSelectImage(`social_dark_${soc.id}`, f);
                                }}
                                className="sr-only"
                              />
                            </label>
                            {darkLogo && (
                              <button
                                type="button"
                                onClick={() => {
                                  handleSelectImage(
                                    `social_dark_${soc.id}`,
                                    null
                                  );
                                  updateConfig((prev) => {
                                    const next = [...prev.theme.socials];
                                    next[idx] = { ...soc, logoUrlDark: "" };
                                    return {
                                      ...prev,
                                      theme: { ...prev.theme, socials: next },
                                    };
                                  });
                                }}
                                className="text-[11px] font-bold text-rose-400"
                              >
                                ×
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pied de page */}
                <div className="space-y-2.5 border-t border-zinc-800/80 pt-4">
                  <label className="flex cursor-pointer items-center justify-between text-xs font-medium text-zinc-200">
                    <span>Afficher le pied de page</span>
                    <input
                      type="checkbox"
                      checked={config.theme.showFooter}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            showFooter: e.target.checked,
                          },
                        }))
                      }
                      className="h-4 w-4 accent-indigo-600"
                    />
                  </label>
                  {config.theme.showFooter && (
                    <>
                      <input
                        type="text"
                        value={config.theme.footerText}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            theme: {
                              ...prev.theme,
                              footerText: e.target.value,
                            },
                          }))
                        }
                        className={INPUT_CLS}
                      />
                      <label className="flex cursor-pointer items-center justify-between text-[11px] text-zinc-300">
                        <span>Afficher les réseaux dans le footer</span>
                        <input
                          type="checkbox"
                          checked={config.theme.showSocialsInFooter}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              theme: {
                                ...prev.theme,
                                showSocialsInFooter: e.target.checked,
                              },
                            }))
                          }
                          className="h-3.5 w-3.5 accent-indigo-600"
                        />
                      </label>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3 : SECTIONS */}
            {sidebarTab === "sections" && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4">
                  <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Ajouter une section
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {HOME_SECTION_TYPES.map((type) => {
                      const meta = HOME_SECTION_REGISTRY[type];
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => addSection(type)}
                          title={meta.desc}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950/80 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:border-indigo-500/50 hover:bg-indigo-500/15"
                        >
                          <span>{meta.icon}</span>
                          <span>+ {meta.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {config.sections.map((section, idx) => {
                    const meta = HOME_SECTION_REGISTRY[section.type];
                    const isExpanded = expandedId === section.id;

                    return (
                      <div
                        key={section.id}
                        className={`rounded-2xl border bg-zinc-900/40 transition ${
                          section.enabled
                            ? "border-zinc-800/80"
                            : "border-zinc-800/50 opacity-65"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedId(isExpanded ? null : section.id)
                            }
                            className="flex min-w-0 flex-1 items-center gap-2 text-left"
                          >
                            <span className="text-sm">{meta.icon}</span>
                            <span className="truncate text-xs font-semibold text-zinc-900 dark:text-white">
                              {meta.label}
                            </span>
                            {!section.enabled && (
                              <span className="rounded-md bg-zinc-800 px-1.5 py-0.5 text-[9px] text-zinc-400">
                                Masqué
                              </span>
                            )}
                          </button>

                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => toggleSectionEnabled(section.id)}
                              title={
                                section.enabled
                                  ? "Masquer sur le site"
                                  : "Afficher sur le site"
                              }
                              className="rounded-lg border border-zinc-800 bg-zinc-950 px-1.5 py-1 text-[11px] text-zinc-300 hover:bg-zinc-800"
                            >
                              {section.enabled ? "Visible" : "Masqué"}
                            </button>
                            <button
                              type="button"
                              onClick={() => moveSection(idx, -1)}
                              disabled={idx === 0}
                              title="Monter"
                              className="rounded-lg border border-zinc-800 bg-zinc-950 px-1.5 py-1 text-[11px] text-zinc-300 hover:bg-zinc-800 disabled:opacity-35"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              onClick={() => moveSection(idx, 1)}
                              disabled={idx === config.sections.length - 1}
                              title="Descendre"
                              className="rounded-lg border border-zinc-800 bg-zinc-950 px-1.5 py-1 text-[11px] text-zinc-300 hover:bg-zinc-800 disabled:opacity-35"
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={() => duplicateSection(idx)}
                              title="Dupliquer"
                              className="rounded-lg border border-zinc-800 bg-zinc-950 px-1.5 py-1 text-[11px] text-zinc-300 hover:bg-zinc-800"
                            >
                              ⧉
                            </button>
                            <button
                              type="button"
                              onClick={() => removeSection(section.id)}
                              disabled={config.sections.length <= 1}
                              title="Supprimer"
                              className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-1.5 py-1 text-[11px] text-rose-400 hover:bg-rose-500/20 disabled:opacity-35"
                            >
                              ✕
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <HomeSectionEditor
                            section={section}
                            onChange={updateSection}
                            imagePreviewUrl={previewUrls[section.id]}
                            imagePreviewDarkUrl={previewUrls[`${section.id}_dark`]}
                            onSelectImage={handleSelectImage}
                            onClearImage={handleClearImage}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Panneau Aperçu en direct (container queries actives !) */}
        {viewMode !== "edit" && (
          <div className="min-w-0">
            <div className="sticky top-4 overflow-hidden rounded-2xl border border-zinc-800/90 shadow-2xl">
              <div className="flex items-center justify-between gap-2 border-b border-zinc-800 bg-zinc-900/90 px-4 py-2 text-[11px] text-zinc-400">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
                </div>
                <span className="truncate font-mono text-[10px] text-zinc-500">
                  Aperçu en direct — {deviceLabel}
                </span>
                <span className="text-[10px] uppercase text-zinc-500">
                  {previewDevice}
                </span>
              </div>

              <div className="max-h-[80vh] overflow-y-auto overflow-x-hidden overscroll-contain bg-neutral-200/60 p-0 sm:p-4 dark:bg-neutral-950/90">
                <div
                  className={`mx-auto w-full transition-all duration-200 ${deviceMaxWidth} ${
                    previewDevice !== "desktop"
                      ? "rounded-2xl border border-neutral-300 shadow-2xl overflow-x-clip dark:border-neutral-700"
                      : ""
                  }`}
                >
                  {sidebarTab === "maintenance" ? (
                    <MaintenanceScreen
                      maintenance={config.theme.maintenance}
                      accentColor={config.theme.accentColor}
                    />
                  ) : (
                    <HomeRenderer
                      config={config}
                      projects={projects}
                      skills={skills}
                      sectionImageOverrides={previewUrls}
                      showCompanion={false}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation modèle par défaut */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setConfirmReset(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#0d0d12] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-zinc-900 dark:text-white">
              Charger le modèle par défaut ?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Cela remplacera les sections actuellement dans l&apos;éditeur.
              Rien ne sera modifié sur le site public tant que tu n&apos;auras
              pas cliqué sur{" "}
              <strong className="text-zinc-200">
                Enregistrer &amp; Publier
              </strong>
              .
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-300"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleResetDefault}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500"
              >
                Charger le modèle
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
