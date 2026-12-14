import { NextResponse } from "next/server";
import { NotificationType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { emitRealtimeEvent } from "@/lib/realtime";
import { canAccessUserContent, handlePrismaRouteError } from "@/lib/security";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await context.params;
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, authorId: true },
    });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const access = await canAccessUserContent(userId, post.authorId);
    if (!access.allowed) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const existing = await prisma.like.findUnique({
      where: { userId_postId: { userId, postId } },
    });

    let isLiked = false;
    if (existing) {
      await prisma.like.delete({ where: { id: existing.id } });
      isLiked = false;
    } else {
      await prisma.like.create({ data: { userId, postId } });
      isLiked = true;

      if (post.authorId !== userId) {
        const existingNotif = await prisma.notification.findFirst({
          where: {
            recipientId: post.authorId,
            actorId: userId,
            type: NotificationType.LIKE,
            postId,
          },
          select: { id: true },
        });
        if (!existingNotif) {
          const notif = await prisma.notification.create({
            data: {
              recipientId: post.authorId,
              actorId: userId,
              type: NotificationType.LIKE,
              postId,
            },
          });
          emitRealtimeEvent({
            type: "notification",
            recipientId: post.authorId,
            payload: { id: notif.id, type: "LIKE", postId },
          });
        }
      }
    }

    const likeCount = await prisma.like.count({ where: { postId } });
    return NextResponse.json({ isLiked, likeCount });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to toggle like");
  }
}
