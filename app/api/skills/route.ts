import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";
import { invalidateHomeCache } from "@/lib/home-server";
import {
  deleteUploadFileIfLocal,
  optimizeAndSaveImage,
} from "@/lib/upload-fs";

const DB_NAME = process.env.MONGODB_DB || "portfolio";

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

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const docs = await db
      .collection("skills")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    const skills = docs.map((d) => ({
      ...d,
      _id: String(d._id),
      categories: Array.isArray(d.categories)
        ? d.categories
        : d.category
          ? [String(d.category)]
          : [],
    }));

    return NextResponse.json({ skills });
  } catch (error) {
    console.error("GET /api/skills error:", error);
    return NextResponse.json(
      { error: "Impossible de récupérer les compétences." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  let savedImageUrl = "";
  try {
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
        { error: "Le nom et au moins une catégorie sont obligatoires." },
        { status: 400 }
      );
    }

    let imageUrl = "";
    const baseName = slugify(name) || "skill";
    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: "L'image claire dépasse la taille maximale de 2 Mo." },
          { status: 400 }
        );
      }

      const ext = ALLOWED_MIME_TYPES[file.type];
      if (!ext) {
        return NextResponse.json(
          {
            error: "Format non supporté. Utilise PNG, JPG, WebP, AVIF ou SVG.",
          },
          { status: 400 }
        );
      }

      imageUrl = await optimizeAndSaveImage({
        file,
        baseName,
        fallbackExt: ext,
        prefix: "/assets/image/skills/",
        segments: ["skills"],
      });
      savedImageUrl = imageUrl;
    }

    // Variante sombre optionnelle (si absente, l'image claire ou le logo sert de fallback)
    let imageUrlDark = "";
    const darkFile = formData.get("imageDark");
    if (darkFile instanceof File && darkFile.size > 0) {
      if (darkFile.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: "L'image sombre dépasse la taille maximale de 2 Mo." },
          { status: 400 }
        );
      }
      if (!ALLOWED_MIME_TYPES[darkFile.type]) {
        return NextResponse.json(
          {
            error: "Format non supporté. Utilise PNG, JPG, WebP, AVIF ou SVG.",
          },
          { status: 400 }
        );
      }
      imageUrlDark = await optimizeAndSaveImage({
        file: darkFile,
        baseName: `${baseName}-dark`,
        fallbackExt: ALLOWED_MIME_TYPES[darkFile.type],
        prefix: "/assets/image/skills/",
        segments: ["skills"],
      });
    }

    const client = await clientPromise;
    const db = client.db(DB_NAME);

    const doc = {
      name,
      categories,
      level,
      description,
      imageUrl,
      imageUrlDark,
      createdAt: new Date(),
    };

    const result = await db.collection("skills").insertOne(doc);

    invalidateHomeCache();

    return NextResponse.json(
      {
        skill: {
          ...doc,
          _id: String(result.insertedId),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (savedImageUrl) {
      await deleteUploadFileIfLocal(savedImageUrl, "/assets/image/skills/", "skills");
    }
    console.error("POST /api/skills error:", error);
    return NextResponse.json(
      { error: "Erreur lors de l'enregistrement de la compétence." },
      { status: 500 }
    );
  }
}