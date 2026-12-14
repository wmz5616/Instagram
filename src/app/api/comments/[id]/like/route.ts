import { NextResponse } from "next/server";
import { NotificationType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import {
  canAccessUserContent,
  handlePrismaRouteError,
  isBlockedBetween,
} from "@/lib/security";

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
      select: {
        id: true,
        authorId: true,
        postId: true,
        post: { select: { authorId: true } },
      },
    });
    if (!comment) {
      return NextResponse.json({ error: "Comment not found" }, { status: 404 });
    }

    const [access, blockedCommenter] = await Promise.all([
      canAccessUserContent(userId, comment.post.authorId),
      isBlockedBetween(userId, comment.authorId),
    ]);
    if (!access.allowed || blockedCommenter) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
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
        const existingNotif = await prisma.notification.findFirst({
          where: {
            recipientId: comment.authorId,
            actorId: userId,
            type: NotificationType.COMMENT_LIKE,
            commentId,
          },
          select: { id: true },
        });
        if (!existingNotif) {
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
    }

    const likeCount = await prisma.commentLike.count({ where: { commentId } });
    return NextResponse.json({ isLiked, likeCount });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to toggle comment like");
  }
}
