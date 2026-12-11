import { NextResponse } from "next/server";
import { NotificationType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: commentId } = await context.params;
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { id: true, authorId: true, postId: true },
    });
    if (!comment) {
      return NextResponse.json({ error: "Comment not found" }, { status: 404 });
    }

    const existing = await prisma.commentLike.findUnique({
      where: { userId_commentId: { userId, commentId } },
    });

    let isLiked = false;
    if (existing) {
      await prisma.commentLike.delete({ where: { id: existing.id } });
    } else {
      await prisma.commentLike.create({ data: { userId, commentId } });
      isLiked = true;

      if (comment.authorId !== userId) {
        await prisma.notification.create({
          data: {
            recipientId: comment.authorId,
            actorId: userId,
            type: NotificationType.COMMENT_LIKE,
            postId: comment.postId,
            commentId,
          },
        });
      }
    }

    const likeCount = await prisma.commentLike.count({ where: { commentId } });
    return NextResponse.json({ isLiked, likeCount });
  } catch (err) {
    console.error("POST /api/comments/[id]/like error:", err);
    return NextResponse.json({ error: "Failed to toggle comment like" }, { status: 500 });
  }
}
