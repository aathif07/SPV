import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

/*
 * Admin uploads are kept on the server's disk. The folder sits outside the app
 * so that deploying a new version does not remove it.
 */
function uploadRoot(): string {
  return path.resolve(process.env.UPLOAD_DIR?.trim() || path.join(homedir(), "spv-uploads"));
}

/** The file type decides the extension, never the uploaded file name. */
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

const CONTENT_TYPES = new Map(
  Object.entries(EXTENSIONS).map(([type, extension]) => [extension, type]),
);

/** Builds a collision-free, URL-safe key like `blog/2026/ab12cd34-photo.jpg`. */
function buildObjectKey(filename: string, extension: string): string {
  const stem =
    filename
      .toLowerCase()
      .replace(/\.[^.]*$/, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(-60) || "image";
  const id = crypto.randomUUID().slice(0, 8);
  return `blog/${new Date().getFullYear()}/${id}-${stem}.${extension}`;
}

export async function uploadObject(
  filename: string,
  contentType: string,
  body: ArrayBuffer,
): Promise<{ publicUrl: string; key: string }> {
  const extension = EXTENSIONS[contentType];
  if (!extension) throw new Error(`Unsupported image type: ${contentType}`);

  const key = buildObjectKey(filename, extension);
  const target = path.join(uploadRoot(), key);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, new Uint8Array(body));
  return { publicUrl: `/api/media/${key}`, key };
}

/** Returns null when there is no such image. */
export async function readObject(
  key: string,
): Promise<{ body: Uint8Array<ArrayBuffer>; contentType: string } | null> {
  const contentType = CONTENT_TYPES.get(path.extname(key).slice(1).toLowerCase());
  if (!contentType) return null;

  const root = uploadRoot();
  const target = path.resolve(root, key);
  if (!target.startsWith(root + path.sep)) return null;

  try {
    return { body: new Uint8Array(await readFile(target)), contentType };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
