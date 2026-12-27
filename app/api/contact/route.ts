import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import {
  getAdminRecipientEmail,
  getCvEmailSignatureHtml,
  getEmailDesign,
  pickRandomActiveEmailPair,
  sendMailRaw,
  verifyTurnstileToken,
} from "@/lib/mail";
import { renderEmailTemplate } from "@/lib/email-templates";

const DB_NAME = process.env.MONGODB_DB || "portfolio";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Rate limit mémoire léger par IP (5 envois / 10 minutes)
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

const globalForContact = globalThis as typeof globalThis & {
  __contactRateLimit?: Map<string, number[]>;
};

const rateLimitStore: Map<string, number[]> =
  globalForContact.__contactRateLimit ??
  (globalForContact.__contactRateLimit = new Map());

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitStore.get(ip) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX) {
    rateLimitStore.set(ip, timestamps);
    return false;
  }
  timestamps.push(now);
  rateLimitStore.set(ip, timestamps);
  return true;
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;

    // Honeypot anti-spam invisible : si rempli par un bot, on simule un succès silencieux
    if (String(body.website ?? "").trim() !== "") {
      return NextResponse.json({ sent: true });
    }

    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const subject = String(body.subject ?? "").trim();
    const message = String(body.message ?? "").trim();
    const turnstileToken = String(body.turnstileToken ?? "").trim();

    if (!name || name.length > 100) {
      return NextResponse.json(
        { error: "Merci d'indiquer un nom valide (100 caractères max)." },
        { status: 400 }
      );
    }
    if (!email || email.length > 140 || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Merci d'indiquer une adresse e-mail valide." },
        { status: 400 }
      );
    }
    if (!subject || subject.length > 140) {
      return NextResponse.json(
        { error: "Merci d'indiquer un sujet valide (140 caractères max)." },
        { status: 400 }
      );
    }
    if (!message || message.length < 10 || message.length > 4000) {
      return NextResponse.json(
        { error: "Le message doit contenir entre 10 et 4000 caractères." },
        { status: 400 }
      );
    }

    const clientIp = getClientIp(req);
    if (!checkRateLimit(clientIp)) {
      return NextResponse.json(
        { error: "Trop de tentatives. Merci de patienter quelques minutes." },
        { status: 429 }
      );
    }

    // Vérification Cloudflare Turnstile obligatoire côté serveur
    const turnstile = await verifyTurnstileToken(
      turnstileToken,
      clientIp === "unknown" ? undefined : clientIp
    );
    if (!turnstile.ok) {
      return NextResponse.json(
        { error: turnstile.error || "Vérification anti-robot invalide." },
        { status: turnstile.status }
      );
    }

    const now = new Date();
    const formattedDate = new Intl.DateTimeFormat("fr-FR", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "Europe/Paris",
    }).format(now);

    const siteUrl =
      process.env.NODE_ENV === "production"
        ? "https://kylianhouedec.fr"
        : "http://localhost:3000";

    const variables = {
      name,
      email,
      subject,
      message,
      date: formattedDate,
      siteUrl,
    };

    // 1. Choisit aléatoirement une paire active (notification admin + confirmation visiteur)
    const [pair, design, cvSigHtml] = await Promise.all([
      pickRandomActiveEmailPair(),
      getEmailDesign(),
      getCvEmailSignatureHtml(),
    ]);
    const renderOptions = {
      accentOverride: pair.accentColor,
      cvSignatureHtml: pair.includeCvSignature ? cvSigHtml : undefined,
    };

    // 2. Stocke systématiquement le message en base (visible dans /admin/messages)
    const db = await getDb(DB_NAME);
    const insertResult = await db.collection("messages").insertOne({
      name,
      email,
      subject,
      message,
      status: "unread",
      emailSent: false,
      templatePairName: pair.name,
      createdAt: now,
    });

    // 3. Notification admin (replyTo sur l'adresse du visiteur)
    let emailSent = false;
    try {
      const adminMail = renderEmailTemplate(
        pair.admin,
        design,
        variables,
        renderOptions
      );
      await sendMailRaw({
        to: getAdminRecipientEmail(),
        replyTo: email,
        subject: adminMail.subject,
        html: adminMail.html,
        text: adminMail.text,
        senderName: design.senderName,
      });
      emailSent = true;
      await db
        .collection("messages")
        .updateOne({ _id: insertResult.insertedId }, { $set: { emailSent: true } });
    } catch (mailError) {
      console.error("contact admin email error:", mailError);
    }

    // 4. Confirmation visiteur (même paire pour un style 100% cohérent)
    try {
      const userMail = renderEmailTemplate(
        pair.user,
        design,
        variables,
        renderOptions
      );
      await sendMailRaw({
        to: email,
        subject: userMail.subject,
        html: userMail.html,
        text: userMail.text,
        senderName: design.senderName,
      });
    } catch (confirmError) {
      console.error("contact confirmation email error:", confirmError);
    }

    return NextResponse.json({
      sent: true,
      emailSent,
      id: String(insertResult.insertedId),
    });
  } catch (error) {
    console.error("POST /api/contact error:", error);
    return NextResponse.json(
      {
        error:
          "Une erreur est survenue lors de l'envoi du message. Merci de réessayer plus tard.",
      },
      { status: 500 }
    );
  }
}
