import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import {
  EMAIL_SAMPLE_VARIABLES,
  normalizeEmailDesign,
  normalizeEmailTemplate,
  renderEmailTemplate,
} from "@/lib/email-templates";
import {
  getAdminRecipientEmail,
  getEmailDesign,
  getEmailTemplateBySlug,
  isValidEmailTemplateSlug,
  sendMailRaw,
} from "@/lib/mail";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const slug = String(body.slug ?? "");
    if (!isValidEmailTemplateSlug(slug)) {
      return NextResponse.json({ error: "Template inconnu." }, { status: 400 });
    }

    const template = body.template
      ? normalizeEmailTemplate(slug, body.template)
      : await getEmailTemplateBySlug(slug);
    const design = body.design
      ? normalizeEmailDesign(body.design)
      : await getEmailDesign();

    const rendered = renderEmailTemplate(
      template,
      design,
      EMAIL_SAMPLE_VARIABLES
    );
    const recipient = getAdminRecipientEmail();

    await sendMailRaw({
      to: recipient,
      subject: `[TEST] ${rendered.subject}`,
      html: rendered.html,
      text: rendered.text,
      senderName: design.senderName,
    });

    return NextResponse.json({ sent: true, to: recipient });
  } catch (error) {
    console.error("POST /api/admin/emails/test error:", error);
    return NextResponse.json(
      {
        error:
          "Échec de l'envoi du test. Vérifie ta configuration SMTP (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS).",
      },
      { status: 500 }
    );
  }
}
