import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { removeUploadedFile } from "@/lib/storage";
import { handlePrismaRouteError } from "@/lib/security";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const story = await prisma.story.findUnique({
      where: { id },
      select: { id: true, authorId: true, mediaUrl: true },
    });

    if (!story) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    if (story.authorId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.story.delete({ where: { id } });
    if (story.mediaUrl) {
      await removeUploadedFile(story.mediaUrl);
    }

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to delete story");
  }
}
