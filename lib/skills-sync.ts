import { ObjectId, type Db } from "mongodb";

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Synchronise la collection `skills` à partir d'une liste de noms de technologies :
 * - Réutilise les compétences existantes (comparaison insensible à la casse)
 * - Crée une fiche vide (juste le nom) pour les technologies manquantes
 * - Retourne les `technologyIds` (ObjectId en string) et les noms canoniques.
 */
export async function syncSkillsAndResolveIds(
  db: Db,
  technologies: readonly string[]
): Promise<{ technologyIds: string[]; technologies: string[] }> {
  const seen = new Set<string>();
  const uniqueNames: string[] = [];

  for (const raw of technologies) {
    const name = raw.trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    uniqueNames.push(name);
  }

  if (uniqueNames.length === 0) {
    return { technologyIds: [], technologies: [] };
  }

  const collection = db.collection("skills");
  const ids: string[] = [];
  const names: string[] = [];

  for (const name of uniqueNames) {
    const existing = await collection.findOne(
      { name: { $regex: `^${escapeRegex(name)}$`, $options: "i" } },
      { projection: { _id: 1, name: 1 } }
    );

    if (existing) {
      ids.push(String(existing._id));
      names.push(String(existing.name ?? name));
      continue;
    }

    const inserted = await collection.insertOne({
      name,
      categories: [],
      level: "",
      description: "",
      imageUrl: "",
      createdAt: new Date(),
    });
    ids.push(String(inserted.insertedId));
    names.push(name);
  }

  return { technologyIds: ids, technologies: names };
}

/**
 * Résout en une seule requête MongoDB les noms live des compétences liées via
 * `technologyIds` sur une liste de documents projets.
 * Si un projet n'a pas encore `technologyIds`, conserve son tableau `technologies`.
 */
export async function resolveProjectsTechnologyNames(
  db: Db,
  docs: readonly Record<string, unknown>[]
): Promise<Map<string, string[]>> {
  const allObjectIds = new Map<string, ObjectId>();

  for (const doc of docs) {
    const rawIds = doc.technologyIds;
    if (!Array.isArray(rawIds)) continue;
    for (const rawId of rawIds) {
      const idStr = String(rawId ?? "").trim();
      if (!ObjectId.isValid(idStr) || allObjectIds.has(idStr)) continue;
      allObjectIds.set(idStr, new ObjectId(idStr));
    }
  }

  const skillNameById = new Map<string, string>();
  if (allObjectIds.size > 0) {
    const skillDocs = await db
      .collection("skills")
      .find(
        { _id: { $in: [...allObjectIds.values()] } },
        { projection: { name: 1 } }
      )
      .toArray();

    for (const skill of skillDocs) {
      skillNameById.set(String(skill._id), String(skill.name ?? "").trim());
    }
  }

  const resolvedByProjectId = new Map<string, string[]>();
  for (const doc of docs) {
    const projectId = String(doc._id ?? "");
    const rawIds = doc.technologyIds;

    if (Array.isArray(rawIds)) {
      const names = rawIds
        .map((id) => skillNameById.get(String(id ?? "").trim()))
        .filter((name): name is string => Boolean(name));
      resolvedByProjectId.set(projectId, names);
    } else if (Array.isArray(doc.technologies)) {
      resolvedByProjectId.set(
        projectId,
        doc.technologies.map((t) => String(t).trim()).filter(Boolean)
      );
    } else {
      resolvedByProjectId.set(projectId, []);
    }
  }

  return resolvedByProjectId;
}

/**
 * Retire la référence d'une compétence supprimée de tous les projets.
 */
export async function unlinkDeletedSkillFromProjects(
  db: Db,
  skillId: string,
  skillName?: string
): Promise<void> {
  const pullUpdate: Record<string, unknown> = {
    technologyIds: skillId,
  };
  if (skillName?.trim()) {
    pullUpdate.technologies = skillName.trim();
  }

  await db
    .collection("projects")
    .updateMany({}, { $pull: pullUpdate } as never);
}
