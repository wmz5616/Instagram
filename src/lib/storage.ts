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

const ALLOWED_FOLDERS = new Set<UploadFolder>([
  "avatars",
  "posts",
  "stories",
  "reels",
  "messages",
]);

// SVG intentionally excluded to prevent Stored Same-Origin XSS
const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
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
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

/**
 * Verifies binary magic bytes match the claimed media MIME type to prevent MIME spoofing / polyglots.
 */
function verifyMagicBytes(buffer: Buffer, mime: string): boolean {
  if (buffer.length < 12) return false;
  switch (mime) {
    case "image/jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case "image/png":
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    case "image/gif":
      return (
        buffer.subarray(0, 6).toString("ascii") === "GIF87a" ||
        buffer.subarray(0, 6).toString("ascii") === "GIF89a"
      );
    case "image/webp":
      return (
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case "video/mp4":
    case "video/quicktime":
      // ISO Base Media File Format: ftyp box at bytes 4..7
      return buffer.subarray(4, 8).toString("ascii") === "ftyp";
    case "video/webm":
      return (
        buffer[0] === 0x1a &&
        buffer[1] === 0x45 &&
        buffer[2] === 0xdf &&
        buffer[3] === 0xa3
      );
    default:
      return false;
  }
}

export async function removeUploadedFile(url: string): Promise<void> {
  if (!url.startsWith("/uploads/") || url.includes("..")) return;
  try {
    const abs = path.join(process.cwd(), "public", url.replace(/^\/+/, ""));
    await fs.unlink(abs);
  } catch {
    // Ignore cleanup errors
  }
}

export async function saveUploadedFile(
  file: File,
  folder: UploadFolder = "posts"
): Promise<StoredFileResult> {
  const safeFolder: UploadFolder = ALLOWED_FOLDERS.has(folder) ? folder : "posts";
  const isImage = ALLOWED_IMAGE_MIMES.has(file.type);
  const isVideo = ALLOWED_VIDEO_MIMES.has(file.type);

  if (!isImage && !isVideo) {
    throw new Error(`Unsupported file type: ${file.type || "unknown"}`);
  }

  if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
    throw new Error("File size must be between 1B and 25MB");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!verifyMagicBytes(buffer, file.type)) {
    throw new Error("File content does not match declared media type");
  }

  const ext = EXT_MAP[file.type] || (isVideo ? ".mp4" : ".jpg");
  const filename = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;
  const relativeDir = path.join("uploads", safeFolder);
  const absoluteDir = path.join(process.cwd(), "public", relativeDir);

  await fs.mkdir(absoluteDir, { recursive: true });
  await fs.writeFile(path.join(absoluteDir, filename), buffer);

  return {
    url: `/uploads/${safeFolder}/${filename}`,
    mediaType: isVideo ? "VIDEO" : "IMAGE",
    mimeType: file.type,
    size: buffer.length,
  };
}
