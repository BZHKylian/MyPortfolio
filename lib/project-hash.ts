import crypto from "node:crypto";
import type { Db } from "mongodb";
import { serializeProject, ProjectItem } from "./projects";
import { resolveProjectsTechnologyNames } from "./skills-sync";

function getHashSecret(): string {
  const configured =
    process.env.PROJECT_ID_SECRET?.trim() ||
    process.env.AUTH_SECRET?.trim() ||
    process.env.NEXTAUTH_SECRET?.trim();

  if (configured) return configured;

  // Fallback de développement local uniquement
  return "dev-local-project-hash-secret-change-in-prod";
}

/**
 * Génère un identifiant public non-réversible (HMAC-SHA256 tronqué à 24 hex chars)
 * à partir de l'_id MongoDB pour ne jamais exposer l'ID interne dans les URLs (/projets?id=...).
 */
export function computeProjectPublicId(mongoId: string): string {
  return crypto
    .createHmac("sha256", getHashSecret())
    .update(`project:${mongoId}`)
    .digest("hex")
    .slice(0, 24);
}

export function isValidPublicIdFormat(raw: string): boolean {
  return /^[a-f0-9]{16,64}$/i.test(raw.trim());
}

function safeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

export async function findProjectByPublicId(
  db: Db,
  publicId: string,
  options: { includeDrafts?: boolean } = {}
): Promise<ProjectItem | null> {
  const cleaned = publicId.trim().toLowerCase();
  if (!isValidPublicIdFormat(cleaned)) return null;

  const baseFilter = options.includeDrafts ? {} : { published: true };

  // 1. Lookup direct O(1) via le champ indexé publicId
  const directDoc = await db
    .collection("projects")
    .findOne({ ...baseFilter, publicId: cleaned });

  if (directDoc) {
    const record = directDoc as unknown as Record<string, unknown>;
    const resolved = await resolveProjectsTechnologyNames(db, [record]);
    return serializeProject({
      ...record,
      publicId: cleaned,
      technologies: resolved.get(String(record._id)) ?? [],
    });
  }

  // 2. Fallback pour les anciens projets sans champ publicId en BDD (avec backfill automatique)
  const candidates = await db
    .collection("projects")
    .find({
      ...baseFilter,
      $or: [{ publicId: { $exists: false } }, { publicId: "" }],
    })
    .toArray();

  for (const doc of candidates) {
    const computed = computeProjectPublicId(String(doc._id));
    if (safeEqualHex(computed, cleaned)) {
      await db
        .collection("projects")
        .updateOne({ _id: doc._id }, { $set: { publicId: computed } });
      const record = doc as unknown as Record<string, unknown>;
      const resolved = await resolveProjectsTechnologyNames(db, [record]);
      return serializeProject({
        ...record,
        publicId: computed,
        technologies: resolved.get(String(record._id)) ?? [],
      });
    }
  }

  return null;
}

export async function ensureProjectPublicId(
  db: Db,
  doc: Record<string, unknown>
): Promise<string> {
  const existing = typeof doc.publicId === "string" ? doc.publicId.trim() : "";
  if (isValidPublicIdFormat(existing)) {
    return existing.toLowerCase();
  }
  const computed = computeProjectPublicId(String(doc._id));
  if (doc._id) {
    await db
      .collection("projects")
      .updateOne(
        { _id: doc._id as never },
        { $set: { publicId: computed } }
      );
  }
  return computed;
}
