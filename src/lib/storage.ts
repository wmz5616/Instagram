import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

export type UploadFolder = "avatars" | "posts" | "stories" | "reels" | "messages";

export interface StoredFileResult {
  url: string;
  mediaType: "IMAGE" | "VIDEO";
  mimeType: string;
  size: number;
}

const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

const ALLOWED_VIDEO_MIMES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

const EXT_MAP: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

/**
 * Storage abstraction layer.
 * Currently writes to local `public/uploads/<folder>/` for offline-safe local development.
 * When migrating to cloud storage (S3 / OSS / R2), swap implementation behind STORAGE_DRIVER.
 */
export async function saveUploadedFile(
  file: File,
  folder: UploadFolder = "posts"
): Promise<StoredFileResult> {
  const isImage = ALLOWED_IMAGE_MIMES.has(file.type);
  const isVideo = ALLOWED_VIDEO_MIMES.has(file.type);

  if (!isImage && !isVideo) {
    throw new Error(`Unsupported file type: ${file.type || "unknown"}`);
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("File size exceeds 25MB limit");
  }

  const ext = EXT_MAP[file.type] || path.extname(file.name) || (isVideo ? ".mp4" : ".jpg");
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const relativeDir = path.join("uploads", folder);
  const absoluteDir = path.join(process.cwd(), "public", relativeDir);

  await fs.mkdir(absoluteDir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(absoluteDir, filename), buffer);

  return {
    url: `/uploads/${folder}/${filename}`,
    mediaType: isVideo ? "VIDEO" : "IMAGE",
    mimeType: file.type,
    size: file.size,
  };
}
