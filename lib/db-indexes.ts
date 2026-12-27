import type { Db } from "mongodb";

const globalForIndexes = globalThis as typeof globalThis & {
  __portfolioIndexesPromise?: Promise<void> | null;
};

/**
 * Crée de façon idempotente les index MongoDB essentiels une seule fois
 * par processus Node.js afin d'accélérer les requêtes (accueil, /projets,
 * /skills, /admin/messages) et de limiter la charge CPU sur le VPS.
 */
export function ensurePortfolioIndexes(db: Db): Promise<void> {
  if (globalForIndexes.__portfolioIndexesPromise) {
    return globalForIndexes.__portfolioIndexesPromise;
  }

  globalForIndexes.__portfolioIndexesPromise = (async () => {
    try {
      await Promise.allSettled([
        db
          .collection("projects")
          .createIndex({ published: 1, featured: -1, createdAt: -1 }),
        db
          .collection("projects")
          .createIndex({ publicId: 1 }, { sparse: true }),
        db.collection("projects").createIndex({ slug: 1 }, { sparse: true }),
        db.collection("skills").createIndex({ createdAt: -1 }),
        db.collection("skills").createIndex({ name: 1 }),
        db
          .collection("messages")
          .createIndex({ status: 1, createdAt: -1 }),
        db
          .collection("email_template_pairs")
          .createIndex({ isActive: 1, updatedAt: -1 }),
        db.collection("auth_logs").createIndex({ createdAt: -1 }),
      ]);
    } catch (error) {
      console.warn("ensurePortfolioIndexes warning:", error);
    }
  })();

  return globalForIndexes.__portfolioIndexesPromise;
}
