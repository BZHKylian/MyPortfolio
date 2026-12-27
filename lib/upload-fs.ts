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
 * Supprime les segments de métadonnées EXIF/XMP/IPTC/commentaires d'un JPEG
 * en pur Node.js (filet de sécurité si `sharp` est indisponible).
 */
function stripJpegMetadata(buffer: Buffer): Buffer {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) {
    return buffer;
  }
  const chunks: Buffer[] = [buffer.subarray(0, 2)]; // SOI
  let offset = 2;

  while (offset < buffer.length - 1) {
    if (buffer[offset] !== 0xff) {
      chunks.push(buffer.subarray(offset));
      break;
    }
    const marker = buffer[offset + 1];
    // Start Of Scan (SOS) ou End Of Image (EOI) : on garde le reste intact
    if (marker === 0xda || marker === 0xd9) {
      chunks.push(buffer.subarray(offset));
      break;
    }
    // Marqueurs autonomes sans longueur
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      chunks.push(buffer.subarray(offset, offset + 2));
      offset += 2;
      continue;
    }
    if (offset + 4 > buffer.length) break;
    const segmentLength = buffer.readUInt16BE(offset + 2);
    const segmentEnd = offset + 2 + segmentLength;
    if (segmentEnd > buffer.length) break;

    // Retire APP1..APP15 (EXIF, XMP, IPTC, GPS, etc.) et COM (commentaires),
    // mais conserve APP0 (JFIF) indispensable à certains décodeurs.
    const isMetadata =
      (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe;
    if (!isMetadata) {
      chunks.push(buffer.subarray(offset, segmentEnd));
    }
    offset = segmentEnd;
  }

  return Buffer.concat(chunks);
}

/**
 * Supprime les chunks de métadonnées d'un PNG (eXIf, tEXt, zTXt, iTXt, tIME)
 * en pur Node.js (filet de sécurité si `sharp` est indisponible).
 */
function stripPngMetadata(buffer: Buffer): Buffer {
  const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (buffer.length < 8 || !buffer.subarray(0, 8).equals(pngSignature)) {
    return buffer;
  }
  const dropTypes = new Set(["eXIf", "tEXt", "zTXt", "iTXt", "tIME"]);
  const chunks: Buffer[] = [buffer.subarray(0, 8)];
  let offset = 8;

  while (offset + 8 <= buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString("ascii", offset + 4, offset + 8);
    const chunkEnd = offset + 12 + length; // len(4) + type(4) + data + crc(4)
    if (chunkEnd > buffer.length) break;
    if (!dropTypes.has(type)) {
      chunks.push(buffer.subarray(offset, chunkEnd));
    }
    offset = chunkEnd;
    if (type === "IEND") break;
  }

  return Buffer.concat(chunks);
}

/**
 * Nettoie les blocs `<metadata>` et commentaires XML d'un SVG uploadé.
 */
function stripSvgMetadata(buffer: Buffer): Buffer {
  const cleaned = buffer
    .toString("utf8")
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  return Buffer.from(cleaned, "utf8");
}

function stripFallbackMetadata(buffer: Buffer, mimeType: string): Buffer {
  if (mimeType === "image/jpeg") return stripJpegMetadata(buffer);
  if (mimeType === "image/png") return stripPngMetadata(buffer);
  if (mimeType === "image/svg+xml") return stripSvgMetadata(buffer);
  return buffer;
}

/**
 * Compresse un buffer d'image en AVIF (privilégié pour sa légèreté et sa
 * qualité) et supprime systématiquement les métadonnées EXIF/GPS/XMP/IPTC
 * (`sharp` les retire par défaut dès qu'on ne rappelle pas `.withMetadata()`).
 * Repli automatique en WebP puis nettoyage binaire si `sharp` est indisponible.
 */
export async function compressImageBuffer(
  buffer: Buffer,
  mimeType: string,
  fallbackExt: string
): Promise<{ buffer: Buffer; ext: string }> {
  if (mimeType === "image/svg+xml") {
    return { buffer: stripSvgMetadata(buffer), ext: fallbackExt };
  }
  if (mimeType === "image/gif") {
    return { buffer, ext: fallbackExt };
  }

  const sharp = await loadSharp();
  if (!sharp) {
    return { buffer: stripFallbackMetadata(buffer, mimeType), ext: fallbackExt };
  }

  // .rotate() applique l'orientation EXIF aux pixels avant suppression des métadonnées.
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
    console.warn("WebP compression failed, stripping metadata only:", webpError);
    return { buffer: stripFallbackMetadata(buffer, mimeType), ext: fallbackExt };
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
