import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

/**
 * Endpoint de santé léger pour Docker / Uptime Kuma / monitoring VPS.
 */
export async function GET() {
  const startedAt = performance.now();
  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    return NextResponse.json(
      {
        status: "ok",
        db: "connected",
        latencyMs: Math.round(performance.now() - startedAt),
        uptimeSeconds: Math.round(process.uptime()),
      },
      {
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch {
    return NextResponse.json(
      {
        status: "degraded",
        db: "error",
        latencyMs: Math.round(performance.now() - startedAt),
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
}
