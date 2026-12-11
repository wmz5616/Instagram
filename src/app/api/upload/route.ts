import { NextResponse } from "next/server";
import { getCurrentUserId } from "@/lib/auth";
import { saveUploadedFile, type UploadFolder } from "@/lib/storage";

const ALLOWED_FOLDERS = new Set<UploadFolder>(["avatars", "posts", "stories", "reels", "messages"]);

export async function POST(req: Request) {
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

    const results = [];
    for (const file of files) {
      const saved = await saveUploadedFile(file, folder);
      results.push(saved);
    }

    return NextResponse.json({ files: results, file: results[0] }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
