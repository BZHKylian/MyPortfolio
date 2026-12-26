import crypto from "node:crypto";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";
import { getCvConfig } from "@/lib/cv-server";
import {
  deleteUploadFileIfLocal,
  ensureUploadDir,
  writeUploadFile,
} from "@/lib/upload-fs";

const DB_NAME = process.env.MONGODB_DB || "portfolio";
const CV_DOC_ID = "cv";
const CV_IMAGE_PREFIX = "/assets/image/cv/";
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 Mo

const ALLOWED_EXTENSIONS: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

/**
 * Upload d'une photo dédiée au CV (partagée avec la signature mail et la
 * bannière LinkedIn). Supprime l'ancienne photo locale si elle existe.
 */
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  let savedUrl = "";
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "Aucun fichier image reçu." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_EXTENSIONS[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Format invalide (PNG, JPG, WebP ou GIF uniquement)." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "L'image dépasse la taille maximale de 5 Mo." },
        { status: 400 }
      );
    }

    const previous = await getCvConfig();
    const uploadDir = await ensureUploadDir("cv");
    const fileName = `cv-${crypto.randomBytes(6).toString("hex")}${ext}`;
    const targetPath = path.join(uploadDir, fileName);
    const buffer = Buffer.from(await file.arrayBuffer());

    await writeUploadFile(targetPath, buffer);
    savedUrl = `${CV_IMAGE_PREFIX}${fileName}`;

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    await db
      .collection<{ _id: string }>("site_config")
      .updateOne(
        { _id: CV_DOC_ID },
        { $set: { photoUrl: savedUrl, updatedAt: new Date() } },
        { upsert: true }
      );

    if (previous.photoUrl) {
      await deleteUploadFileIfLocal(previous.photoUrl, CV_IMAGE_PREFIX, "cv");
    }

    return NextResponse.json({ photoUrl: savedUrl });
  } catch (error) {
    if (savedUrl) {
      await deleteUploadFileIfLocal(savedUrl, CV_IMAGE_PREFIX, "cv");
    }
    console.error("POST /api/cv/photo error:", error);
    return NextResponse.json(
      { error: "Erreur lors de l'upload de la photo du CV." },
      { status: 500 }
    );
  }
}

/**
 * Supprime la photo dédiée du CV et revient à la photo de la page d'accueil.
 */
export async function DELETE() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const previous = await getCvConfig();

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    await db
      .collection<{ _id: string }>("site_config")
      .updateOne(
        { _id: CV_DOC_ID },
        { $set: { photoUrl: "", updatedAt: new Date() } },
        { upsert: true }
      );

    if (previous.photoUrl) {
      await deleteUploadFileIfLocal(previous.photoUrl, CV_IMAGE_PREFIX, "cv");
    }

    return NextResponse.json({ photoUrl: "" });
  } catch (error) {
    console.error("DELETE /api/cv/photo error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la suppression de la photo." },
      { status: 500 }
    );
  }
}
