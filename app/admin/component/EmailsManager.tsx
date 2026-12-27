"use client";

import { useMemo, useRef, useState } from "react";
import {
  EMAIL_SAMPLE_VARIABLES,
  EMAIL_TEMPLATE_VARIABLES,
  type EmailGlobalDesign,
  type EmailTemplate,
  renderEmailTemplate,
} from "@/lib/email-templates";

const INPUT_CLS =
  "w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 placeholder-zinc-400 transition focus:border-indigo-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:placeholder-zinc-500";

export default function EmailsManager({
  initialTemplates,
  initialDesign,
  adminEmail,
}: {
  initialTemplates: EmailTemplate[];
  initialDesign: EmailGlobalDesign;
  adminEmail: string;
}) {
  const [templates, setTemplates] = useState<EmailTemplate[]>(initialTemplates);
  const [design, setDesign] = useState<EmailGlobalDesign>(initialDesign);
  const [activeTab, setActiveTab] = useState<"templates" | "design">(
    "templates"
  );
  const [selectedSlug, setSelectedSlug] = useState<EmailTemplate["slug"]>(
    initialTemplates[0]?.slug ?? "contact_admin_notification"
  );
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const [saving, setSaving] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const htmlRef = useRef<HTMLTextAreaElement | null>(null);

  const currentTemplate = useMemo(
    () =>
      templates.find((t) => t.slug === selectedSlug) ??
      templates[0] ??
      initialTemplates[0],
    [templates, selectedSlug, initialTemplates]
  );

  const previewRendered = useMemo(
    () => renderEmailTemplate(currentTemplate, design, EMAIL_SAMPLE_VARIABLES),
    [currentTemplate, design]
  );

  function updateCurrentTemplate(patch: Partial<EmailTemplate>) {
    setFeedback(null);
    setTemplates((prev) =>
      prev.map((t) => (t.slug === currentTemplate.slug ? { ...t, ...patch } : t))
    );
  }

  function insertVariable(token: string) {
    const el = htmlRef.current;
    if (!el) {
      updateCurrentTemplate({
        bodyHtml: `${currentTemplate.bodyHtml}${token}`,
      });
      return;
    }
    const start = el.selectionStart ?? currentTemplate.bodyHtml.length;
    const end = el.selectionEnd ?? start;
    const nextValue =
      currentTemplate.bodyHtml.slice(0, start) +
      token +
      currentTemplate.bodyHtml.slice(end);
    updateCurrentTemplate({ bodyHtml: nextValue });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  }

  async function saveTemplate() {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/emails", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "template",
          slug: currentTemplate.slug,
          template: currentTemplate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Erreur lors de la sauvegarde.",
        });
        return;
      }
      setTemplates((prev) =>
        prev.map((t) =>
          t.slug === currentTemplate.slug ? (data.template as EmailTemplate) : t
        )
      );
      setFeedback({
        type: "success",
        message: "Modèle d'e-mail enregistré.",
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

  async function saveDesign() {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/emails", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "design", design }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Erreur lors de la sauvegarde du design.",
        });
        return;
      }
      setDesign(data.design as EmailGlobalDesign);
      setFeedback({
        type: "success",
        message: "Design global enregistré.",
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

  async function handleSendTest() {
    setSendingTest(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/emails/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: currentTemplate.slug,
          template: currentTemplate,
          design,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Impossible d'envoyer l'e-mail de test.",
        });
        return;
      }
      setFeedback({
        type: "success",
        message: `E-mail de test envoyé vers ${data.to || adminEmail}.`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Erreur réseau lors de l'envoi du test.",
      });
    } finally {
      setSendingTest(false);
    }
  }

  async function handleReset(type: "template" | "design") {
    setResetting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/emails/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          type === "design" ? { type: "design" } : { slug: currentTemplate.slug }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Impossible de réinitialiser.",
        });
        return;
      }
      if (type === "design") {
        setDesign(data.design as EmailGlobalDesign);
        setFeedback({
          type: "success",
          message: "Design global réinitialisé par défaut.",
        });
      } else {
        setTemplates((prev) =>
          prev.map((t) =>
            t.slug === currentTemplate.slug
              ? (data.template as EmailTemplate)
              : t
          )
        );
        setFeedback({
          type: "success",
          message: "Modèle réinitialisé par défaut.",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        message: "Erreur réseau lors de la réinitialisation.",
      });
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Barre d'actions */}
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-sm lg:flex-row lg:items-center lg:justify-between dark:border-zinc-800/80 dark:bg-zinc-900/50">
        <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-950/80">
          {(
            [
              { id: "templates", label: "Modèles d'e-mails" },
              { id: "design", label: "Design global & Signature" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeTab === tab.id
                  ? "bg-indigo-600 text-white"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSendTest}
            disabled={sendingTest}
            className="rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3 py-2 text-xs font-medium text-indigo-700 transition hover:bg-indigo-500/20 disabled:opacity-50 dark:text-indigo-200"
          >
            {sendingTest ? "Envoi test..." : "Envoyer un e-mail de test"}
          </button>
          <button
            type="button"
            onClick={() =>
              handleReset(activeTab === "design" ? "design" : "template")
            }
            disabled={resetting}
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Réinitialiser par défaut
          </button>
          <button
            type="button"
            onClick={activeTab === "design" ? saveDesign : saveTemplate}
            disabled={saving}
            className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50"
          >
            {saving ? "Sauvegarde..." : "Enregistrer"}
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

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[440px_1fr]">
        {/* Colonne édition */}
        <div className="space-y-4">
          {activeTab === "templates" ? (
            <>
              {/* Liste des templates */}
              <div className="space-y-2 rounded-2xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800/80 dark:bg-zinc-900/40">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Modèles disponibles
                </p>
                {templates.map((tpl) => {
                  const selected = tpl.slug === currentTemplate.slug;
                  return (
                    <button
                      key={tpl.slug}
                      type="button"
                      onClick={() => setSelectedSlug(tpl.slug)}
                      className={`flex w-full items-start justify-between gap-2 rounded-xl border p-3 text-left transition ${
                        selected
                          ? "border-indigo-500/50 bg-indigo-500/10"
                          : "border-zinc-200 bg-zinc-50 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-zinc-700"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-zinc-900 dark:text-white">
                          {tpl.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                          {tpl.description}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                          tpl.isActive
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                            : "border-zinc-300 bg-zinc-200/70 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400"
                        }`}
                      >
                        {tpl.isActive ? "Actif" : "Inactif"}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Éditeur du template sélectionné */}
              <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800/80 dark:bg-zinc-900/40">
                <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-zinc-900 dark:text-white">
                  <span>Activer cet e-mail</span>
                  <input
                    type="checkbox"
                    checked={currentTemplate.isActive}
                    onChange={(e) =>
                      updateCurrentTemplate({ isActive: e.target.checked })
                    }
                    className="h-4 w-4 accent-indigo-600"
                  />
                </label>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                    Objet de l&apos;e-mail
                  </label>
                  <input
                    type="text"
                    value={currentTemplate.subject}
                    onChange={(e) =>
                      updateCurrentTemplate({ subject: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </div>

                <div>
                  <p className="mb-1.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                    Variables disponibles (cliquer pour insérer dans le HTML)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {EMAIL_TEMPLATE_VARIABLES.map((v) => (
                      <button
                        key={v.token}
                        type="button"
                        onClick={() => insertVariable(v.token)}
                        title={`Exemple : ${v.sample}`}
                        className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2 py-1 font-mono text-[10px] font-semibold text-indigo-700 transition hover:bg-indigo-500/20 dark:text-indigo-300"
                      >
                        {v.token}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                    Contenu HTML
                  </label>
                  <textarea
                    ref={htmlRef}
                    rows={10}
                    value={currentTemplate.bodyHtml}
                    onChange={(e) =>
                      updateCurrentTemplate({ bodyHtml: e.target.value })
                    }
                    className={`${INPUT_CLS} font-mono leading-relaxed`}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                    Version texte brut (fallback)
                  </label>
                  <textarea
                    rows={5}
                    value={currentTemplate.bodyText}
                    onChange={(e) =>
                      updateCurrentTemplate({ bodyText: e.target.value })
                    }
                    className={`${INPUT_CLS} font-mono leading-relaxed`}
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800/80 dark:bg-zinc-900/40">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Design global appliqué à tous les e-mails
              </p>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  Nom d&apos;expéditeur
                </label>
                <input
                  type="text"
                  value={design.senderName}
                  onChange={(e) =>
                    setDesign((p) => ({ ...p, senderName: e.target.value }))
                  }
                  className={INPUT_CLS}
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  Couleur d&apos;accent (hex)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={design.accentColor}
                    onChange={(e) =>
                      setDesign((p) => ({ ...p, accentColor: e.target.value }))
                    }
                    className="h-9 w-12 cursor-pointer rounded-lg border border-zinc-300 bg-transparent dark:border-zinc-700"
                  />
                  <input
                    type="text"
                    value={design.accentColor}
                    onChange={(e) =>
                      setDesign((p) => ({ ...p, accentColor: e.target.value }))
                    }
                    className={INPUT_CLS}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  URL du logo (optionnel, https://...)
                </label>
                <input
                  type="url"
                  value={design.logoUrl}
                  onChange={(e) =>
                    setDesign((p) => ({ ...p, logoUrl: e.target.value }))
                  }
                  placeholder="https://kylianhouedec.fr/assets/image/logo/logo_dark.png"
                  className={INPUT_CLS}
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  Signature
                </label>
                <input
                  type="text"
                  value={design.signature}
                  onChange={(e) =>
                    setDesign((p) => ({ ...p, signature: e.target.value }))
                  }
                  className={INPUT_CLS}
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  Texte du pied de page
                </label>
                <textarea
                  rows={3}
                  value={design.footerText}
                  onChange={(e) =>
                    setDesign((p) => ({ ...p, footerText: e.target.value }))
                  }
                  className={INPUT_CLS}
                />
              </div>
            </div>
          )}
        </div>

        {/* Colonne prévisualisation sandboxée */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-200 bg-white px-4 py-2.5 dark:border-zinc-800/80 dark:bg-zinc-900/40">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Prévisualisation (données fictives)
              </p>
              <p className="truncate text-xs font-semibold text-zinc-900 dark:text-white">
                Objet : {previewRendered.subject}
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-950">
              {(
                [
                  { id: "desktop", label: "Bureau" },
                  { id: "mobile", label: "Mobile" },
                ] as const
              ).map((dev) => (
                <button
                  key={dev.id}
                  type="button"
                  onClick={() => setPreviewDevice(dev.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                    previewDevice === dev.id
                      ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-white"
                      : "text-zinc-500 dark:text-zinc-400"
                  }`}
                >
                  {dev.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-center rounded-2xl border border-zinc-200 bg-zinc-100 p-4 dark:border-zinc-800 dark:bg-zinc-950/70">
            <iframe
              title="Aperçu de l'e-mail"
              sandbox=""
              srcDoc={previewRendered.html}
              className={`h-[640px] rounded-xl border border-zinc-300 bg-white shadow-lg transition-all duration-300 dark:border-zinc-800 ${
                previewDevice === "mobile" ? "w-[375px]" : "w-full"
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
