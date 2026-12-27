import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";
import { invalidateHomeCache } from "@/lib/home-server";
import { computeProjectPublicId } from "@/lib/project-hash";
import {
  deleteProjectImageIfLocal,
  parseProjectFormData,
} from "@/lib/project-images";
import { syncSkillsAndResolveIds } from "@/lib/skills-sync";
import {
  collectProjectLocalImageUrls,
  serializeProject,
  slugifyProject,
} from "@/lib/projects";

const DB_NAME = process.env.MONGODB_DB || "portfolio";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  let savedUrls: string[] = [];
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const objectId = new ObjectId(id);

    const existing = await db.collection("projects").findOne({ _id: objectId });
    if (!existing) {
      return NextResponse.json(
        { error: "Projet introuvable." },
        { status: 404 }
      );
    }

    const previousSerialized = serializeProject(
      existing as unknown as Record<string, unknown>
    );
    const previousImageUrls = collectProjectLocalImageUrls(previousSerialized);

    const formData = await req.formData();
    const parsed = await parseProjectFormData(formData, {
      existingImageUrl: previousSerialized.imageUrl,
      existingImageUrlDark: previousSerialized.imageUrlDark,
    });
    if (parsed.error || !parsed.data) {
      return NextResponse.json(
        { error: parsed.error || "Données invalides." },
        { status: 400 }
      );
    }

    const { newlySavedUrls, ...payload } = parsed.data;
    savedUrls = newlySavedUrls;

    const publicId =
      previousSerialized.publicId || computeProjectPublicId(String(objectId));

    const { technologyIds, technologies: resolvedTechnologies } =
      await syncSkillsAndResolveIds(db, payload.technologies);

    const updateFields = {
      ...payload,
      technologies: resolvedTechnologies,
      technologyIds,
      publicId,
      slug:
        previousSerialized.slug ||
        slugifyProject(payload.title) ||
        "projet",
      updatedAt: new Date(),
    };

    await db
      .collection("projects")
      .updateOne(
        { _id: objectId },
        { $set: updateFields, $unset: { sections: "" } }
      );

    // Nettoyer les anciennes images (couverture ou blocs) qui ne sont plus utilisées
    const nextImageUrls = collectProjectLocalImageUrls(updateFields);
    const orphaned = [...previousImageUrls].filter(
      (url) => !nextImageUrls.has(url)
    );
    await Promise.all(orphaned.map((url) => deleteProjectImageIfLocal(url)));

    invalidateHomeCache();

    return NextResponse.json({
      project: serializeProject({
        ...existing,
        ...updateFields,
        _id: objectId,
      }),
    });
  } catch (error) {
    await Promise.all(savedUrls.map((url) => deleteProjectImageIfLocal(url)));
    console.error("PATCH /api/projects/[id] error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la modification du projet." },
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

    const existing = await db.collection("projects").findOne({ _id: objectId });
    if (!existing) {
      return NextResponse.json(
        { error: "Projet introuvable." },
        { status: 404 }
      );
    }

    const serialized = serializeProject(
      existing as unknown as Record<string, unknown>
    );
    const urlsToRemove = collectProjectLocalImageUrls(serialized);

    await db.collection("projects").deleteOne({ _id: objectId });
    await Promise.all(
      [...urlsToRemove].map((url) => deleteProjectImageIfLocal(url))
    );

    invalidateHomeCache();

    return NextResponse.json({ deleted: true, _id: id });
  } catch (error) {
    console.error("DELETE /api/projects/[id] error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la suppression du projet." },
      { status: 500 }
    );
  }
}
