import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { UTApi } from "uploadthing/server";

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

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data).digest();
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function getS3Config() {
  const endpoint = process.env.S3_ENDPOINT?.trim().replace(/\/+$/, "");
  const bucket = process.env.S3_BUCKET?.trim();
  const accessKeyId = process.env.S3_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY?.trim();
  const region = process.env.S3_REGION?.trim() || "auto";
  const publicUrl = process.env.S3_PUBLIC_URL?.trim().replace(/\/+$/, "");
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey || !publicUrl) {
    return null;
  }
  return { endpoint, bucket, accessKeyId, secretAccessKey, region, publicUrl };
}

async function s3Request(
  method: "PUT" | "DELETE",
  key: string,
  body: Buffer,
  contentType?: string
): Promise<void> {
  const cfg = getS3Config();
  if (!cfg) {
    throw new Error("S3 storage driver is enabled but S3_* env vars are incomplete");
  }
  const url = new URL(`${cfg.endpoint}/${cfg.bucket}/${key}`);
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256Hex(body);

  const headers: Record<string, string> = {
    host: url.host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };
  if (contentType) headers["content-type"] = contentType;

  const signedHeaderKeys = Object.keys(headers).sort();
  const canonicalHeaders = signedHeaderKeys.map((k) => `${k}:${headers[k]}\n`).join("");
  const signedHeaders = signedHeaderKeys.join(";");
  const canonicalRequest = [
    method,
    url.pathname,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${cfg.region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${cfg.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, cfg.region);
  const kService = hmacSha256(kRegion, "s3");
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = crypto.createHmac("sha256", kSigning).update(stringToSign).digest("hex");

  headers.Authorization = `AWS4-HMAC-SHA256 Credential=${cfg.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(url.toString(), {
    method,
    headers,
    body: method === "PUT" ? new Uint8Array(body) : undefined,
  });
  if (!res.ok) {
    throw new Error(`S3 ${method} failed (HTTP ${res.status})`);
  }
}

function extractUploadThingKey(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (
      parsed.hostname.endsWith(".ufs.sh") ||
      parsed.hostname === "utfs.io" ||
      parsed.hostname.endsWith(".utfs.io")
    ) {
      const match = parsed.pathname.match(/\/f\/([^/?#]+)/);
      return match ? match[1] : null;
    }
    return null;
  } catch {
    return null;
  }
}

export async function removeUploadedFile(url: string): Promise<void> {
  const utKey = extractUploadThingKey(url);
  if (utKey && process.env.UPLOADTHING_TOKEN) {
    try {
      const utapi = new UTApi();
      await utapi.deleteFiles(utKey);
    } catch {
      // Ignore UploadThing cleanup errors
    }
    return;
  }
  const s3Cfg = process.env.STORAGE_DRIVER === "s3" ? getS3Config() : null;
  if (s3Cfg && url.startsWith(`${s3Cfg.publicUrl}/`)) {
    const key = url.slice(s3Cfg.publicUrl.length + 1);
    try {
      await s3Request("DELETE", key, Buffer.alloc(0));
    } catch {
      // Ignore cleanup errors
    }
    return;
  }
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

  if (process.env.STORAGE_DRIVER === "s3") {
    const s3Cfg = getS3Config();
    if (!s3Cfg) {
      throw new Error("STORAGE_DRIVER=s3 requires S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_PUBLIC_URL");
    }
    const key = `uploads/${safeFolder}/${filename}`;
    await s3Request("PUT", key, buffer, file.type);
    return {
      url: `${s3Cfg.publicUrl}/${key}`,
      mediaType: isVideo ? "VIDEO" : "IMAGE",
      mimeType: file.type,
      size: buffer.length,
    };
  }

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
