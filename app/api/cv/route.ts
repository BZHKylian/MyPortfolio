import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";
import { normalizeCvConfig } from "@/lib/cv-config";
import { getCvConfig } from "@/lib/cv-server";

const DB_NAME = process.env.MONGODB_DB || "portfolio";
const CV_DOC_ID = "cv";

export async function GET() {
  try {
    const config = await getCvConfig();
    return NextResponse.json({ config });
  } catch (error) {
    console.error("GET /api/cv error:", error);
    return NextResponse.json(
      { error: "Impossible de récupérer la configuration du CV." },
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
    const body = await req.json();
    const normalized = normalizeCvConfig(body);
    const now = new Date();

    const doc = {
      ...normalized,
      updatedAt: now,
    };

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    await db
      .collection<{ _id: string }>("site_config")
      .updateOne({ _id: CV_DOC_ID }, { $set: doc }, { upsert: true });

    // Synchronise aussi le flag `showOnCv` sur les projets sélectionnés depuis le CV
    if (normalized.selectedProjectIds.length > 0) {
      await Promise.all([
        db
          .collection("projects")
          .updateMany(
            { publicId: { $in: normalized.selectedProjectIds } },
            { $set: { showOnCv: true } }
          ),
        db
          .collection("projects")
          .updateMany(
            { publicId: { $nin: normalized.selectedProjectIds } },
            { $set: { showOnCv: false } }
          ),
      ]);
    }

    return NextResponse.json({
      config: {
        ...normalized,
        updatedAt: now.toISOString(),
      },
    });
  } catch (error) {
    console.error("PUT /api/cv error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la sauvegarde du CV." },
      { status: 500 }
    );
  }
}
