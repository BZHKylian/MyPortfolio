import { MongoClient, type Db, type MongoClientOptions } from "mongodb";
import { ensurePortfolioIndexes } from "@/lib/db-indexes";

const DEFAULT_DB_NAME = process.env.MONGODB_DB || "portfolio";

const MONGO_CLIENT_OPTIONS: MongoClientOptions = {
  maxPoolSize: 5,
  minPoolSize: 0,
  serverSelectionTimeoutMS: 5000,
  connectTimeoutMS: 5000,
  socketTimeoutMS: 10000,
  maxIdleTimeMS: 30000,
  retryReads: false,
};

interface MongoGlobalCache {
  client: MongoClient | null;
  promise: Promise<MongoClient> | null;
}

const globalForMongo = globalThis as typeof globalThis & {
  __portfolioMongo?: MongoGlobalCache;
};

const mongoCache: MongoGlobalCache =
  globalForMongo.__portfolioMongo ??
  (globalForMongo.__portfolioMongo = {
    client: null,
    promise: null,
  });

/**
 * Retourne le singleton MongoClient partagé (dev ET production).
 * Ne jamais appeler `.close()` sur l'instance retournée : le pool est borné
 * (`maxPoolSize: 5`) et libère ses connexions inactives via `maxIdleTimeMS`.
 */
export function getMongoClient(): Promise<MongoClient> {
  if (mongoCache.promise) {
    return mongoCache.promise;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return Promise.reject(
      new Error("Veuillez ajouter votre MONGODB_URI dans le fichier .env.local")
    );
  }

  const client = new MongoClient(uri, MONGO_CLIENT_OPTIONS);
  mongoCache.client = client;

  mongoCache.promise = client.connect().catch((error) => {
    // Nettoie la promesse en échec afin que la prochaine requête puisse tenter
    // une reconnexion propre (sans boucle de retry immédiate).
    mongoCache.client = null;
    mongoCache.promise = null;
    void client.close().catch(() => {
      // Ignorer les erreurs de fermeture sur un client non connecté.
    });
    throw error;
  });

  return mongoCache.promise;
}

/**
 * Helper centralisé pour obtenir directement la base MongoDB du portfolio.
 */
export async function getDb(dbName: string = DEFAULT_DB_NAME): Promise<Db> {
  const client = await getMongoClient();
  const db = client.db(dbName);
  // Démarre l'indexation idempotente une seule fois sans bloquer la requête
  void ensurePortfolioIndexes(db);
  return db;
}

/**
 * Export par défaut rétro-compatible avec les imports `await clientPromise`.
 * L'évaluation est paresseuse (ne plante pas à l'import pendant `next build`)
 * et délègue toujours à l'unique promesse singleton stockée sur `globalThis`.
 */
const clientPromise: Promise<MongoClient> = {
  [Symbol.toStringTag]: "Promise",
  then(onfulfilled, onrejected) {
    return getMongoClient().then(onfulfilled, onrejected);
  },
  catch(onrejected) {
    return getMongoClient().catch(onrejected);
  },
  finally(onfinally) {
    return getMongoClient().finally(onfinally);
  },
};

export default clientPromise;
