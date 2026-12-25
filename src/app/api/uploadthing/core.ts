import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { getCurrentUserId } from "@/lib/auth";

const f = createUploadthing();

const requireAuth = async () => {
  const userId = await getCurrentUserId();
  if (!userId) {
    throw new UploadThingError("Unauthorized");
  }
  return { userId };
};

export const ourFileRouter = {
  avatars: f({
    image: { maxFileSize: "32MB", maxFileCount: 1 },
  })
    .middleware(requireAuth)
    .onUploadComplete(async ({ file }) => ({
      url: file.ufsUrl || file.url,
      mediaType: "IMAGE" as const,
      mimeType: file.type,
      size: file.size,
    })),

  posts: f({
    image: { maxFileSize: "32MB", maxFileCount: 10 },
    video: { maxFileSize: "32MB", maxFileCount: 10 },
  })
    .middleware(requireAuth)
    .onUploadComplete(async ({ file }) => ({
      url: file.ufsUrl || file.url,
      mediaType: file.type.startsWith("video/") ? ("VIDEO" as const) : ("IMAGE" as const),
      mimeType: file.type,
      size: file.size,
    })),

  stories: f({
    image: { maxFileSize: "32MB", maxFileCount: 10 },
    video: { maxFileSize: "32MB", maxFileCount: 10 },
  })
    .middleware(requireAuth)
    .onUploadComplete(async ({ file }) => ({
      url: file.ufsUrl || file.url,
      mediaType: file.type.startsWith("video/") ? ("VIDEO" as const) : ("IMAGE" as const),
      mimeType: file.type,
      size: file.size,
    })),

  reels: f({
    image: { maxFileSize: "32MB", maxFileCount: 10 },
    video: { maxFileSize: "32MB", maxFileCount: 10 },
  })
    .middleware(requireAuth)
    .onUploadComplete(async ({ file }) => ({
      url: file.ufsUrl || file.url,
      mediaType: file.type.startsWith("video/") ? ("VIDEO" as const) : ("IMAGE" as const),
      mimeType: file.type,
      size: file.size,
    })),

  messages: f({
    image: { maxFileSize: "32MB", maxFileCount: 10 },
    video: { maxFileSize: "32MB", maxFileCount: 10 },
  })
    .middleware(requireAuth)
    .onUploadComplete(async ({ file }) => ({
      url: file.ufsUrl || file.url,
      mediaType: file.type.startsWith("video/") ? ("VIDEO" as const) : ("IMAGE" as const),
      mimeType: file.type,
      size: file.size,
    })),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
