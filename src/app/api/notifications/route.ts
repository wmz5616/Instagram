import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { getBidirectionalBlockedIds, handlePrismaRouteError } from "@/lib/security";
import type { NotificationDTO } from "@/types/instagram";

export async function GET() {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ notifications: [], unreadCount: 0 });
    }

    const blockedSet = await getBidirectionalBlockedIds(userId);
    const blockedIds = Array.from(blockedSet);
    const baseWhere = {
      recipientId: userId,
      ...(blockedIds.length > 0 ? { actorId: { notIn: blockedIds } } : {}),
    };

    const [rows, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: baseWhere,
        orderBy: { createdAt: "desc" },
        take: 40,
        include: {
          actor: {
            select: {
              id: true,
              username: true,
              fullName: true,
              avatarUrl: true,
              isVerified: true,
            },
          },
          post: {
            select: {
              id: true,
              media: {
                take: 1,
                orderBy: { orderIndex: "asc" },
                select: { mediaUrl: true, thumbnailUrl: true },
              },
            },
          },
          comment: {
            select: {
              id: true,
              content: true,
            },
          },
        },
      }),
      prisma.notification.count({
        where: { ...baseWhere, isRead: false },
      }),
    ]);

    const actorIds = Array.from(new Set(rows.map((r) => r.actorId)));
    const myFollows =
      actorIds.length > 0
        ? await prisma.follow.findMany({
            where: { followerId: userId, followingId: { in: actorIds } },
            select: { followingId: true },
          })
        : [];
    const followingSet = new Set(myFollows.map((f) => f.followingId));

    const notifications: NotificationDTO[] = rows.map((r) => ({
      id: r.id,
      type: r.type,
      isRead: r.isRead,
      createdAt: r.createdAt.toISOString(),
      actor: {
        ...r.actor,
        isFollowing: followingSet.has(r.actor.id),
      },
      post: r.post
        ? {
            id: r.post.id,
            thumbnailUrl:
              r.post.media[0]?.thumbnailUrl || r.post.media[0]?.mediaUrl || "",
          }
        : null,
      comment: r.comment,
    }));

    return NextResponse.json({ notifications, unreadCount });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to load notifications");
  }
}

export async function POST() {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.notification.updateMany({
      where: { recipientId: userId, isRead: false },
      data: { isRead: true },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to mark read");
  }
}
