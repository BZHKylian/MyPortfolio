export type EmailTemplateSlug =
  | "contact_admin_notification"
  | "contact_user_confirmation";

export interface EmailTemplate {
  slug: EmailTemplateSlug;
  name: string;
  description: string;
  isActive: boolean;
  subject: string;
  bodyHtml: string;
  bodyText: string;
  updatedAt?: string;
}

export interface EmailGlobalDesign {
  senderName: string;
  accentColor: string;
  logoUrl: string;
  signature: string;
  footerText: string;
  updatedAt?: string;
}

export const EMAIL_TEMPLATE_VARIABLES: readonly {
  token: string;
  label: string;
  sample: string;
}[] = [
  { token: "{{name}}", label: "Nom", sample: "Camille Martin" },
  { token: "{{email}}", label: "Email", sample: "camille@exemple.fr" },
  {
    token: "{{subject}}",
    label: "Sujet",
    sample: "Proposition d'alternance 2027",
  },
  {
    token: "{{message}}",
    label: "Message",
    sample:
      "Bonjour Kylian,\n\nJ'ai parcouru ton portfolio et j'aimerais échanger avec toi au sujet d'une opportunité d'alternance en développement web.\n\nÀ bientôt !",
  },
  {
    token: "{{date}}",
    label: "Date",
    sample: "27/12/2026 à 15:30",
  },
  {
    token: "{{siteUrl}}",
    label: "URL du site",
    sample: "https://kylianhouedec.fr",
  },
];

export const EMAIL_SAMPLE_VARIABLES: Record<string, string> = {
  name: "Camille Martin",
  email: "camille@exemple.fr",
  subject: "Proposition d'alternance 2027",
  message:
    "Bonjour Kylian,\n\nJ'ai parcouru ton portfolio et j'aimerais échanger avec toi au sujet d'une opportunité d'alternance en développement web.\n\nÀ bientôt !",
  date: "27/12/2026 à 15:30",
  siteUrl: "https://kylianhouedec.fr",
};

export const DEFAULT_EMAIL_DESIGN: EmailGlobalDesign = {
  senderName: "Kylian Houedec",
  accentColor: "#6366f1",
  logoUrl: "https://kylianhouedec.fr/assets/image/logo/logo_dark.png",
  signature: "Kylian Houedec — Développeur Fullstack",
  footerText:
    "Cet e-mail a été envoyé depuis le portfolio kylianhouedec.fr.",
};

export const DEFAULT_EMAIL_TEMPLATES: Record<EmailTemplateSlug, EmailTemplate> =
  {
    contact_admin_notification: {
      slug: "contact_admin_notification",
      name: "Notification admin (nouveau message)",
      description:
        "E-mail que tu reçois lorsqu'un visiteur soumet le formulaire de contact.",
      isActive: true,
      subject: "[Portfolio] {{subject}} — {{name}}",
      bodyHtml: `<h2 style="margin:0 0 12px;font-size:18px;color:#111827;">Nouveau message reçu</h2>
<p style="margin:0 0 16px;font-size:14px;color:#374151;line-height:1.6;">
  <strong>{{name}}</strong> (<a href="mailto:{{email}}" style="color:#6366f1;text-decoration:none;">{{email}}</a>) t'a envoyé un message le {{date}}.
</p>
<div style="margin:0 0 16px;padding:14px 16px;background:#f4f4f5;border-radius:10px;border-left:4px solid #6366f1;">
  <div style="font-size:12px;font-weight:700;color:#52525b;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.04em;">Sujet : {{subject}}</div>
  <div style="font-size:14px;color:#18181b;line-height:1.6;white-space:pre-line;">{{message}}</div>
</div>
<p style="margin:0;font-size:12px;color:#6b7280;">
  Tu peux répondre directement à cet e-mail pour contacter {{name}}.
</p>`,
      bodyText: `Nouveau message reçu depuis ton portfolio ({{date}})

De : {{name}} <{{email}}>
Sujet : {{subject}}

Message :
{{message}}

---
Réponds directement à cet e-mail pour contacter {{name}}.`,
    },
    contact_user_confirmation: {
      slug: "contact_user_confirmation",
      name: "Confirmation visiteur",
      description:
        "E-mail automatique envoyé au visiteur pour confirmer la bonne réception de son message.",
      isActive: true,
      subject: "Bien reçu : {{subject}}",
      bodyHtml: `<h2 style="margin:0 0 12px;font-size:18px;color:#111827;">Merci pour ton message, {{name}}</h2>
<p style="margin:0 0 16px;font-size:14px;color:#374151;line-height:1.6;">
  Ton message concernant <strong>{{subject}}</strong> m'est bien parvenu le {{date}}. Je te répondrai dès que possible.
</p>
<div style="margin:0 0 18px;padding:14px 16px;background:#f4f4f5;border-radius:10px;border-left:4px solid #6366f1;">
  <div style="font-size:12px;font-weight:700;color:#52525b;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.04em;">Récapitulatif de ton message</div>
  <div style="font-size:14px;color:#18181b;line-height:1.6;white-space:pre-line;">{{message}}</div>
</div>
<p style="margin:0;font-size:13px;color:#4b5563;">
  En attendant, tu peux consulter mes réalisations sur <a href="{{siteUrl}}" style="color:#6366f1;text-decoration:none;font-weight:600;">{{siteUrl}}</a>.
</p>`,
      bodyText: `Bonjour {{name}},

Merci pour ton message ! Il m'est bien parvenu le {{date}} concernant « {{subject}} ».
Je te répondrai dès que possible.

Récapitulatif :
{{message}}

---
{{siteUrl}}`,
    },
  };

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function interpolateVariables(
  template: string,
  variables: Record<string, string>,
  escapeValues: boolean
): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_match, key) => {
    const raw = variables[key] ?? "";
    return escapeValues ? escapeHtml(raw) : raw;
  });
}

function htmlToPlainText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li)>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function sanitizeHexColor(input: string): string {
  const cleaned = input.trim();
  return /^#[0-9a-fA-F]{6}$/.test(cleaned)
    ? cleaned
    : DEFAULT_EMAIL_DESIGN.accentColor;
}

export function normalizeEmailDesign(raw: unknown): EmailGlobalDesign {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_EMAIL_DESIGN };
  }
  const r = raw as Record<string, unknown>;
  const logoRaw = String(r.logoUrl ?? "").trim();
  const safeLogo =
    !logoRaw || logoRaw.startsWith("https://") || logoRaw.startsWith("http://")
      ? logoRaw.slice(0, 300)
      : DEFAULT_EMAIL_DESIGN.logoUrl;

  return {
    senderName:
      String(r.senderName ?? DEFAULT_EMAIL_DESIGN.senderName)
        .trim()
        .slice(0, 80) || DEFAULT_EMAIL_DESIGN.senderName,
    accentColor: sanitizeHexColor(String(r.accentColor ?? "")),
    logoUrl: safeLogo,
    signature: String(r.signature ?? DEFAULT_EMAIL_DESIGN.signature)
      .trim()
      .slice(0, 200),
    footerText: String(r.footerText ?? DEFAULT_EMAIL_DESIGN.footerText)
      .trim()
      .slice(0, 300),
    updatedAt:
      r.updatedAt instanceof Date
        ? r.updatedAt.toISOString()
        : typeof r.updatedAt === "string"
          ? r.updatedAt
          : undefined,
  };
}

export function normalizeEmailTemplate(
  slug: EmailTemplateSlug,
  raw: unknown
): EmailTemplate {
  const fallback = DEFAULT_EMAIL_TEMPLATES[slug];
  if (!raw || typeof raw !== "object") {
    return { ...fallback };
  }
  const r = raw as Record<string, unknown>;
  return {
    slug,
    name: String(r.name ?? fallback.name).trim().slice(0, 100) || fallback.name,
    description: String(r.description ?? fallback.description)
      .trim()
      .slice(0, 240),
    isActive: typeof r.isActive === "boolean" ? r.isActive : fallback.isActive,
    subject:
      String(r.subject ?? fallback.subject).trim().slice(0, 200) ||
      fallback.subject,
    bodyHtml:
      String(r.bodyHtml ?? fallback.bodyHtml).trim().slice(0, 12000) ||
      fallback.bodyHtml,
    bodyText: String(r.bodyText ?? fallback.bodyText).trim().slice(0, 8000),
    updatedAt:
      r.updatedAt instanceof Date
        ? r.updatedAt.toISOString()
        : typeof r.updatedAt === "string"
          ? r.updatedAt
          : undefined,
  };
}

export interface EmailPairSide {
  subject: string;
  bodyHtml: string;
  bodyText: string;
}

export interface EmailTemplatePair {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  accentColor: string;
  includeCvSignature: boolean;
  admin: EmailPairSide;
  user: EmailPairSide;
  updatedAt?: string;
}

export const DEFAULT_EMAIL_PAIRS: EmailTemplatePair[] = [
  {
    id: "pair-modern",
    name: "Duo Moderne (Portfolio)",
    description: "Style épuré avec encadré d'accent assorti au portfolio.",
    isActive: true,
    accentColor: "#6366f1",
    includeCvSignature: true,
    admin: {
      subject: "[Portfolio] {{subject}} — {{name}}",
      bodyHtml: DEFAULT_EMAIL_TEMPLATES.contact_admin_notification.bodyHtml,
      bodyText: DEFAULT_EMAIL_TEMPLATES.contact_admin_notification.bodyText,
    },
    user: {
      subject: "Bien reçu : {{subject}}",
      bodyHtml: DEFAULT_EMAIL_TEMPLATES.contact_user_confirmation.bodyHtml,
      bodyText: DEFAULT_EMAIL_TEMPLATES.contact_user_confirmation.bodyText,
    },
  },
  {
    id: "pair-minimal",
    name: "Duo Minimaliste",
    description: "Style très sobre et chaleureux, façon message direct.",
    isActive: true,
    accentColor: "#10b981",
    includeCvSignature: true,
    admin: {
      subject: "Nouveau contact de {{name}} : {{subject}}",
      bodyHtml: `<p style="margin:0 0 14px;font-size:14px;color:#18181b;line-height:1.6;">Salut Kylian,</p>
<p style="margin:0 0 14px;font-size:14px;color:#3f3f46;line-height:1.6;"><strong>{{name}}</strong> (<a href="mailto:{{email}}" style="color:#10b981;text-decoration:none;">{{email}}</a>) vient de t'écrire le {{date}} à propos de <strong>{{subject}}</strong> :</p>
<blockquote style="margin:0 0 16px;padding:10px 14px;border-left:3px solid #10b981;color:#27272a;font-size:14px;line-height:1.6;white-space:pre-line;">{{message}}</blockquote>
<p style="margin:0;font-size:12px;color:#71717a;">Réponds directement à cet e-mail pour échanger avec {{name}}.</p>`,
      bodyText: `Nouveau message de {{name}} ({{email}}) le {{date}}\nSujet : {{subject}}\n\n{{message}}`,
    },
    user: {
      subject: "Merci pour ton message, {{name}} !",
      bodyHtml: `<p style="margin:0 0 14px;font-size:14px;color:#18181b;line-height:1.6;">Bonjour {{name}},</p>
<p style="margin:0 0 14px;font-size:14px;color:#3f3f46;line-height:1.6;">Merci beaucoup de m'avoir contacté concernant <strong>{{subject}}</strong>. Ton message est bien enregistré (le {{date}}) et je reviendrai vers toi très vite.</p>
<p style="margin:0 0 16px;font-size:13px;color:#52525b;line-height:1.6;">Pour rappel, voici ce que tu m'as envoyé :</p>
<blockquote style="margin:0 0 16px;padding:10px 14px;border-left:3px solid #10b981;color:#27272a;font-size:13px;line-height:1.6;white-space:pre-line;">{{message}}</blockquote>
<p style="margin:0;font-size:13px;color:#3f3f46;">À très bientôt,<br/><a href="{{siteUrl}}" style="color:#10b981;text-decoration:none;font-weight:600;">{{siteUrl}}</a></p>`,
      bodyText: `Bonjour {{name}},\n\nMerci pour ton message concernant « {{subject}} » ({{date}}). Je te répondrai très vite !\n\nRappel :\n{{message}}\n\n{{siteUrl}}`,
    },
  },
];

export function normalizeEmailPair(raw: unknown): EmailTemplatePair {
  const fallback = DEFAULT_EMAIL_PAIRS[0];
  if (!raw || typeof raw !== "object") {
    return structuredClone(fallback);
  }
  const r = raw as Record<string, unknown>;
  const rawAdmin =
    r.admin && typeof r.admin === "object"
      ? (r.admin as Record<string, unknown>)
      : {};
  const rawUser =
    r.user && typeof r.user === "object"
      ? (r.user as Record<string, unknown>)
      : {};

  return {
    id: String(r.id ?? r._id ?? `pair-${Date.now()}`).trim().slice(0, 64),
    name: String(r.name ?? "Nouveau duo").trim().slice(0, 100) || "Nouveau duo",
    description: String(r.description ?? "").trim().slice(0, 240),
    isActive: typeof r.isActive === "boolean" ? r.isActive : true,
    accentColor: sanitizeHexColor(String(r.accentColor ?? fallback.accentColor)),
    includeCvSignature:
      typeof r.includeCvSignature === "boolean" ? r.includeCvSignature : false,
    admin: {
      subject:
        String(rawAdmin.subject ?? fallback.admin.subject)
          .trim()
          .slice(0, 200) || fallback.admin.subject,
      bodyHtml:
        String(rawAdmin.bodyHtml ?? fallback.admin.bodyHtml)
          .trim()
          .slice(0, 12000) || fallback.admin.bodyHtml,
      bodyText: String(rawAdmin.bodyText ?? fallback.admin.bodyText)
        .trim()
        .slice(0, 8000),
    },
    user: {
      subject:
        String(rawUser.subject ?? fallback.user.subject)
          .trim()
          .slice(0, 200) || fallback.user.subject,
      bodyHtml:
        String(rawUser.bodyHtml ?? fallback.user.bodyHtml)
          .trim()
          .slice(0, 12000) || fallback.user.bodyHtml,
      bodyText: String(rawUser.bodyText ?? fallback.user.bodyText)
        .trim()
        .slice(0, 8000),
    },
    updatedAt:
      r.updatedAt instanceof Date
        ? r.updatedAt.toISOString()
        : typeof r.updatedAt === "string"
          ? r.updatedAt
          : undefined,
  };
}

/**
 * Compile un modèle d'e-mail (issu d'un duo ou d'un template simple) avec
 * le design global, les variables **échappées** et la signature CV optionnelle.
 */
export function renderEmailTemplate(
  template: EmailTemplate | EmailPairSide,
  design: EmailGlobalDesign,
  variables: Record<string, string>,
  options: { accentOverride?: string; cvSignatureHtml?: string } = {}
): { subject: string; html: string; text: string } {
  const accent = sanitizeHexColor(options.accentOverride || design.accentColor);
  const subject = interpolateVariables(template.subject, variables, false);
  const innerHtml = interpolateVariables(template.bodyHtml, variables, true);

  const logoHtml = design.logoUrl
    ? `<img src="${escapeHtml(design.logoUrl)}" alt="${escapeHtml(design.senderName)}" width="36" height="36" style="display:block;border-radius:8px;object-fit:contain;margin-right:12px;" />`
    : "";

  const signatureBlock = options.cvSignatureHtml
    ? `<div style="margin-top:24px;padding-top:18px;border-top:1px solid #e4e4e7;">${options.cvSignatureHtml}</div>`
    : design.signature
      ? `<div style="margin-top:24px;padding-top:16px;border-top:1px solid #e4e4e7;font-size:13px;font-weight:600;color:#27272a;">${escapeHtml(design.signature)}</div>`
      : "";

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:24px 12px;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#18181b;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:640px;margin:0 auto;border-collapse:collapse;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e4e4e7;">
    <tr>
      <td style="background-color:#09090b;background-image:linear-gradient(to right,rgba(255,255,255,0.06) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,0.06) 1px,transparent 1px);background-size:22px 22px;padding:18px 24px;border-bottom:3px solid ${accent};">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
          <tr>
            ${logoHtml ? `<td style="vertical-align:middle;">${logoHtml}</td>` : ""}
            <td style="vertical-align:middle;">
              <div style="font-size:16px;font-weight:800;color:#ffffff;letter-spacing:-0.01em;">${escapeHtml(design.senderName)}</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:26px 24px;">
        ${innerHtml}
        ${signatureBlock}
      </td>
    </tr>
    ${
      design.footerText
        ? `<tr>
      <td style="padding:14px 24px;background-color:#fafafa;border-top:1px solid #e4e4e7;font-size:11px;color:#71717a;text-align:center;">
        ${escapeHtml(design.footerText)}
      </td>
    </tr>`
        : ""
    }
  </table>
</body>
</html>`;

  const rawText = template.bodyText.trim()
    ? interpolateVariables(template.bodyText, variables, false)
    : htmlToPlainText(innerHtml);

  const textParts = [rawText];
  if (design.signature) textParts.push(`\n${design.signature}`);
  if (design.footerText) textParts.push(`---\n${design.footerText}`);

  return {
    subject,
    html,
    text: textParts.join("\n"),
  };
}
