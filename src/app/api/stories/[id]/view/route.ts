import { NextResponse } from "next/server";
import { NotificationType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: storyId } = await context.params;
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let toggleLike = false;
    try {
      const body = await req.json();
      toggleLike = Boolean(body?.toggleLike);
    } catch {
      // view only
    }

    const story = await prisma.story.findUnique({
      where: { id: storyId },
      select: { id: true, authorId: true },
    });
    if (!story) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    const existing = await prisma.storyView.findUnique({
      where: { storyId_viewerId: { storyId, viewerId: userId } },
    });

    let liked = existing?.liked ?? false;
    if (!existing) {
      liked = toggleLike;
      await prisma.storyView.create({
        data: { storyId, viewerId: userId, liked },
      });
    } else if (toggleLike) {
      liked = !existing.liked;
      await prisma.storyView.update({
        where: { id: existing.id },
        data: { liked },
      });
    }

    if (toggleLike && liked && story.authorId !== userId) {
      await prisma.notification.create({
        data: {
          recipientId: story.authorId,
          actorId: userId,
          type: NotificationType.STORY_LIKE,
        },
      });
    }

    return NextResponse.json({ isViewed: true, isLiked: liked });
  } catch (err) {
    console.error("POST /api/stories/[id]/view error:", err);
    return NextResponse.json({ error: "Failed to record story view" }, { status: 500 });
  }
}
