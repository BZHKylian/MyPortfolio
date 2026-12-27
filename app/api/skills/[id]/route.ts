import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";
import { invalidateHomeCache } from "@/lib/home-server";
import {
  deleteUploadFileIfLocal,
  optimizeAndSaveImage,
} from "@/lib/upload-fs";
import { unlinkDeletedSkillFromProjects } from "@/lib/skills-sync";

const DB_NAME = process.env.MONGODB_DB || "portfolio";
const SKILL_IMAGE_PREFIX = "/assets/image/skills/";

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/svg+xml": ".svg",
};

const MAX_FILE_SIZE = 2 * 1024 * 1024;

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  let newUploadedUrl = "";
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

    const formData = await req.formData();
    const name = String(formData.get("name") ?? "").trim();
    const rawCategories = String(formData.get("categories") ?? "[]");
    const level = String(formData.get("level") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const file = formData.get("image");

    let categories: string[] = [];
    try {
      const parsed = JSON.parse(rawCategories);
      if (Array.isArray(parsed)) {
        categories = parsed.map((c) => String(c).trim()).filter(Boolean);
      }
    } catch {
      categories = [];
    }

    if (!name || categories.length === 0) {
      return NextResponse.json(
        { error: "Le nom et au moins une catégorie sont requis." },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const objectId = new ObjectId(id);

    const existing = await db.collection("skills").findOne({ _id: objectId });
    if (!existing) {
      return NextResponse.json(
        { error: "Compétence introuvable." },
        { status: 404 }
      );
    }

    const previousImageUrl = String(existing.imageUrl ?? "");
    let imageUrl =
      formData.get("removeImage") === "true" ? "" : previousImageUrl;

    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: "L'image dépasse 2 Mo." },
          { status: 400 }
        );
      }

      const ext = ALLOWED_MIME_TYPES[file.type];
      if (!ext) {
        return NextResponse.json(
          { error: "Format non supporté (PNG, JPG, WebP, AVIF, SVG)." },
          { status: 400 }
        );
      }

      newUploadedUrl = await optimizeAndSaveImage({
        file,
        baseName: slugify(name) || "skill",
        fallbackExt: ext,
        prefix: SKILL_IMAGE_PREFIX,
        segments: ["skills"],
      });
      imageUrl = newUploadedUrl;
    }

    // Variante sombre optionnelle
    const previousImageUrlDark = String(existing.imageUrlDark ?? "");
    let imageUrlDark =
      formData.get("removeImageDark") === "true" ? "" : previousImageUrlDark;
    let newUploadedDarkUrl = "";
    const darkFile = formData.get("imageDark");
    if (darkFile instanceof File && darkFile.size > 0) {
      if (darkFile.size <= MAX_FILE_SIZE && ALLOWED_MIME_TYPES[darkFile.type]) {
        newUploadedDarkUrl = await optimizeAndSaveImage({
          file: darkFile,
          baseName: `${slugify(name) || "skill"}-dark`,
          fallbackExt: ALLOWED_MIME_TYPES[darkFile.type],
          prefix: SKILL_IMAGE_PREFIX,
          segments: ["skills"],
        });
        imageUrlDark = newUploadedDarkUrl;
      }
    }

    const updateFields = {
      name,
      categories,
      level,
      description,
      imageUrl,
      imageUrlDark,
      updatedAt: new Date(),
    };

    await db
      .collection("skills")
      .updateOne({ _id: objectId }, { $set: updateFields });

    // Supprime les anciennes images du disque si remplacées ou retirées
    if (previousImageUrl && previousImageUrl !== imageUrl) {
      await deleteUploadFileIfLocal(
        previousImageUrl,
        SKILL_IMAGE_PREFIX,
        "skills"
      );
    }
    if (
      previousImageUrlDark &&
      previousImageUrlDark !== imageUrlDark
    ) {
      await deleteUploadFileIfLocal(
        previousImageUrlDark,
        SKILL_IMAGE_PREFIX,
        "skills"
      );
    }

    invalidateHomeCache();

    return NextResponse.json({
      skill: {
        ...existing,
        ...updateFields,
        _id: String(objectId),
      },
    });
  } catch (error) {
    if (newUploadedUrl) {
      await deleteUploadFileIfLocal(newUploadedUrl, SKILL_IMAGE_PREFIX, "skills");
    }
    console.error("PATCH /api/skills/[id] error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la modification." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const objectId = new ObjectId(id);

    const existing = await db.collection("skills").findOne({ _id: objectId });
    if (!existing) {
      return NextResponse.json(
        { error: "Compétence introuvable." },
        { status: 404 }
      );
    }

    await db.collection("skills").deleteOne({ _id: objectId });
    await Promise.all([
      deleteUploadFileIfLocal(
        String(existing.imageUrl ?? ""),
        SKILL_IMAGE_PREFIX,
        "skills"
      ),
      deleteUploadFileIfLocal(
        String(existing.imageUrlDark ?? ""),
        SKILL_IMAGE_PREFIX,
        "skills"
      ),
      unlinkDeletedSkillFromProjects(
        db,
        id,
        typeof existing.name === "string" ? existing.name : undefined
      ),
    ]);

    invalidateHomeCache();

    return NextResponse.json({ deleted: true, _id: id });
  } catch (error) {
    console.error("DELETE /api/skills/[id] error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la suppression." },
      { status: 500 }
    );
  }
}
