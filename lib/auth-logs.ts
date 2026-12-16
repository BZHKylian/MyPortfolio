import clientPromise from "@/lib/mongodb";

export type AuthAttemptStatus = "success" | "denied";

export type AuthLogEntry = {
  _id?: unknown;
  discordId: string;
  username: string;
  status: AuthAttemptStatus;
  createdAt: Date;
};

const DB_NAME = "admin";
const COLLECTION_NAME = "auth_logs";

let ttlIndexEnsured = false;

async function ensureTtlIndex() {
  if (ttlIndexEnsured) return;
  const client = await clientPromise;
  const db = client.db(DB_NAME);
  await db
    .collection(COLLECTION_NAME)
    .createIndex({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });
  ttlIndexEnsured = true;
}

export async function logDiscordAuthAttempt(params: {
  discordId: string;
  username: string;
  status: AuthAttemptStatus;
}) {
  try {
    await ensureTtlIndex();
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    await db.collection(COLLECTION_NAME).insertOne({
      discordId: params.discordId,
      username: params.username,
      status: params.status,
      createdAt: new Date(),
    });
  } catch (error) {
    console.error("[AuthLog] Erreur d'écriture MongoDB :", error);
  }
}

export async function getAuthLogsSummary(limit = 25) {
  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const collection = db.collection<AuthLogEntry>(COLLECTION_NAME);

    // Dernière connexion réussie
    // Avant-dernière connexion réussie (la précédente avant la session actuelle)
    const previousSuccessRows = await collection
      .find({ status: "success" })
      .sort({ createdAt: -1 })
      .skip(1)
      .limit(1)
      .toArray();

    const previousSuccess = previousSuccessRows[0] ?? null;

    // Toutes les tentatives récentes (succès et refus)
    const recentLogs = await collection
      .find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    // Tentatives refusées ("denied")
    const deniedLogs = await collection
      .find({ status: "denied" })
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    const totalDenied = await collection.countDocuments({ status: "denied" });

    return {
      previousSuccess ,
      recentLogs,
      deniedLogs,
      totalDenied,
    };
  } catch (error) {
    console.error("[AuthLog] Erreur de lecture MongoDB :", error);
    return {
      previousSuccess : null,
      recentLogs: [],
      deniedLogs: [],
      totalDenied: 0,
    };
  }
}