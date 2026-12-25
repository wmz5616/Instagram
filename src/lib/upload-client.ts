"use client";

import { genUploader } from "uploadthing/client";
import type { OurFileRouter } from "@/app/api/uploadthing/core";

export type UploadFolder = keyof OurFileRouter;

export interface UploadedMediaFile {
  url: string;
  mediaType: "IMAGE" | "VIDEO";
  mimeType: string;
  size: number;
}

const { uploadFiles } = genUploader<OurFileRouter>();

export async function uploadMedia(
  folder: UploadFolder,
  files: File | File[]
): Promise<{ file: UploadedMediaFile; files: UploadedMediaFile[] }> {
  const list = Array.isArray(files) ? files : [files];
  if (list.length === 0) {
    throw new Error("No file selected");
  }

  const res = await uploadFiles(folder, { files: list });
  const mapped: UploadedMediaFile[] = res.map((item, idx) => {
    const rawFile = list[idx];
    const mime = item.type || rawFile?.type || "image/jpeg";
    return {
      url: item.ufsUrl || item.url,
      mediaType: mime.startsWith("video/") ? "VIDEO" : "IMAGE",
      mimeType: mime,
      size: item.size ?? rawFile?.size ?? 0,
    };
  });

  if (mapped.length === 0) {
    throw new Error("Upload failed");
  }

  return { file: mapped[0], files: mapped };
}
