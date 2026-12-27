import fs from "node:fs/promises";
import path from "node:path";

const DIR_MODE = 0o755;
const FILE_MODE = 0o644;

function getConfiguredOwnership(): { uid: number; gid: number } | null {
  const rawUid = process.env.UPLOAD_UID?.trim();
  const rawGid = process.env.UPLOAD_GID?.trim();
  if (!rawUid || !rawGid) return null;

  const uid = Number.parseInt(rawUid, 10);
  const gid = Number.parseInt(rawGid, 10);
  if (!Number.isInteger(uid) || !Number.isInteger(gid) || uid < 0 || gid < 0) {
    return null;
  }
  return { uid, gid };
}

async function applyPermissions(targetPath: string, mode: number) {
  try {
    await fs.chmod(targetPath, mode);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "EPERM" && code !== "EACCES") {
      throw error;
    }
  }

  const owner = getConfiguredOwnership();
  if (!owner) return;

  try {
    await fs.chown(targetPath, owner.uid, owner.gid);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "EPERM" && code !== "EACCES") {
      throw error;
    }
  }
}

/**
 * Crée toute l'arborescence `public/assets/image/<segments>` dossier par dossier
 * en appliquant explicitement `0o755` sur chaque niveau (et `chown` si
 * `UPLOAD_UID` / `UPLOAD_GID` sont définis, utile lorsque le conteneur tourne en root).
 */
export async function ensureUploadDir(...segments: string[]): Promise<string> {
  const parts = ["public", "assets", "image", ...segments];
  let current = process.cwd();

  for (const part of parts) {
    current = path.join(/*turbopackIgnore: true*/ current, part);
    await fs.mkdir(current, { recursive: true });
    await applyPermissions(current, DIR_MODE);
  }

  return current;
}

/**
 * Écrit un fichier uploadé avec des droits lisibles (`0o644`) et, si configuré,
 * réassigne le propriétaire via `UPLOAD_UID` / `UPLOAD_GID`.
 */
export async function writeUploadFile(
  filePath: string,
  buffer: Buffer
): Promise<void> {
  await fs.writeFile(filePath, buffer);
  await applyPermissions(filePath, FILE_MODE);
}

/**
 * Supprime un fichier image local en vérifiant qu'il appartient bien au dossier
 * attendu (protection contre le path traversal). Ignore silencieusement `ENOENT`.
 */
export async function deleteUploadFileIfLocal(
  imageUrl: string,
  expectedPrefix: string,
  ...segments: string[]
): Promise<void> {
  if (!imageUrl || !imageUrl.startsWith(expectedPrefix)) return;

  const uploadDir = path.join(
    process.cwd(),
    "public",
    "assets",
    "image",
    ...segments
  );
  const fileName = path.basename(imageUrl);
  const resolvedPath = path.resolve(uploadDir, fileName);
  if (!resolvedPath.startsWith(uploadDir + path.sep)) return;

  try {
    await fs.unlink(resolvedPath);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "ENOENT") {
      console.warn("Unable to remove local image:", error);
    }
  }
}
