"use client";

import { useState } from "react";
import CvDocument from "@/app/components/Cv/CvDocument";
import { CvConfig, CvResolvedData } from "@/lib/cv-config";
import {
  downloadCvPng,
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
  const [config, setConfig] = useState<CvConfig>(initialData.config);
  const [activeTab, setActiveTab] = useState<"cv" | "signature">("cv");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const liveData: CvResolvedData = {
    ...initialData,
    config,
  };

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
          <div className="inline-flex rounded-xl border border-zinc-800 bg-zinc-950/80 p-1">
            {(
              [
                { id: "cv", label: "📄 Générateur de CV" },
                { id: "signature", label: "✉️ Signature / Footer Mail" },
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
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
              >
                Imprimer / PDF
              </button>
              <button
                type="button"
                onClick={() => downloadCvPng(liveData)}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
              >
                Télécharger PNG
              </button>
              <button
                type="button"
                onClick={() => copyText("cv-html", generateCvHtml(liveData))}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
              >
                {copiedKey === "cv-html" ? "HTML copié ✓" : "Copier HTML"}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => downloadSignaturePng(liveData)}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
              >
                Télécharger PNG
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
                  {initialData.projects.length} sélectionné(s)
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

          {/* Identité commune (CV & Signature) */}
          <section className="space-y-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Identité &amp; coordonnées
            </p>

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
                    { key: "autoIncludeProjects", label: "Projets (CV)" },
                    { key: "autoIncludeExperience", label: "Expériences" },
                    { key: "autoIncludeEducation", label: "Formations" },
                    { key: "autoIncludeSkills", label: "Compétences" },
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

              <StringListEditor
                label="Centres d'intérêt"
                items={config.interests}
                onChange={(interests) =>
                  updateConfig((p) => ({ ...p, interests }))
                }
                placeholder="Ex. Open Source, Escalade..."
                bulletPrefix="dot"
              />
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

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(
                  [
                    { key: "signatureShowLogo", label: "Logo" },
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
