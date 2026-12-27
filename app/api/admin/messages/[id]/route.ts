import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { getDb } from "@/lib/mongodb";

const DB_NAME = process.env.MONGODB_DB || "portfolio";
const VALID_STATUSES = new Set(["unread", "read", "archived"]);

export async function PATCH(
  req: NextRequest,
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

    const body = (await req.json()) as Record<string, unknown>;
    const status = String(body.status ?? "");
    if (!VALID_STATUSES.has(status)) {
      return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
    }

    const db = await getDb(DB_NAME);
    const result = await db
      .collection("messages")
      .updateOne(
        { _id: new ObjectId(id) },
        { $set: { status, updatedAt: new Date() } }
      );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: "Message introuvable." },
        { status: 404 }
      );
    }

    return NextResponse.json({ _id: id, status });
  } catch (error) {
    console.error("PATCH /api/admin/messages/[id] error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour du message." },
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

    const db = await getDb(DB_NAME);
    const result = await db
      .collection("messages")
      .deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: "Message introuvable." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deleted: true, _id: id });
  } catch (error) {
    console.error("DELETE /api/admin/messages/[id] error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la suppression du message." },
      { status: 500 }
    );
  }
}
