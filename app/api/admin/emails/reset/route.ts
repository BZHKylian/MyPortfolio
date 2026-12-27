import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { getDb } from "@/lib/mongodb";
import {
  DEFAULT_EMAIL_DESIGN,
  DEFAULT_EMAIL_TEMPLATES,
} from "@/lib/email-templates";
import { isValidEmailTemplateSlug } from "@/lib/mail";

const DB_NAME = process.env.MONGODB_DB || "portfolio";
const EMAIL_DESIGN_DOC_ID = "email_design";
const TEMPLATES_COLLECTION = "email_templates";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const db = await getDb(DB_NAME);

    if (body.type === "design") {
      await db
        .collection<{ _id: string }>("site_config")
        .deleteOne({ _id: EMAIL_DESIGN_DOC_ID });
      return NextResponse.json({ design: { ...DEFAULT_EMAIL_DESIGN } });
    }

    const slug = String(body.slug ?? "");
    if (!isValidEmailTemplateSlug(slug)) {
      return NextResponse.json({ error: "Template inconnu." }, { status: 400 });
    }

    await db.collection<{ _id: string }>(TEMPLATES_COLLECTION).deleteOne({
      _id: slug,
    });
    return NextResponse.json({ template: { ...DEFAULT_EMAIL_TEMPLATES[slug] } });
  } catch (error) {
    console.error("POST /api/admin/emails/reset error:", error);
    return NextResponse.json(
      { error: "Impossible de réinitialiser." },
      { status: 500 }
    );
  }
}
