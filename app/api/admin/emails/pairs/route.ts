import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { getDb } from "@/lib/mongodb";
import { normalizeEmailPair } from "@/lib/email-templates";
import { getEmailPairs } from "@/lib/mail";

const DB_NAME = process.env.MONGODB_DB || "portfolio";
const PAIRS_COLLECTION = "email_template_pairs";

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }
  const pairs = await getEmailPairs();
  return NextResponse.json({ pairs });
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const normalized = normalizeEmailPair(body.pair);
    const now = new Date();
    const db = await getDb(DB_NAME);

    await db
      .collection<{ _id: string }>(PAIRS_COLLECTION)
      .updateOne(
        { _id: normalized.id },
        { $set: { ...normalized, updatedAt: now } },
        { upsert: true }
      );

    return NextResponse.json({
      pair: { ...normalized, updatedAt: now.toISOString() },
    });
  } catch (error) {
    console.error("PUT /api/admin/emails/pairs error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la sauvegarde du duo de modèles." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id")?.trim() || "";
    if (!id) {
      return NextResponse.json({ error: "ID manquant." }, { status: 400 });
    }
    const db = await getDb(DB_NAME);
    await db
      .collection<{ _id: string }>(PAIRS_COLLECTION)
      .deleteOne({ _id: id });
    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error("DELETE /api/admin/emails/pairs error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la suppression du duo." },
      { status: 500 }
    );
  }
}
