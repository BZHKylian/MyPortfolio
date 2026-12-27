import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { getDb } from "@/lib/mongodb";
import { getCvResolvedData } from "@/lib/cv-server";
import { generateSignatureHtml } from "@/lib/cv-export";
import {
  DEFAULT_EMAIL_DESIGN,
  DEFAULT_EMAIL_PAIRS,
  DEFAULT_EMAIL_TEMPLATES,
  type EmailGlobalDesign,
  type EmailTemplate,
  type EmailTemplatePair,
  type EmailTemplateSlug,
  normalizeEmailDesign,
  normalizeEmailPair,
  normalizeEmailTemplate,
  renderEmailTemplate,
} from "@/lib/email-templates";

const DB_NAME = process.env.MONGODB_DB || "portfolio";
const EMAIL_DESIGN_DOC_ID = "email_design";
const TEMPLATES_COLLECTION = "email_templates";
const PAIRS_COLLECTION = "email_template_pairs";

const ALL_SLUGS: EmailTemplateSlug[] = [
  "contact_admin_notification",
  "contact_user_confirmation",
];

function getSmtpPassword(): string {
  return (
    process.env.SMTP_PASS?.trim() || process.env.SMTP_PASSWORD?.trim() || ""
  );
}

function getSmtpSecure(port: number): boolean {
  const raw = process.env.SMTP_SECURE?.trim().toLowerCase();
  if (raw === "true" || raw === "1") return true;
  if (raw === "false" || raw === "0") return false;
  return port === 465;
}

function getTransporter() {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || "587");
  const user = process.env.SMTP_USER?.trim();
  const pass = getSmtpPassword();

  if (!host || !user || !pass) {
    throw new Error(
      "Configuration SMTP incomplète (SMTP_HOST, SMTP_USER, SMTP_PASS / SMTP_PASSWORD)."
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: getSmtpSecure(port),
    auth: { user, pass },
  });
}

export async function getEmailDesign(): Promise<EmailGlobalDesign> {
  try {
    const db = await getDb(DB_NAME);
    const doc = await db
      .collection<{ _id: string }>("site_config")
      .findOne({ _id: EMAIL_DESIGN_DOC_ID });
    if (!doc) return { ...DEFAULT_EMAIL_DESIGN };
    return normalizeEmailDesign(doc);
  } catch (error) {
    console.error("getEmailDesign error:", error);
    return { ...DEFAULT_EMAIL_DESIGN };
  }
}

export async function getEmailTemplates(): Promise<EmailTemplate[]> {
  try {
    const db = await getDb(DB_NAME);
    const docs = await db.collection(TEMPLATES_COLLECTION).find({}).toArray();
    const bySlug = new Map(docs.map((d) => [String(d.slug ?? d._id), d]));
    return ALL_SLUGS.map((slug) =>
      normalizeEmailTemplate(slug, bySlug.get(slug))
    );
  } catch (error) {
    console.error("getEmailTemplates error:", error);
    return ALL_SLUGS.map((slug) => ({ ...DEFAULT_EMAIL_TEMPLATES[slug] }));
  }
}

export async function getEmailTemplateBySlug(
  slug: EmailTemplateSlug
): Promise<EmailTemplate> {
  try {
    const db = await getDb(DB_NAME);
    const doc = await db.collection(TEMPLATES_COLLECTION).findOne({ slug });
    return normalizeEmailTemplate(slug, doc);
  } catch (error) {
    console.error("getEmailTemplateBySlug error:", error);
    return { ...DEFAULT_EMAIL_TEMPLATES[slug] };
  }
}

export async function sendMailRaw(options: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  senderName?: string;
}) {
  const fromAddress =
    process.env.MAIL_FROM?.trim() ||
    (options.senderName
      ? `"${options.senderName}" <contact@kylianhouedec.fr>`
      : "contact@kylianhouedec.fr");

  const transporter = getTransporter();
  return transporter.sendMail({
    from: fromAddress,
    to: options.to,
    replyTo: options.replyTo,
    subject: options.subject,
    html: options.html,
    text: options.text,
  });
}

export async function sendTemplatedEmail(options: {
  slug: EmailTemplateSlug;
  to: string;
  variables: Record<string, string>;
  replyTo?: string;
  ignoreInactive?: boolean;
}): Promise<{ sent: boolean; skipped?: boolean }> {
  const [template, design] = await Promise.all([
    getEmailTemplateBySlug(options.slug),
    getEmailDesign(),
  ]);

  if (!template.isActive && !options.ignoreInactive) {
    return { sent: false, skipped: true };
  }

  const rendered = renderEmailTemplate(template, design, options.variables);
  await sendMailRaw({
    to: options.to,
    subject: rendered.subject,
    html: rendered.html,
    text: rendered.text,
    replyTo: options.replyTo,
    senderName: design.senderName,
  });

  return { sent: true };
}

/**
 * Vérifie obligatoirement le token Cloudflare Turnstile auprès de l'API officielle.
 * En développement local sans clé secrète configurée, affiche un avertissement
 * et laisse passer pour ne pas bloquer le test du formulaire.
 */
export async function verifyTurnstileToken(
  token: string,
  remoteIp?: string
): Promise<{ ok: boolean; status: number; error?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();

  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      console.error("TURNSTILE_SECRET_KEY manquante en production.");
      return {
        ok: false,
        status: 500,
        error: "Vérification anti-bot indisponible.",
      };
    }
    console.warn(
      "[Turnstile] TURNSTILE_SECRET_KEY absente en dev — vérification ignorée."
    );
    return { ok: true, status: 200 };
  }

  if (!token || token.length < 10) {
    return {
      ok: false,
      status: 400,
      error: "Merci de valider la vérification anti-robot.",
    };
  }

  try {
    const formData = new URLSearchParams();
    formData.append("secret", secret);
    formData.append("response", token);
    if (remoteIp) formData.append("remoteip", remoteIp);

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString(),
      }
    );

    if (!res.ok) {
      return {
        ok: false,
        status: 403,
        error: "Échec de la vérification anti-robot.",
      };
    }

    const result = (await res.json()) as { success?: boolean };
    if (!result.success) {
      return {
        ok: false,
        status: 403,
        error: "Vérification anti-robot refusée. Merci de réessayer.",
      };
    }

    return { ok: true, status: 200 };
  } catch (error) {
    console.error("Turnstile siteverify error:", error);
    return {
      ok: false,
      status: 500,
      error: "Impossible de vérifier la protection anti-robot.",
    };
  }
}

export function isValidEmailTemplateSlug(
  value: string
): value is EmailTemplateSlug {
  return ALL_SLUGS.includes(value as EmailTemplateSlug);
}

export function getAdminRecipientEmail(): string {
  return process.env.MAIL_ADMIN_TO?.trim() || "khouedec@proton.me";
}

/**
 * Retourne l'état non-sensible de la configuration SMTP et Turnstile
 * pour l'afficher dans le panel admin (aucun mot de passe ni clé secrète).
 */
export async function getEmailPairs(): Promise<EmailTemplatePair[]> {
  try {
    const db = await getDb(DB_NAME);
    const docs = await db
      .collection(PAIRS_COLLECTION)
      .find({})
      .sort({ updatedAt: -1 })
      .toArray();
    if (docs.length === 0) {
      return DEFAULT_EMAIL_PAIRS.map((p) => structuredClone(p));
    }
    return docs.map((d) => normalizeEmailPair(d));
  } catch (error) {
    console.error("getEmailPairs error:", error);
    return DEFAULT_EMAIL_PAIRS.map((p) => structuredClone(p));
  }
}

/**
 * Sélectionne aléatoirement une paire active de modèles (notification admin +
 * confirmation visiteur) pour garantir un style cohérent sur les deux mails.
 */
export async function pickRandomActiveEmailPair(): Promise<EmailTemplatePair> {
  const pairs = await getEmailPairs();
  const active = pairs.filter((p) => p.isActive);
  const pool = active.length > 0 ? active : pairs;
  const idx = crypto.randomInt(0, pool.length);
  return pool[idx];
}

export async function getCvEmailSignatureHtml(): Promise<string> {
  try {
    const cvData = await getCvResolvedData();
    return generateSignatureHtml(cvData);
  } catch (error) {
    console.error("getCvEmailSignatureHtml error:", error);
    return "";
  }
}

export function getMailConfigStatus() {
  const host = process.env.SMTP_HOST?.trim() || "";
  const port = Number(process.env.SMTP_PORT || "587");
  const hasUser = Boolean(process.env.SMTP_USER?.trim());
  const hasPass = Boolean(getSmtpPassword());

  return {
    smtpConfigured: Boolean(host && hasUser && hasPass),
    host,
    port,
    secure: getSmtpSecure(port),
    from: process.env.MAIL_FROM?.trim() || "",
    adminTo: getAdminRecipientEmail(),
    turnstileConfigured: Boolean(
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() &&
        process.env.TURNSTILE_SECRET_KEY?.trim()
    ),
  };
}
