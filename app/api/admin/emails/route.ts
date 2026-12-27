import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { getDb } from "@/lib/mongodb";
import {
  normalizeEmailDesign,
  normalizeEmailTemplate,
} from "@/lib/email-templates";
import {
  getEmailDesign,
  getEmailTemplates,
  isValidEmailTemplateSlug,
} from "@/lib/mail";

const DB_NAME = process.env.MONGODB_DB || "portfolio";
const EMAIL_DESIGN_DOC_ID = "email_design";
const TEMPLATES_COLLECTION = "email_templates";

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const [design, templates] = await Promise.all([
      getEmailDesign(),
      getEmailTemplates(),
    ]);
    return NextResponse.json({ design, templates });
  } catch (error) {
    console.error("GET /api/admin/emails error:", error);
    return NextResponse.json(
      { error: "Impossible de charger la configuration e-mail." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const db = await getDb(DB_NAME);
    const now = new Date();

    if (body.type === "design") {
      const normalized = normalizeEmailDesign(body.design);
      await db
        .collection<{ _id: string }>("site_config")
        .updateOne(
          { _id: EMAIL_DESIGN_DOC_ID },
          { $set: { ...normalized, updatedAt: now } },
          { upsert: true }
        );
      return NextResponse.json({
        design: { ...normalized, updatedAt: now.toISOString() },
      });
    }

    if (body.type === "template") {
      const slug = String(body.slug ?? "");
      if (!isValidEmailTemplateSlug(slug)) {
        return NextResponse.json(
          { error: "Template inconnu." },
          { status: 400 }
        );
      }
      const normalized = normalizeEmailTemplate(slug, body.template);
      await db
        .collection<{ _id: string }>(TEMPLATES_COLLECTION)
        .updateOne(
          { _id: slug },
          { $set: { ...normalized, slug, updatedAt: now } },
          { upsert: true }
        );
      return NextResponse.json({
        template: { ...normalized, updatedAt: now.toISOString() },
      });
    }

    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  } catch (error) {
    console.error("PUT /api/admin/emails error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la sauvegarde." },
      { status: 500 }
    );
  }
}
