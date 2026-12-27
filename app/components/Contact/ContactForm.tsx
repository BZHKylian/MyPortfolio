"use client";

import { useCallback, useState, type FormEvent } from "react";
import { getHomeAccent, type HomeAccentId } from "@/lib/home-config";
import TurnstileWidget from "@/app/components/Contact/TurnstileWidget";
import MagneticButton from "@/app/components/Motion/MagneticButton";

export default function ContactForm({
  accentColor,
  turnstileSiteKey,
}: {
  accentColor: HomeAccentId;
  turnstileSiteKey: string;
}) {
  const accent = getHomeAccent(accentColor);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot invisible
  const [turnstileToken, setTurnstileToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleTokenChange = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);

    if (turnstileSiteKey && !turnstileToken) {
      setFeedback({
        type: "error",
        message: "Merci de valider la vérification anti-robot.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          website,
          turnstileToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Impossible d'envoyer le message.",
        });
        setTurnstileToken("");
        setResetKey((k) => k + 1);
        return;
      }

      setFeedback({
        type: "success",
        message:
          "Message envoyé ! Tu devrais recevoir une confirmation par e-mail d'ici quelques instants.",
      });
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setWebsite("");
      setTurnstileToken("");
      setResetKey((k) => k + 1);
    } catch {
      setFeedback({
        type: "error",
        message: "Erreur réseau. Merci de réessayer dans un moment.",
      });
      setTurnstileToken("");
      setResetKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  }

  const inputCls =
    "w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder-neutral-400 transition focus:border-indigo-500 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder-neutral-500";

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-neutral-200 bg-white/90 p-6 shadow-sm backdrop-blur-sm sm:p-8 dark:border-neutral-800 dark:bg-neutral-900/60"
    >
      {/* Honeypot anti-spam invisible */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Ne pas remplir</label>
        <input
          id="contact-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
          >
            Nom complet *
          </label>
          <input
            id="contact-name"
            type="text"
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex. Camille Martin"
            className={inputCls}
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
          >
            Adresse e-mail *
          </label>
          <input
            id="contact-email"
            type="email"
            required
            maxLength={140}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nom@exemple.fr"
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
        >
          Sujet *
        </label>
        <input
          id="contact-subject"
          type="text"
          required
          maxLength={140}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Ex. Proposition d'alternance, projet, question..."
          className={inputCls}
        />
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
        >
          Message *
        </label>
        <textarea
          id="contact-message"
          rows={6}
          required
          minLength={10}
          maxLength={4000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Décris ton besoin, ton projet ou ta question..."
          className={inputCls}
        />
      </div>

      {turnstileSiteKey && (
        <div className="pt-1">
          <TurnstileWidget
            siteKey={turnstileSiteKey}
            resetKey={resetKey}
            onTokenChange={handleTokenChange}
          />
        </div>
      )}

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
          }`}
        >
          {feedback.message}
        </div>
      )}

      <div className="pt-1">
        <MagneticButton>
          <button
            type="submit"
            disabled={submitting}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition disabled:opacity-60 ${accent.button}`}
          >
            {submitting ? "Envoi en cours..." : "Envoyer le message"}
          </button>
        </MagneticButton>
      </div>
    </form>
  );
}
