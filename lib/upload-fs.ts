import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const DIR_MODE = 0o755;
const FILE_MODE = 0o644;
const MAX_IMAGE_DIMENSION = 1920;

interface SharpLikeInstance {
  rotate(): SharpLikeInstance;
  resize(options: {
    width: number;
    height: number;
    fit: "inside";
    withoutEnlargement: boolean;
  }): SharpLikeInstance;
  avif(options: { quality: number; effort: number }): SharpLikeInstance;
  webp(options: { quality: number }): SharpLikeInstance;
  toBuffer(): Promise<Buffer>;
}

type SharpFactory = (input: Buffer) => SharpLikeInstance;

let sharpLoaderPromise: Promise<SharpFactory | null> | null = null;

async function loadSharp(): Promise<SharpFactory | null> {
  if (!sharpLoaderPromise) {
    sharpLoaderPromise = (async () => {
      try {
        const modName = "sharp";
        const mod = (await import(/* turbopackIgnore: true */ modName)) as {
          default?: SharpFactory;
        };
        return typeof mod.default === "function" ? mod.default : null;
      } catch {
        return null;
      }
    })();
  }
  return sharpLoaderPromise;
}

/**
 * Compresse un buffer d'image en AVIF (privilégié pour sa légèreté et sa
 * qualité), avec repli automatique en WebP puis conservation du format
 * d'origine si `sharp` n'est pas disponible ou pour les formats vectoriels/animés.
 */
export async function compressImageBuffer(
  buffer: Buffer,
  mimeType: string,
  fallbackExt: string
): Promise<{ buffer: Buffer; ext: string }> {
  if (mimeType === "image/svg+xml" || mimeType === "image/gif") {
    return { buffer, ext: fallbackExt };
  }

  const sharp = await loadSharp();
  if (!sharp) {
    return { buffer, ext: fallbackExt };
  }

  try {
    const avifBuffer = await sharp(buffer)
      .rotate()
      .resize({
        width: MAX_IMAGE_DIMENSION,
        height: MAX_IMAGE_DIMENSION,
        fit: "inside",
        withoutEnlargement: true,
      })
      .avif({ quality: 68, effort: 4 })
      .toBuffer();

    return { buffer: avifBuffer, ext: ".avif" };
  } catch (avifError) {
    console.warn("AVIF compression failed, trying WebP:", avifError);
  }

  try {
    const webpBuffer = await sharp(buffer)
      .rotate()
      .resize({
        width: MAX_IMAGE_DIMENSION,
        height: MAX_IMAGE_DIMENSION,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 80 })
      .toBuffer();

    return { buffer: webpBuffer, ext: ".webp" };
  } catch (webpError) {
    console.warn("WebP compression failed, keeping original:", webpError);
    return { buffer, ext: fallbackExt };
  }
}

/**
 * Compresse une image uploadée (AVIF > WebP), crée son dossier avec droits
 * `0o755`, l'écrit en `0o644` et retourne son URL publique locale.
 */
export async function optimizeAndSaveImage(options: {
  file: File;
  baseName: string;
  fallbackExt: string;
  prefix: string;
  segments: string[];
}): Promise<string> {
  const uploadDir = await ensureUploadDir(...options.segments);
  const rawBuffer = Buffer.from(await options.file.arrayBuffer());
  const { buffer, ext } = await compressImageBuffer(
    rawBuffer,
    options.file.type,
    options.fallbackExt
  );

  const uniqueSuffix = crypto.randomBytes(4).toString("hex");
  const fileName = `${options.baseName}-${uniqueSuffix}${ext}`;
  const targetPath = path.join(uploadDir, fileName);

  await writeUploadFile(targetPath, buffer);
  return `${options.prefix}${fileName}`;
}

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
