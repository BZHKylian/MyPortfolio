import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";
import { invalidateHomeCache } from "@/lib/home-server";
import {
  computeProjectPublicId,
  ensureProjectPublicId,
} from "@/lib/project-hash";
import {
  deleteProjectImageIfLocal,
  parseProjectFormData,
} from "@/lib/project-images";
import {
  resolveProjectsTechnologyNames,
  syncSkillsAndResolveIds,
} from "@/lib/skills-sync";
import { serializeProject, slugifyProject } from "@/lib/projects";
import crypto from "node:crypto";

const DB_NAME = process.env.MONGODB_DB || "portfolio";

export async function GET() {
  try {
    const session = await auth();
    const client = await clientPromise;
    const db = client.db(DB_NAME);

    const filter = session ? {} : { published: true };
    const docs = await db
      .collection("projects")
      .find(filter)
      .sort({ featured: -1, createdAt: -1 })
      .toArray();

    const records = docs.map(
      (d) => d as unknown as Record<string, unknown>
    );
    const resolvedTechMap = await resolveProjectsTechnologyNames(db, records);

    const projects = await Promise.all(
      records.map(async (record) => {
        const publicId = await ensureProjectPublicId(db, record);
        const liveTechnologies =
          resolvedTechMap.get(String(record._id)) ?? [];
        const serialized = serializeProject({
          ...record,
          publicId,
          technologies: liveTechnologies,
        });
        if (!session) {
          // Ne jamais exposer l'_id interne MongoDB aux requêtes publiques
          const { _id: _internalId, ...publicFields } = serialized;
          void _internalId;
          return publicFields;
        }
        return serialized;
      })
    );

    return NextResponse.json({ projects });
  } catch (error) {
    console.error("GET /api/projects error:", error);
    return NextResponse.json(
      { error: "Impossible de récupérer les projets." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  let savedUrls: string[] = [];
  try {
    const formData = await req.formData();
    const parsed = await parseProjectFormData(formData);
    if (parsed.error || !parsed.data) {
      return NextResponse.json(
        { error: parsed.error || "Données invalides." },
        { status: 400 }
      );
    }

    const { newlySavedUrls, ...payload } = parsed.data;
    savedUrls = newlySavedUrls;

    const client = await clientPromise;
    const db = client.db(DB_NAME);

    const baseSlug = slugifyProject(payload.title) || "projet";
    const existingWithSlug = await db
      .collection("projects")
      .findOne({ slug: baseSlug }, { projection: { _id: 1 } });
    const slug = existingWithSlug
      ? `${baseSlug}-${crypto.randomBytes(2).toString("hex")}`
      : baseSlug;

    const { technologyIds, technologies: resolvedTechnologies } =
      await syncSkillsAndResolveIds(db, payload.technologies);

    const now = new Date();
    const doc = {
      ...payload,
      technologies: resolvedTechnologies,
      technologyIds,
      slug,
      createdAt: now,
      updatedAt: now,
    };

    const result = await db.collection("projects").insertOne(doc);
    const publicId = computeProjectPublicId(String(result.insertedId));
    await db
      .collection("projects")
      .updateOne({ _id: result.insertedId }, { $set: { publicId } });

    invalidateHomeCache();

    return NextResponse.json(
      {
        project: serializeProject({
          ...doc,
          publicId,
          _id: result.insertedId,
        }),
      },
      { status: 201 }
    );
  } catch (error) {
    await Promise.all(savedUrls.map((url) => deleteProjectImageIfLocal(url)));
    console.error("POST /api/projects error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la création du projet." },
      { status: 500 }
    );
  }
}
