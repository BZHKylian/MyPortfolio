import { NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { getDb } from "@/lib/mongodb";

const DB_NAME = process.env.MONGODB_DB || "portfolio";

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const db = await getDb(DB_NAME);
    const docs = await db
      .collection("messages")
      .find({})
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray();

    const messages = docs.map((d) => ({
      _id: String(d._id),
      name: String(d.name ?? ""),
      email: String(d.email ?? ""),
      subject: String(d.subject ?? ""),
      message: String(d.message ?? ""),
      status:
        d.status === "read" || d.status === "archived" ? d.status : "unread",
      emailSent: Boolean(d.emailSent),
      createdAt:
        d.createdAt instanceof Date
          ? d.createdAt.toISOString()
          : String(d.createdAt ?? ""),
    }));

    return NextResponse.json({ messages });
  } catch (error) {
    console.error("GET /api/admin/messages error:", error);
    return NextResponse.json(
      { error: "Impossible de charger les messages." },
      { status: 500 }
    );
  }
}
