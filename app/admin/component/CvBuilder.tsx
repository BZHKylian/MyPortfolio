"use client";

import { useState } from "react";
import CvDocument from "@/app/components/Cv/CvDocument";
import {
  CV_ACCENT_HEX,
  CvConfig,
  CvResolvedData,
  resolveCvFooterLinks,
  resolveCvPhotoUrl,
} from "@/lib/cv-config";
import {
  downloadCvPng,
  downloadLinkedinBannerPng,
  downloadSignaturePng,
  generateCvHtml,
  generateSignatureHtml,
} from "@/lib/cv-export";
import { generateHomeId } from "@/lib/home-config";
import { StringListEditor } from "./projects/ProjectFormControls";

const INPUT_CLS =
  "w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 transition focus:border-indigo-500 focus:outline-none";

/**
 * Générateur interactif de CV (synchronisé avec les projets `showOnCv`,
 * les compétences et les sections Expérience/Formation de l'accueil)
 * et de signature / footer de mail HTML/PNG.
 */
export default function CvBuilder({
  initialData,
}: {
  initialData: CvResolvedData;
}) {
  const [config, setConfig] = useState<CvConfig>(() => {
    // Pré-remplit selectedProjectIds depuis les projets marqués `showOnCv` si vide
    if (initialData.config.selectedProjectIds.length > 0) {
      return initialData.config;
    }
    return {
      ...initialData.config,
      selectedProjectIds: initialData.allProjects
        .filter((p) => p.showOnCv)
        .map((p) => p.publicId),
    };
  });
  const [activeTab, setActiveTab] = useState<"cv" | "signature" | "linkedin">(
    "cv"
  );
  const [bannerShowTech, setBannerShowTech] = useState(true);
  const [bannerShowAvailability, setBannerShowAvailability] = useState(true);
  const [bannerShowSite, setBannerShowSite] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const resolvedPhotoUrl = resolveCvPhotoUrl(config, initialData.heroImageUrl);
  const detectedFooterLinks = resolveCvFooterLinks(
    { footerLinkedinUrl: "", footerGithubUrl: "" },
    initialData.socials
  );

  const selectedSet = new Set(config.selectedProjectIds);
  const selectedProjects = initialData.allProjects.filter((p) =>
    selectedSet.has(p.publicId)
  );

  const liveData: CvResolvedData = {
    ...initialData,
    config,
    projects: selectedProjects,
  };

  function toggleProjectOnCv(publicId: string) {
    updateConfig((prev) => {
      const exists = prev.selectedProjectIds.includes(publicId);
      return {
        ...prev,
        selectedProjectIds: exists
          ? prev.selectedProjectIds.filter((id) => id !== publicId)
          : [...prev.selectedProjectIds, publicId],
      };
    });
  }

  async function handleDownloadCvPng() {
    setExportingPng(true);
    try {
      await downloadCvPng(liveData);
    } finally {
      setExportingPng(false);
    }
  }

  const signatureHtml = generateSignatureHtml(liveData);

  function updateConfig(updater: (prev: CvConfig) => CvConfig) {
    setConfig((prev) => updater(prev));
    setDirty(true);
    setFeedback(null);
  }

  function flashCopied(key: string) {
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2200);
  }

  async function copyText(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      flashCopied(key);
    } catch {
      setFeedback({
        type: "error",
        message: "Impossible de copier automatiquement dans le presse-papiers.",
      });
    }
  }

  async function copySignatureRich() {
    try {
      if (typeof ClipboardItem !== "undefined") {
        const htmlBlob = new Blob([signatureHtml], { type: "text/html" });
        const textBlob = new Blob(
          [
            `${config.signatureGreeting}\n${config.fullName} — ${config.headline}\n${[config.email, config.phone, config.location, config.website].filter(Boolean).join(" • ")}`,
          ],
          { type: "text/plain" }
        );
        await navigator.clipboard.write([
          new ClipboardItem({ "text/html": htmlBlob, "text/plain": textBlob }),
        ]);
        flashCopied("sig-rich");
        return;
      }
      await copyText("sig-rich", signatureHtml);
    } catch {
      await copyText("sig-rich", signatureHtml);
    }
  }

  async function handlePhotoUpload(file: File | undefined) {
    if (!file) return;
    setUploadingPhoto(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/cv/photo", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Erreur lors de l'upload de la photo.",
        });
        return;
      }
      setConfig((prev) => ({ ...prev, photoUrl: String(data.photoUrl ?? "") }));
      setFeedback({
        type: "success",
        message: "Photo mise à jour pour le CV, la signature et la bannière !",
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Erreur réseau lors de l'upload de la photo.",
      });
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleResetPhoto() {
    setUploadingPhoto(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/cv/photo", { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFeedback({
          type: "error",
          message: data.error || "Erreur lors de la réinitialisation.",
        });
        return;
      }
      setConfig((prev) => ({ ...prev, photoUrl: "" }));
      setFeedback({
        type: "success",
        message: "Photo réinitialisée sur celle de la page d'accueil.",
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Erreur réseau lors de la réinitialisation.",
      });
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/cv", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Erreur lors de la sauvegarde.",
        });
        return;
      }
      setConfig(data.config as CvConfig);
      setDirty(false);
      setFeedback({
        type: "success",
        message: "Configuration du CV et de la signature enregistrée !",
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

  return (
    <div className="space-y-5">
      {/* Barre d'actions */}
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/50 p-3.5 backdrop-blur-md lg:flex-row lg:items-center lg:justify-between print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex flex-wrap rounded-xl border border-zinc-800 bg-zinc-950/80 p-1">
            {(
              [
                { id: "cv", label: "CV" },
                { id: "signature", label: "Signature Mail" },
                { id: "linkedin", label: "Bannière LinkedIn" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === tab.id
                    ? "bg-indigo-600 text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {dirty && (
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-700 dark:text-amber-300">
              Non enregistré
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeTab === "cv" ? (
            <>
              <button
                type="button"
                onClick={() => window.print()}
                title="Dans la fenêtre d'impression, choisis « Enregistrer au format PDF » (A4)"
                className="rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3 py-2 text-xs font-medium text-indigo-700 transition hover:bg-indigo-500/25 dark:text-indigo-200"
              >
                Exporter PDF (A4)
              </button>
              <button
                type="button"
                onClick={handleDownloadCvPng}
                disabled={exportingPng}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-50"
              >
                {exportingPng ? "Export PNG..." : "Télécharger PNG"}
              </button>
              <button
                type="button"
                onClick={() => copyText("cv-html", generateCvHtml(liveData))}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
              >
                {copiedKey === "cv-html" ? "HTML copié ✓" : "Copier HTML"}
              </button>
            </>
          ) : activeTab === "signature" ? (
            <>
              <button
                type="button"
                onClick={async () => {
                  setExportingPng(true);
                  try {
                    await downloadSignaturePng(liveData);
                  } finally {
                    setExportingPng(false);
                  }
                }}
                disabled={exportingPng}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-50"
              >
                {exportingPng ? "Export PNG..." : "Télécharger PNG"}
              </button>
              <button
                type="button"
                onClick={copySignatureRich}
                className="rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3 py-2 text-xs font-medium text-indigo-700 transition hover:bg-indigo-500/25 dark:text-indigo-200"
              >
                {copiedKey === "sig-rich"
                  ? "Rendu copié ✓"
                  : "Copier pour Gmail/Outlook"}
              </button>
              <button
                type="button"
                onClick={() => copyText("sig-html", signatureHtml)}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
              >
                {copiedKey === "sig-html" ? "Code copié ✓" : "Copier code HTML"}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={async () => {
                  setExportingPng(true);
                  try {
                    await downloadLinkedinBannerPng(liveData, {
                      showTech: bannerShowTech,
                      showAvailability: bannerShowAvailability,
                      showSite: bannerShowSite,
                      scale: 1,
                    });
                  } finally {
                    setExportingPng(false);
                  }
                }}
                disabled={exportingPng}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-50"
              >
                {exportingPng ? "Export PNG..." : "Télécharger PNG (1584×396)"}
              </button>
              <button
                type="button"
                onClick={async () => {
                  setExportingPng(true);
                  try {
                    await downloadLinkedinBannerPng(liveData, {
                      showTech: bannerShowTech,
                      showAvailability: bannerShowAvailability,
                      showSite: bannerShowSite,
                      scale: 3,
                    });
                  } finally {
                    setExportingPng(false);
                  }
                }}
                disabled={exportingPng}
                className="rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3.5 py-2 text-xs font-medium text-indigo-700 transition hover:bg-indigo-500/25 disabled:opacity-50 dark:text-indigo-200"
              >
                {exportingPng ? "Export PNG..." : "Télécharger PNG ×3"}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50"
          >
            {saving ? "Sauvegarde..." : "Enregistrer"}
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium print:hidden ${
            feedback.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Corps éditeur + aperçu */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[400px_1fr]">
        {/* Colonne édition */}
        <div className="space-y-4 print:hidden">
          {/* Détection automatique des sources */}
          <section className="space-y-2 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Sources détectées automatiquement
            </p>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2">
                <p className="text-zinc-500">Projets (CV)</p>
                <p className="font-bold text-white">
                  {selectedProjects.length} / {initialData.allProjects.length}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2">
                <p className="text-zinc-500">Compétences</p>
                <p className="font-bold text-white">
                  {initialData.skills.length} dispo
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2">
                <p className="text-zinc-500">Expériences (Accueil)</p>
                <p className="font-bold text-white">
                  {initialData.experiences.length} détectée(s)
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2">
                <p className="text-zinc-500">Formations (Accueil)</p>
                <p className="font-bold text-white">
                  {initialData.educations.length} détectée(s)
                </p>
              </div>
            </div>
          </section>

          {/* Identité commune (CV, Signature & Bannière) */}
          <section className="space-y-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Identité &amp; coordonnées
            </p>

            {/* Photo partagée CV / Signature / Bannière LinkedIn */}
            <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900">
                  {resolvedPhotoUrl ? (
                    <img
                      src={resolvedPhotoUrl}
                      alt={config.fullName}
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[10px] text-zinc-500">
                      Aucune
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-[11px] font-semibold text-zinc-200">
                    Photo commune (CV, signature &amp; bannière)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <label className="cursor-pointer rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 text-[10px] font-medium text-indigo-700 transition hover:bg-indigo-500/25 dark:text-indigo-200">
                      {uploadingPhoto ? "Envoi..." : "Choisir une photo"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        disabled={uploadingPhoto}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          void handlePhotoUpload(file);
                        }}
                        className="sr-only"
                      />
                    </label>
                    {config.photoUrl && (
                      <button
                        type="button"
                        disabled={uploadingPhoto}
                        onClick={() => void handleResetPhoto()}
                        className="rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[10px] font-medium text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-50"
                      >
                        Photo accueil
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <label className="flex cursor-pointer items-center justify-between pt-1 text-[11px] text-zinc-300">
                <span>Afficher la photo</span>
                <input
                  type="checkbox"
                  checked={config.showHeroImage}
                  onChange={(e) =>
                    updateConfig((p) => ({
                      ...p,
                      showHeroImage: e.target.checked,
                    }))
                  }
                  className="h-3.5 w-3.5 accent-indigo-600"
                />
              </label>
            </div>

            <input
              type="text"
              value={config.fullName}
              onChange={(e) =>
                updateConfig((p) => ({ ...p, fullName: e.target.value }))
              }
              placeholder="Nom complet"
              className={INPUT_CLS}
            />
            <input
              type="text"
              value={config.headline}
              onChange={(e) =>
                updateConfig((p) => ({ ...p, headline: e.target.value }))
              }
              placeholder="Titre / Poste"
              className={INPUT_CLS}
            />
            <input
              type="text"
              value={config.availability}
              onChange={(e) =>
                updateConfig((p) => ({ ...p, availability: e.target.value }))
              }
              placeholder="Ex. Recherche une alternance 2027"
              className={INPUT_CLS}
            />

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="email"
                value={config.email}
                onChange={(e) =>
                  updateConfig((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="Email"
                className={INPUT_CLS}
              />
              <input
                type="text"
                value={config.phone}
                onChange={(e) =>
                  updateConfig((p) => ({ ...p, phone: e.target.value }))
                }
                placeholder="Téléphone (optionnel)"
                className={INPUT_CLS}
              />
              <input
                type="text"
                value={config.location}
                onChange={(e) =>
                  updateConfig((p) => ({ ...p, location: e.target.value }))
                }
                placeholder="Localisation"
                className={INPUT_CLS}
              />
              <input
                type="url"
                value={config.website}
                onChange={(e) =>
                  updateConfig((p) => ({ ...p, website: e.target.value }))
                }
                placeholder="https://..."
                className={INPUT_CLS}
              />
              <input
                type="text"
                value={config.age}
                onChange={(e) =>
                  updateConfig((p) => ({ ...p, age: e.target.value }))
                }
                placeholder="Âge (ex. 19 ans)"
                className={INPUT_CLS}
              />
              <input
                type="text"
                value={config.mobility}
                onChange={(e) =>
                  updateConfig((p) => ({ ...p, mobility: e.target.value }))
                }
                placeholder="Mobilité / Permis (ex. Permis B)"
                className={INPUT_CLS}
              />
            </div>
          </section>

          {activeTab === "cv" ? (
            <section className="space-y-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Options du CV
              </p>

              <div className="flex gap-1.5">
                {(
                  [
                    { id: "dark-grid", label: "Grille sombre (Accueil)" },
                    { id: "accent", label: "Couleur thème" },
                  ] as const
                ).map((hs) => (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() =>
                      updateConfig((p) => ({ ...p, headerStyle: hs.id }))
                    }
                    className={`flex-1 rounded-xl border py-2 text-[11px] font-medium ${
                      config.headerStyle === hs.id
                        ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                        : "border-zinc-800 bg-zinc-950 text-zinc-400"
                    }`}
                  >
                    {hs.label}
                  </button>
                ))}
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-[11px] text-zinc-200">
                <span>Afficher la photo</span>
                <input
                  type="checkbox"
                  checked={config.showHeroImage}
                  onChange={(e) =>
                    updateConfig((p) => ({
                      ...p,
                      showHeroImage: e.target.checked,
                    }))
                  }
                  className="h-3.5 w-3.5 accent-indigo-600"
                />
              </label>

              <div className="flex gap-1.5">
                {(
                  [
                    { id: "sidebar", label: "Moderne (2 colonnes)" },
                    { id: "classic", label: "Classique (1 colonne)" },
                  ] as const
                ).map((layout) => (
                  <button
                    key={layout.id}
                    type="button"
                    onClick={() =>
                      updateConfig((p) => ({ ...p, layout: layout.id }))
                    }
                    className={`flex-1 rounded-xl border py-2 text-[11px] font-medium ${
                      config.layout === layout.id
                        ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                        : "border-zinc-800 bg-zinc-950 text-zinc-400"
                    }`}
                  >
                    {layout.label}
                  </button>
                ))}
              </div>

              <textarea
                rows={3}
                value={config.summary}
                onChange={(e) =>
                  updateConfig((p) => ({ ...p, summary: e.target.value }))
                }
                placeholder="Accroche / profil..."
                className={INPUT_CLS}
              />

              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { key: "isPublic", label: "Page /cv publique" },
                    { key: "showQuickInfo", label: "Infos pratiques" },
                    { key: "autoIncludeProjects", label: "Projets (CV)" },
                    { key: "autoIncludeExperience", label: "Expériences" },
                    { key: "autoIncludeEducation", label: "Formations" },
                    { key: "autoIncludeSkills", label: "Compétences" },
                    { key: "groupSkillsByCategory", label: "Catégoriser skills" },
                  ] as const
                ).map((opt) => (
                  <label
                    key={opt.key}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-[11px] text-zinc-200"
                  >
                    <span>{opt.label}</span>
                    <input
                      type="checkbox"
                      checked={config[opt.key]}
                      onChange={(e) =>
                        updateConfig((p) => ({
                          ...p,
                          [opt.key]: e.target.checked,
                        }))
                      }
                      className="h-3.5 w-3.5 accent-indigo-600"
                    />
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[10px] font-medium text-zinc-400">
                    Max projets
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={config.maxProjects}
                    onChange={(e) =>
                      updateConfig((p) => ({
                        ...p,
                        maxProjects: Math.min(
                          8,
                          Math.max(1, Number(e.target.value) || 4)
                        ),
                      }))
                    }
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-medium text-zinc-400">
                    Max compétences
                  </label>
                  <input
                    type="number"
                    min={4}
                    max={30}
                    value={config.maxSkills}
                    onChange={(e) =>
                      updateConfig((p) => ({
                        ...p,
                        maxSkills: Math.min(
                          30,
                          Math.max(4, Number(e.target.value) || 16)
                        ),
                      }))
                    }
                    className={INPUT_CLS}
                  />
                </div>
              </div>

              {/* Langues */}
              <div className="space-y-2 border-t border-zinc-800/80 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-zinc-300">
                    Langues
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateConfig((p) => ({
                        ...p,
                        languages: [
                          ...p.languages,
                          { id: generateHomeId(), name: "", level: "" },
                        ],
                      }))
                    }
                    className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] text-zinc-200"
                  >
                    + Langue
                  </button>
                </div>
                {config.languages.map((lang, idx) => (
                  <div
                    key={lang.id}
                    className="grid grid-cols-[1fr_1fr_auto] gap-1.5"
                  >
                    <input
                      type="text"
                      value={lang.name}
                      onChange={(e) =>
                        updateConfig((p) => {
                          const next = [...p.languages];
                          next[idx] = { ...lang, name: e.target.value };
                          return { ...p, languages: next };
                        })
                      }
                      placeholder="Ex. Anglais"
                      className={INPUT_CLS}
                    />
                    <input
                      type="text"
                      value={lang.level}
                      onChange={(e) =>
                        updateConfig((p) => {
                          const next = [...p.languages];
                          next[idx] = { ...lang, level: e.target.value };
                          return { ...p, languages: next };
                        })
                      }
                      placeholder="Ex. B2"
                      className={INPUT_CLS}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateConfig((p) => ({
                          ...p,
                          languages: p.languages.filter(
                            (l) => l.id !== lang.id
                          ),
                        }))
                      }
                      className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-2 text-xs text-rose-400"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              {/* Sélection directe des projets à afficher sur le CV */}
              <div className="space-y-2 border-t border-zinc-800/80 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-zinc-300">
                    Projets affichés sur le CV ({selectedProjects.length})
                  </span>
                </div>
                {initialData.allProjects.length === 0 ? (
                  <p className="text-[11px] italic text-zinc-500">
                    Aucun projet en base pour le moment.
                  </p>
                ) : (
                  <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
                    {initialData.allProjects.map((proj) => {
                      const checked = selectedSet.has(proj.publicId);
                      return (
                        <label
                          key={proj.publicId}
                          className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                            checked
                              ? "border-indigo-500/50 bg-indigo-500/10 text-white"
                              : "border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700"
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium">{proj.title}</p>
                            {proj.period && (
                              <p className="text-[10px] text-zinc-500">
                                {proj.period}
                              </p>
                            )}
                          </div>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleProjectOnCv(proj.publicId)}
                            className="h-4 w-4 shrink-0 accent-indigo-600"
                          />
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Autres expériences (hors informatique) */}
              <div className="space-y-2.5 border-t border-zinc-800/80 pt-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex cursor-pointer items-center gap-2 text-[11px] font-semibold text-zinc-300">
                    <input
                      type="checkbox"
                      checked={config.showOtherExperiences}
                      onChange={(e) =>
                        updateConfig((p) => ({
                          ...p,
                          showOtherExperiences: e.target.checked,
                        }))
                      }
                      className="h-3.5 w-3.5 accent-indigo-600"
                    />
                    <span>
                      Autres expériences ({config.otherExperiences.length})
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateConfig((p) => ({
                        ...p,
                        showOtherExperiences: true,
                        otherExperiences: [
                          ...p.otherExperiences,
                          {
                            id: generateHomeId(),
                            title: "",
                            organization: "",
                            period: "",
                            description: "",
                            skills: "",
                            visible: true,
                          },
                        ],
                      }))
                    }
                    className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:border-indigo-500/40"
                  >
                    + Ajouter
                  </button>
                </div>

                {config.otherExperiences.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`space-y-1.5 rounded-xl border p-3 transition ${
                      item.visible
                        ? "border-zinc-800 bg-zinc-950/60"
                        : "border-zinc-800/50 bg-zinc-950/30 opacity-60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex cursor-pointer items-center gap-1.5 text-[10px] font-medium text-zinc-400">
                        <input
                          type="checkbox"
                          checked={item.visible}
                          onChange={(e) =>
                            updateConfig((p) => {
                              const next = [...p.otherExperiences];
                              next[idx] = { ...item, visible: e.target.checked };
                              return { ...p, otherExperiences: next };
                            })
                          }
                          className="h-3 w-3 accent-indigo-600"
                        />
                        <span>{item.visible ? "Affichée" : "Masquée"}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          updateConfig((p) => ({
                            ...p,
                            otherExperiences: p.otherExperiences.filter(
                              (it) => it.id !== item.id
                            ),
                          }))
                        }
                        className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-2 py-0.5 text-[10px] text-rose-400"
                      >
                        Supprimer
                      </button>
                    </div>

                    <div className="grid grid-cols-[1fr_7.5rem] gap-1.5">
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          updateConfig((p) => {
                            const next = [...p.otherExperiences];
                            next[idx] = { ...item, title: e.target.value };
                            return { ...p, otherExperiences: next };
                          })
                        }
                        placeholder="Poste"
                        className={INPUT_CLS}
                      />
                      <input
                        type="text"
                        value={item.period}
                        onChange={(e) =>
                          updateConfig((p) => {
                            const next = [...p.otherExperiences];
                            next[idx] = { ...item, period: e.target.value };
                            return { ...p, otherExperiences: next };
                          })
                        }
                        placeholder="Période"
                        className={INPUT_CLS}
                      />
                    </div>
                    <input
                      type="text"
                      value={item.organization}
                      onChange={(e) =>
                        updateConfig((p) => {
                          const next = [...p.otherExperiences];
                          next[idx] = { ...item, organization: e.target.value };
                          return { ...p, otherExperiences: next };
                        })
                      }
                      placeholder="Entreprise / organisme"
                      className={INPUT_CLS}
                    />
                    <textarea
                      rows={2}
                      value={item.description}
                      onChange={(e) =>
                        updateConfig((p) => {
                          const next = [...p.otherExperiences];
                          next[idx] = { ...item, description: e.target.value };
                          return { ...p, otherExperiences: next };
                        })
                      }
                      placeholder="Description courte..."
                      className={INPUT_CLS}
                    />
                    <input
                      type="text"
                      value={item.skills}
                      onChange={(e) =>
                        updateConfig((p) => {
                          const next = [...p.otherExperiences];
                          next[idx] = { ...item, skills: e.target.value };
                          return { ...p, otherExperiences: next };
                        })
                      }
                      placeholder="Acquis (ex. Rigueur, ponctualité...)"
                      className={INPUT_CLS}
                    />
                  </div>
                ))}
              </div>

              {/* Sections personnalisées ajoutées au CV */}
              <div className="space-y-2.5 border-t border-zinc-800/80 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-zinc-300">
                    Sections personnalisées ({config.customSections.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateConfig((p) => ({
                        ...p,
                        customSections: [
                          ...p.customSections,
                          {
                            id: generateHomeId(),
                            title: "Certifications",
                            items: [
                              {
                                id: generateHomeId(),
                                title: "",
                                subtitle: "",
                                period: "",
                                description: "",
                              },
                            ],
                          },
                        ],
                      }))
                    }
                    className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:border-indigo-500/40"
                  >
                    + Section
                  </button>
                </div>

                {config.customSections.map((sec, sIdx) => (
                  <div
                    key={sec.id}
                    className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3"
                  >
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={sec.title}
                        onChange={(e) =>
                          updateConfig((p) => {
                            const next = [...p.customSections];
                            next[sIdx] = { ...sec, title: e.target.value };
                            return { ...p, customSections: next };
                          })
                        }
                        placeholder="Titre (ex. Certifications, Bénévolat...)"
                        className={INPUT_CLS}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateConfig((p) => ({
                            ...p,
                            customSections: p.customSections.filter(
                              (s) => s.id !== sec.id
                            ),
                          }))
                        }
                        className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-2.5 text-xs text-rose-400"
                      >
                        ×
                      </button>
                    </div>

                    {sec.items.map((item, iIdx) => (
                      <div
                        key={item.id}
                        className="space-y-1.5 rounded-lg border border-zinc-800/80 bg-zinc-900/40 p-2.5"
                      >
                        <div className="grid grid-cols-[1fr_6rem_auto] gap-1.5">
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) =>
                              updateConfig((p) => {
                                const next = [...p.customSections];
                                const items = [...sec.items];
                                items[iIdx] = {
                                  ...item,
                                  title: e.target.value,
                                };
                                next[sIdx] = { ...sec, items };
                                return { ...p, customSections: next };
                              })
                            }
                            placeholder="Titre / élément"
                            className={INPUT_CLS}
                          />
                          <input
                            type="text"
                            value={item.period}
                            onChange={(e) =>
                              updateConfig((p) => {
                                const next = [...p.customSections];
                                const items = [...sec.items];
                                items[iIdx] = {
                                  ...item,
                                  period: e.target.value,
                                };
                                next[sIdx] = { ...sec, items };
                                return { ...p, customSections: next };
                              })
                            }
                            placeholder="2026"
                            className={INPUT_CLS}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateConfig((p) => {
                                const next = [...p.customSections];
                                next[sIdx] = {
                                  ...sec,
                                  items: sec.items.filter(
                                    (it) => it.id !== item.id
                                  ),
                                };
                                return { ...p, customSections: next };
                              })
                            }
                            className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-2 text-xs text-rose-400"
                          >
                            ×
                          </button>
                        </div>
                        <input
                          type="text"
                          value={item.subtitle}
                          onChange={(e) =>
                            updateConfig((p) => {
                              const next = [...p.customSections];
                              const items = [...sec.items];
                              items[iIdx] = {
                                ...item,
                                subtitle: e.target.value,
                              };
                              next[sIdx] = { ...sec, items };
                              return { ...p, customSections: next };
                            })
                          }
                          placeholder="Organisme / sous-titre (optionnel)"
                          className={INPUT_CLS}
                        />
                        <textarea
                          rows={2}
                          value={item.description}
                          onChange={(e) =>
                            updateConfig((p) => {
                              const next = [...p.customSections];
                              const items = [...sec.items];
                              items[iIdx] = {
                                ...item,
                                description: e.target.value,
                              };
                              next[sIdx] = { ...sec, items };
                              return { ...p, customSections: next };
                            })
                          }
                          placeholder="Détails (optionnel)..."
                          className={INPUT_CLS}
                        />
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() =>
                        updateConfig((p) => {
                          const next = [...p.customSections];
                          next[sIdx] = {
                            ...sec,
                            items: [
                              ...sec.items,
                              {
                                id: generateHomeId(),
                                title: "",
                                subtitle: "",
                                period: "",
                                description: "",
                              },
                            ],
                          };
                          return { ...p, customSections: next };
                        })
                      }
                      className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[10px] font-medium text-zinc-300"
                    >
                      + Ajouter une ligne
                    </button>
                  </div>
                ))}
              </div>

              {/* Soft Skills (Savoir-être) */}
              <div className="space-y-2 border-t border-zinc-800/80 pt-3">
                <label className="flex cursor-pointer items-center justify-between text-[11px] font-semibold text-zinc-300">
                  <span>Soft Skills (Savoir-être)</span>
                  <input
                    type="checkbox"
                    checked={config.showSoftSkills}
                    onChange={(e) =>
                      updateConfig((p) => ({
                        ...p,
                        showSoftSkills: e.target.checked,
                      }))
                    }
                    className="h-3.5 w-3.5 accent-indigo-600"
                  />
                </label>
                {config.showSoftSkills && (
                  <StringListEditor
                    label=""
                    items={config.softSkills}
                    onChange={(softSkills) =>
                      updateConfig((p) => ({ ...p, softSkills }))
                    }
                    placeholder="Ex. Autonomie, Rigueur..."
                    bulletPrefix="dot"
                  />
                )}
              </div>

              {/* Pratique & Veille */}
              <div className="space-y-2 border-t border-zinc-800/80 pt-3">
                <label className="flex cursor-pointer items-center justify-between text-[11px] font-semibold text-zinc-300">
                  <span>Pratique / Veille (hors cursus)</span>
                  <input
                    type="checkbox"
                    checked={config.showPractice}
                    onChange={(e) =>
                      updateConfig((p) => ({
                        ...p,
                        showPractice: e.target.checked,
                      }))
                    }
                    className="h-3.5 w-3.5 accent-indigo-600"
                  />
                </label>
                {config.showPractice && (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={config.practiceTitle}
                      onChange={(e) =>
                        updateConfig((p) => ({
                          ...p,
                          practiceTitle: e.target.value,
                        }))
                      }
                      placeholder="Titre du bloc (ex. Pratique & Veille)"
                      className={INPUT_CLS}
                    />
                    <StringListEditor
                      label=""
                      items={config.practiceItems}
                      onChange={(practiceItems) =>
                        updateConfig((p) => ({ ...p, practiceItems }))
                      }
                      placeholder="Ex. Challenges CTF, VPS / Docker..."
                      bulletPrefix="dot"
                    />
                  </div>
                )}
              </div>

              <StringListEditor
                label="Centres d'intérêt"
                items={config.interests}
                onChange={(interests) =>
                  updateConfig((p) => ({ ...p, interests }))
                }
                placeholder="Ex. Open Source, Escalade..."
                bulletPrefix="dot"
              />

              {/* Pied de page discret (LinkedIn / GitHub) */}
              <div className="space-y-2.5 border-t border-zinc-800/80 pt-3">
                <label className="flex cursor-pointer items-center justify-between text-[11px] font-semibold text-zinc-300">
                  <span>Pied de page (LinkedIn &amp; GitHub)</span>
                  <input
                    type="checkbox"
                    checked={config.showFooterLinks}
                    onChange={(e) =>
                      updateConfig((p) => ({
                        ...p,
                        showFooterLinks: e.target.checked,
                      }))
                    }
                    className="h-3.5 w-3.5 accent-indigo-600"
                  />
                </label>

                {config.showFooterLinks && (
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={config.footerText}
                      onChange={(e) =>
                        updateConfig((p) => ({
                          ...p,
                          footerText: e.target.value,
                        }))
                      }
                      placeholder="Phrase d'accroche discrète en bas du CV..."
                      className={INPUT_CLS}
                    />
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="url"
                        value={config.footerLinkedinUrl}
                        onChange={(e) =>
                          updateConfig((p) => ({
                            ...p,
                            footerLinkedinUrl: e.target.value,
                          }))
                        }
                        placeholder={
                          detectedFooterLinks.linkedinUrl ||
                          "URL LinkedIn (auto depuis l'accueil)"
                        }
                        className={INPUT_CLS}
                      />
                      <input
                        type="url"
                        value={config.footerGithubUrl}
                        onChange={(e) =>
                          updateConfig((p) => ({
                            ...p,
                            footerGithubUrl: e.target.value,
                          }))
                        }
                        placeholder={
                          detectedFooterLinks.githubUrl ||
                          "URL GitHub (auto depuis l'accueil)"
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                  </div>
                )}
              </div>
            </section>
          ) : activeTab === "linkedin" ? (
            <section className="space-y-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Options bannière LinkedIn (1584 × 396 px)
              </p>
              <p className="text-[11px] leading-relaxed text-zinc-400">
                Reprend le quadrillage sombre et le dégradé de ton portfolio. La
                zone en bas à gauche reste volontairement dégagée pour ne pas
                être masquée par ta photo de profil LinkedIn.
              </p>
              <div className="space-y-2 pt-1">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-[11px] text-zinc-200">
                  <span>Afficher le badge disponibilité</span>
                  <input
                    type="checkbox"
                    checked={bannerShowAvailability}
                    onChange={(e) =>
                      setBannerShowAvailability(e.target.checked)
                    }
                    className="h-3.5 w-3.5 accent-indigo-600"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-[11px] text-zinc-200">
                  <span>Afficher la stack technique</span>
                  <input
                    type="checkbox"
                    checked={bannerShowTech}
                    onChange={(e) => setBannerShowTech(e.target.checked)}
                    className="h-3.5 w-3.5 accent-indigo-600"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-[11px] text-zinc-200">
                  <span>Afficher l&apos;adresse du site</span>
                  <input
                    type="checkbox"
                    checked={bannerShowSite}
                    onChange={(e) => setBannerShowSite(e.target.checked)}
                    className="h-3.5 w-3.5 accent-indigo-600"
                  />
                </label>
              </div>
            </section>
          ) : (
            <section className="space-y-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Options de la signature mail
              </p>

              <input
                type="text"
                value={config.signatureGreeting}
                onChange={(e) =>
                  updateConfig((p) => ({
                    ...p,
                    signatureGreeting: e.target.value,
                  }))
                }
                placeholder="Formule de politesse (ex. Cordialement,)"
                className={INPUT_CLS}
              />

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={config.signatureCtaLabel}
                  onChange={(e) =>
                    updateConfig((p) => ({
                      ...p,
                      signatureCtaLabel: e.target.value,
                    }))
                  }
                  placeholder="Bouton (ex. Voir mon portfolio)"
                  className={INPUT_CLS}
                />
                <input
                  type="url"
                  value={config.signatureCtaUrl}
                  onChange={(e) =>
                    updateConfig((p) => ({
                      ...p,
                      signatureCtaUrl: e.target.value,
                    }))
                  }
                  placeholder="https://..."
                  className={INPUT_CLS}
                />
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {(
                  [
                    { key: "signatureShowSocials", label: "Réseaux" },
                    { key: "signatureShowAvailability", label: "Badge dispo" },
                  ] as const
                ).map((opt) => (
                  <label
                    key={opt.key}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-[11px] text-zinc-200"
                  >
                    <span>{opt.label}</span>
                    <input
                      type="checkbox"
                      checked={config[opt.key]}
                      onChange={(e) =>
                        updateConfig((p) => ({
                          ...p,
                          [opt.key]: e.target.checked,
                        }))
                      }
                      className="h-3.5 w-3.5 accent-indigo-600"
                    />
                  </label>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Colonne aperçu */}
        <div className="min-w-0 space-y-4">
          {activeTab === "cv" ? (
            <div className="max-h-[82vh] overflow-y-auto rounded-2xl border border-zinc-800/80 bg-neutral-200/60 p-4 sm:p-6 dark:bg-neutral-950/80 print:max-h-none print:overflow-visible print:border-0 print:bg-white print:p-0">
              <CvDocument data={liveData} />
            </div>
          ) : activeTab === "linkedin" ? (
            <div className="space-y-3">
              <div className="overflow-hidden rounded-2xl border border-zinc-800 shadow-2xl">
                <div className="relative aspect-[4/1] w-full overflow-hidden bg-[#09090b] p-6 sm:p-8">
                  <div
                    className="pointer-events-none absolute inset-0 opacity-35"
                    style={{
                      backgroundImage:
                        "linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)",
                      backgroundSize: "26px 26px",
                    }}
                  />
                  <div
                    className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full opacity-40 blur-3xl"
                    style={{
                      backgroundColor: CV_ACCENT_HEX[initialData.accentColor].primary,
                    }}
                  />
                  <div className="relative z-10 flex h-full flex-col justify-center pl-[29%]">
                    {bannerShowAvailability && config.availability && (
                      <span
                        className="mb-2 inline-flex w-fit rounded-full border px-3 py-0.5 text-[11px] font-semibold text-white"
                        style={{
                          borderColor: `${CV_ACCENT_HEX[initialData.accentColor].primary}88`,
                          backgroundColor: `${CV_ACCENT_HEX[initialData.accentColor].primary}30`,
                        }}
                      >
                        {config.availability}
                      </span>
                    )}
                    <p
                      className="text-2xl font-extrabold tracking-tight sm:text-4xl"
                      style={{
                        backgroundImage: `linear-gradient(90deg, ${CV_ACCENT_HEX[initialData.accentColor].primary}, ${CV_ACCENT_HEX[initialData.accentColor].gradEnd})`,
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                      }}
                    >
                      {config.fullName}
                    </p>
                    <p className="mt-1 text-xs font-medium text-white/90 sm:text-base">
                      {config.headline}
                    </p>
                    {bannerShowTech && initialData.skills.length > 0 && (
                      <div className="mt-2.5 hidden flex-wrap gap-1.5 sm:flex">
                        {initialData.skills.slice(0, 6).map((skill) => (
                          <span
                            key={skill._id}
                            className="rounded-md border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-200"
                          >
                            {skill.name}
                          </span>
                        ))}
                      </div>
                    )}
                    {bannerShowSite && config.website && (
                      <span
                        className="mt-2 inline-block w-fit text-xs font-semibold sm:text-sm"
                        style={{
                          backgroundImage: `linear-gradient(90deg, ${CV_ACCENT_HEX[initialData.accentColor].primary}, ${CV_ACCENT_HEX[initialData.accentColor].gradEnd})`,
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                        }}
                      >
                        {config.website
                          .replace(/^https?:\/\//, "")
                          .replace(/\/+$/, "")}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-zinc-500">
                Export haute netteté (3× — 4752×1188 px). Le contenu est décalé
                à droite pour rester bien dégagé de la photo de profil LinkedIn.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl border border-zinc-800/80 bg-white p-6 text-neutral-900 shadow-xl sm:p-8">
                <p className="mb-4 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                  Aperçu tel qu&apos;affiché dans un email
                </p>
                <div dangerouslySetInnerHTML={{ __html: signatureHtml }} />
              </div>

              <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Code HTML à copier-coller
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText("sig-code-box", signatureHtml)}
                    className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] text-zinc-200 hover:bg-zinc-800"
                  >
                    {copiedKey === "sig-code-box" ? "Copié ✓" : "Copier"}
                  </button>
                </div>
                <pre className="max-h-64 overflow-auto rounded-xl border border-zinc-800 bg-zinc-900/70 p-3 font-mono text-[11px] leading-relaxed text-zinc-300">
                  <code>{signatureHtml}</code>
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
