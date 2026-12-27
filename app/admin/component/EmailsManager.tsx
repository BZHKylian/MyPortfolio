"use client";

import { useMemo, useRef, useState } from "react";
import {
  DEFAULT_EMAIL_PAIRS,
  EMAIL_SAMPLE_VARIABLES,
  EMAIL_TEMPLATE_VARIABLES,
  type EmailGlobalDesign,
  type EmailPairSide,
  type EmailTemplatePair,
  renderEmailTemplate,
} from "@/lib/email-templates";

const INPUT_CLS =
  "w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 placeholder-zinc-400 transition focus:border-indigo-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:placeholder-zinc-500";

export default function EmailsManager({
  initialPairs,
  initialDesign,
  cvSignatureHtml,
  adminEmail,
}: {
  initialPairs: EmailTemplatePair[];
  initialDesign: EmailGlobalDesign;
  cvSignatureHtml: string;
  adminEmail: string;
}) {
  const [pairs, setPairs] = useState<EmailTemplatePair[]>(initialPairs);
  const [design, setDesign] = useState<EmailGlobalDesign>(initialDesign);
  const [activeTab, setActiveTab] = useState<"pairs" | "design">("pairs");
  const [selectedId, setSelectedId] = useState<string>(
    initialPairs[0]?.id ?? DEFAULT_EMAIL_PAIRS[0].id
  );
  const [activeSide, setActiveSide] = useState<"admin" | "user">("admin");
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const [saving, setSaving] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const htmlRef = useRef<HTMLTextAreaElement | null>(null);

  const currentPair = useMemo(
    () => pairs.find((p) => p.id === selectedId) ?? pairs[0],
    [pairs, selectedId]
  );

  const currentSideData: EmailPairSide =
    activeSide === "user" ? currentPair.user : currentPair.admin;

  const previewRendered = useMemo(
    () =>
      renderEmailTemplate(currentSideData, design, EMAIL_SAMPLE_VARIABLES, {
        accentOverride: currentPair.accentColor,
        cvSignatureHtml: currentPair.includeCvSignature
          ? cvSignatureHtml
          : undefined,
      }),
    [currentSideData, design, currentPair, cvSignatureHtml]
  );

  const activePairsCount = pairs.filter((p) => p.isActive).length;

  function updateCurrentPair(patch: Partial<EmailTemplatePair>) {
    setFeedback(null);
    setPairs((prev) =>
      prev.map((p) => (p.id === currentPair.id ? { ...p, ...patch } : p))
    );
  }

  function updateCurrentSide(patch: Partial<EmailPairSide>) {
    setFeedback(null);
    setPairs((prev) =>
      prev.map((p) =>
        p.id === currentPair.id
          ? {
              ...p,
              [activeSide]: { ...p[activeSide], ...patch },
            }
          : p
      )
    );
  }

  function handleCreatePair() {
    const newId = `pair-${Date.now()}`;
    const base = structuredClone(DEFAULT_EMAIL_PAIRS[0]);
    const newPair: EmailTemplatePair = {
      ...base,
      id: newId,
      name: `Nouveau duo #${pairs.length + 1}`,
      description: "Style personnalisé (notification admin + confirmation).",
      isActive: true,
    };
    setPairs((prev) => [newPair, ...prev]);
    setSelectedId(newId);
    setActiveTab("pairs");
    setActiveSide("admin");
    setFeedback(null);
  }

  function insertVariable(token: string) {
    const el = htmlRef.current;
    if (!el) {
      updateCurrentSide({ bodyHtml: `${currentSideData.bodyHtml}${token}` });
      return;
    }
    const start = el.selectionStart ?? currentSideData.bodyHtml.length;
    const end = el.selectionEnd ?? start;
    const nextValue =
      currentSideData.bodyHtml.slice(0, start) +
      token +
      currentSideData.bodyHtml.slice(end);
    updateCurrentSide({ bodyHtml: nextValue });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  }

  async function saveCurrentPair() {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/emails/pairs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pair: currentPair }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Erreur lors de la sauvegarde.",
        });
        return;
      }
      setPairs((prev) =>
        prev.map((p) =>
          p.id === currentPair.id ? (data.pair as EmailTemplatePair) : p
        )
      );
      setFeedback({
        type: "success",
        message: `Duo « ${currentPair.name} » enregistré.`,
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

  async function deleteCurrentPair() {
    if (pairs.length <= 1) {
      setFeedback({
        type: "error",
        message: "Il faut conserver au moins un duo de modèles.",
      });
      return;
    }
    setDeleting(true);
    setFeedback(null);
    try {
      await fetch(
        `/api/admin/emails/pairs?id=${encodeURIComponent(currentPair.id)}`,
        { method: "DELETE" }
      );
      const remaining = pairs.filter((p) => p.id !== currentPair.id);
      setPairs(remaining);
      setSelectedId(remaining[0].id);
      setFeedback({
        type: "success",
        message: "Duo supprimé.",
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Erreur réseau lors de la suppression.",
      });
    } finally {
      setDeleting(false);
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
      const res = await fetch("/api/admin/emails/pairs/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pair: currentPair,
          side: activeSide,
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
        message: `E-mail de test (${activeSide === "user" ? "visiteur" : "admin"}) envoyé vers ${data.to || adminEmail}.`,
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

  return (
    <div className="space-y-5">
      {/* Info tirage aléatoire */}
      <div className="rounded-2xl border border-indigo-500/25 bg-indigo-500/5 px-4 py-3 text-xs text-zinc-700 dark:text-zinc-300">
        <strong>Rotation aléatoire active :</strong> à chaque soumission du
        formulaire <code>/contact</code>, le site choisit au hasard un des{" "}
        <strong>{activePairsCount} duo(s) actif(s)</strong> et utilise le même
        duo pour ta notification admin et la confirmation visiteur afin de
        garantir un style parfaitement cohérent.
      </div>

      {/* Barre d'actions */}
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-sm lg:flex-row lg:items-center lg:justify-between dark:border-zinc-800/80 dark:bg-zinc-900/50">
        <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-950/80">
          {(
            [
              { id: "pairs", label: `Duos de modèles (${pairs.length})` },
              { id: "design", label: "Design global" },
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
            onClick={handleCreatePair}
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            + Nouveau duo
          </button>
          <button
            type="button"
            onClick={handleSendTest}
            disabled={sendingTest}
            className="rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3 py-2 text-xs font-medium text-indigo-700 transition hover:bg-indigo-500/20 disabled:opacity-50 dark:text-indigo-200"
          >
            {sendingTest
              ? "Envoi test..."
              : `Tester (${activeSide === "user" ? "visiteur" : "admin"})`}
          </button>
          <button
            type="button"
            onClick={activeTab === "design" ? saveDesign : saveCurrentPair}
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
          {activeTab === "pairs" ? (
            <>
              {/* Liste des duos */}
              <div className="space-y-2 rounded-2xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800/80 dark:bg-zinc-900/40">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Duos disponibles
                </p>
                {pairs.map((pair) => {
                  const selected = pair.id === currentPair.id;
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      onClick={() => setSelectedId(pair.id)}
                      className={`flex w-full items-start justify-between gap-2 rounded-xl border p-3 text-left transition ${
                        selected
                          ? "border-indigo-500/60 bg-indigo-500/10"
                          : "border-zinc-200 bg-zinc-50 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-zinc-700"
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span
                          className="mt-1 h-3 w-3 shrink-0 rounded-full border border-white/40"
                          style={{ backgroundColor: pair.accentColor }}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-zinc-900 dark:text-white">
                            {pair.name}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                            {pair.description || "Notification admin + confirmation"}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                          pair.isActive
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                            : "border-zinc-300 bg-zinc-200/70 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400"
                        }`}
                      >
                        {pair.isActive ? "Actif" : "Inactif"}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Paramètres du duo sélectionné */}
              <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800/80 dark:bg-zinc-900/40">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-white">
                    <input
                      type="checkbox"
                      checked={currentPair.isActive}
                      onChange={(e) =>
                        updateCurrentPair({ isActive: e.target.checked })
                      }
                      className="h-4 w-4 accent-indigo-600"
                    />
                    <span>Duo actif dans le tirage aléatoire</span>
                  </label>
                  <button
                    type="button"
                    disabled={deleting || pairs.length <= 1}
                    onClick={deleteCurrentPair}
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-600 transition hover:bg-rose-500/20 disabled:opacity-40 dark:text-rose-400"
                  >
                    Supprimer
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]">
                  <input
                    type="text"
                    value={currentPair.name}
                    onChange={(e) =>
                      updateCurrentPair({ name: e.target.value })
                    }
                    placeholder="Nom du duo"
                    className={INPUT_CLS}
                  />
                  <input
                    type="color"
                    value={currentPair.accentColor}
                    onChange={(e) =>
                      updateCurrentPair({ accentColor: e.target.value })
                    }
                    title="Couleur d'accent du duo"
                    className="h-9 w-12 cursor-pointer rounded-lg border border-zinc-300 bg-transparent dark:border-zinc-700"
                  />
                </div>

                <input
                  type="text"
                  value={currentPair.description}
                  onChange={(e) =>
                    updateCurrentPair({ description: e.target.value })
                  }
                  placeholder="Description courte..."
                  className={INPUT_CLS}
                />

                {/* Case signature CV */}
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-indigo-500/25 bg-indigo-500/5 px-3 py-2.5 text-xs font-medium text-zinc-900 dark:text-zinc-100">
                  <span>
                    Intégrer ma signature mail du générateur CV
                  </span>
                  <input
                    type="checkbox"
                    checked={currentPair.includeCvSignature}
                    onChange={(e) =>
                      updateCurrentPair({
                        includeCvSignature: e.target.checked,
                      })
                    }
                    className="h-4 w-4 shrink-0 accent-indigo-600"
                  />
                </label>

                {/* Onglet Admin / Visiteur */}
                <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-950">
                  <button
                    type="button"
                    onClick={() => setActiveSide("admin")}
                    className={`rounded-lg py-1.5 text-xs font-medium transition ${
                      activeSide === "admin"
                        ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-white"
                        : "text-zinc-500 dark:text-zinc-400"
                    }`}
                  >
                    Notification admin
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSide("user")}
                    className={`rounded-lg py-1.5 text-xs font-medium transition ${
                      activeSide === "user"
                        ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-white"
                        : "text-zinc-500 dark:text-zinc-400"
                    }`}
                  >
                    Confirmation visiteur
                  </button>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                    Objet de l&apos;e-mail
                  </label>
                  <input
                    type="text"
                    value={currentSideData.subject}
                    onChange={(e) =>
                      updateCurrentSide({ subject: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </div>

                <div>
                  <p className="mb-1.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                    Variables disponibles (cliquer pour insérer)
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
                    Contenu HTML ({activeSide === "user" ? "visiteur" : "admin"})
                  </label>
                  <textarea
                    ref={htmlRef}
                    rows={9}
                    value={currentSideData.bodyHtml}
                    onChange={(e) =>
                      updateCurrentSide({ bodyHtml: e.target.value })
                    }
                    className={`${INPUT_CLS} font-mono leading-relaxed`}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                    Version texte brut (fallback)
                  </label>
                  <textarea
                    rows={4}
                    value={currentSideData.bodyText}
                    onChange={(e) =>
                      updateCurrentSide({ bodyText: e.target.value })
                    }
                    className={`${INPUT_CLS} font-mono leading-relaxed`}
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800/80 dark:bg-zinc-900/40">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Design global appliqué à tous les duos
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
                  Signature texte (si la signature CV n&apos;est pas cochée)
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
                Aperçu ({currentPair.name} ·{" "}
                {activeSide === "user" ? "visiteur" : "admin"})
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
              className={`h-[680px] rounded-xl border border-zinc-300 bg-white shadow-lg transition-all duration-300 dark:border-zinc-800 ${
                previewDevice === "mobile" ? "w-[375px]" : "w-full"
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
