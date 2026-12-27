import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import {
  EMAIL_SAMPLE_VARIABLES,
  normalizeEmailDesign,
  normalizeEmailPair,
  renderEmailTemplate,
} from "@/lib/email-templates";
import {
  getAdminRecipientEmail,
  getCvEmailSignatureHtml,
  getEmailDesign,
  sendMailRaw,
} from "@/lib/mail";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const side = body.side === "user" ? "user" : "admin";
    const pair = normalizeEmailPair(body.pair);
    const design = body.design
      ? normalizeEmailDesign(body.design)
      : await getEmailDesign();
    const cvSigHtml = pair.includeCvSignature
      ? await getCvEmailSignatureHtml()
      : undefined;

    const rendered = renderEmailTemplate(
      side === "user" ? pair.user : pair.admin,
      design,
      EMAIL_SAMPLE_VARIABLES,
      {
        accentOverride: pair.accentColor,
        cvSignatureHtml: cvSigHtml,
      }
    );
    const recipient = getAdminRecipientEmail();

    await sendMailRaw({
      to: recipient,
      subject: `[TEST ${side === "user" ? "VISITEUR" : "ADMIN"}] ${rendered.subject}`,
      html: rendered.html,
      text: rendered.text,
      senderName: design.senderName,
    });

    return NextResponse.json({ sent: true, to: recipient });
  } catch (error) {
    console.error("POST /api/admin/emails/pairs/test error:", error);
    return NextResponse.json(
      {
        error:
          "Échec de l'envoi du test. Vérifie ta configuration SMTP.",
      },
      { status: 500 }
    );
  }
}
