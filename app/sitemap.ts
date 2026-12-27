import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getDb } from "@/lib/mongodb";

const SITE_URL =
  process.env.NODE_ENV === "production"
    ? "https://kylianhouedec.fr"
    : "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/projets",
    "/skills",
    "/parcours",
    "/cv",
    "/faq",
    "/charte-graphique",
    "/contact",
    "/mentions-legales",
    "/confidentialite",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));

  try {
    const db = await getDb();
    const projects = await db
      .collection("projects")
      .find(
        { published: true, publicId: { $exists: true, $ne: "" } },
        { projection: { publicId: 1, updatedAt: 1 } }
      )
      .toArray();

    const projectRoutes: MetadataRoute.Sitemap = projects.map((p) => ({
      url: `${SITE_URL}/projets?id=${encodeURIComponent(String(p.publicId))}`,
      lastModified:
        p.updatedAt instanceof Date ? p.updatedAt : undefined,
      changeFrequency: "monthly",
      priority: 0.8,
    }));

    return [...staticRoutes, ...projectRoutes];
  } catch {
    return staticRoutes;
  }
}
