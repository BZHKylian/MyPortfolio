import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";
import { collectHomeLocalImageUrls } from "@/lib/home-config";
import {
  deleteHomeImageIfLocal,
  getHomeConfig,
  invalidateHomeCache,
  parseHomeFormData,
} from "@/lib/home-server";

const DB_NAME = process.env.MONGODB_DB || "portfolio";
const HOME_DOC_ID = "home";

export async function GET() {
  try {
    const config = await getHomeConfig();
    return NextResponse.json({ config });
  } catch (error) {
    console.error("GET /api/home error:", error);
    return NextResponse.json(
      { error: "Impossible de récupérer la configuration d'accueil." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  let savedUrls: string[] = [];
  try {
    const previousConfig = await getHomeConfig();
    const previousUrls = collectHomeLocalImageUrls(
      previousConfig.sections,
      previousConfig.theme.socials
    );

    const formData = await req.formData();
    const parsed = await parseHomeFormData(formData);
    savedUrls = parsed.newlySavedUrls;

    if (parsed.error || !parsed.config) {
      return NextResponse.json(
        { error: parsed.error || "Données invalides." },
        { status: 400 }
      );
    }

    const now = new Date();
    const doc = {
      theme: parsed.config.theme,
      sections: parsed.config.sections,
      updatedAt: now,
    };

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    await db
      .collection<{ _id: string }>("site_config")
      .updateOne(
        { _id: HOME_DOC_ID },
        { $set: doc },
        { upsert: true }
      );

    // Supprimer les anciennes images locales non utilisées
    const nextUrls = collectHomeLocalImageUrls(
      parsed.config.sections,
      parsed.config.theme.socials
    );
    const orphaned = [...previousUrls].filter((url) => !nextUrls.has(url));
    await Promise.all(orphaned.map((url) => deleteHomeImageIfLocal(url)));

    invalidateHomeCache();

    return NextResponse.json({
      config: {
        ...parsed.config,
        updatedAt: now.toISOString(),
      },
    });
  } catch (error) {
    await Promise.all(savedUrls.map((url) => deleteHomeImageIfLocal(url)));
    console.error("PUT /api/home error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la sauvegarde de la page d'accueil." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const previousConfig = await getHomeConfig();
    const urlsToDelete = collectHomeLocalImageUrls(
      previousConfig.sections,
      previousConfig.theme.socials
    );

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    await db
      .collection<{ _id: string }>("site_config")
      .deleteOne({ _id: HOME_DOC_ID });

    await Promise.all(
      [...urlsToDelete].map((url) => deleteHomeImageIfLocal(url))
    );

    invalidateHomeCache();

    const config = await getHomeConfig();
    return NextResponse.json({ reset: true, config });
  } catch (error) {
    console.error("DELETE /api/home error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la réinitialisation de la page d'accueil." },
      { status: 500 }
    );
  }
}
