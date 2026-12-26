import type { Db } from "mongodb";

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Ajoute automatiquement en base `skills` les technologies saisies dans un projet
 * lorsqu'elles n'existent pas encore (comparaison insensible à la casse).
 * Les fiches créées sont volontairement vides (juste le nom) afin que l'admin
 * puisse les compléter plus tard (logo, catégories, niveau, description).
 */
export async function syncSkillsFromProject(
  db: Db,
  technologies: readonly string[]
): Promise<void> {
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

  if (uniqueNames.length === 0) return;

  const collection = db.collection("skills");

  await Promise.all(
    uniqueNames.map(async (name) => {
      const existing = await collection.findOne(
        { name: { $regex: `^${escapeRegex(name)}$`, $options: "i" } },
        { projection: { _id: 1 } }
      );
      if (existing) return;

      await collection.insertOne({
        name,
        categories: [],
        level: "",
        description: "",
        imageUrl: "",
        createdAt: new Date(),
      });
    })
  );
}
