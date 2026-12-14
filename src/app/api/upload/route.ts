import { NextResponse } from "next/server";
import { getCurrentUserId } from "@/lib/auth";
import {
  saveUploadedFile,
  removeUploadedFile,
  type UploadFolder,
  type StoredFileResult,
} from "@/lib/storage";

const ALLOWED_FOLDERS = new Set<UploadFolder>([
  "avatars",
  "posts",
  "stories",
  "reels",
  "messages",
]);
const MAX_FILES_PER_REQUEST = 10;
const MAX_TOTAL_BYTES = 50 * 1024 * 1024; // 50MB total per request

export async function POST(req: Request) {
  const savedSoFar: StoredFileResult[] = [];
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const folderRaw = (formData.get("folder") as string) || "posts";
    const folder: UploadFolder = ALLOWED_FOLDERS.has(folderRaw as UploadFolder)
      ? (folderRaw as UploadFolder)
      : "posts";

    const files = formData.getAll("file").filter((f): f is File => f instanceof File);
    if (files.length === 0) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    if (files.length > MAX_FILES_PER_REQUEST) {
      return NextResponse.json(
        { error: `Maximum ${MAX_FILES_PER_REQUEST} files per upload` },
        { status: 400 }
      );
    }

    const totalSize = files.reduce((sum, f) => sum + f.size, 0);
    if (totalSize > MAX_TOTAL_BYTES) {
      return NextResponse.json({ error: "Total upload size exceeds 50MB" }, { status: 400 });
    }

    for (const file of files) {
      const saved = await saveUploadedFile(file, folder);
      savedSoFar.push(saved);
    }

    return NextResponse.json(
      { files: savedSoFar, file: savedSoFar[0], url: savedSoFar[0]?.url },
      { status: 201 }
    );
  } catch (err) {
    // Clean up any partial writes on batch failure
    await Promise.all(savedSoFar.map((f) => removeUploadedFile(f.url)));
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
