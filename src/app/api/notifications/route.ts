import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import type { NotificationDTO } from "@/types/instagram";

export async function GET() {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ notifications: [], unreadCount: 0 });
    }

    const rows = await prisma.notification.findMany({
      where: { recipientId: userId },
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
    });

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

    const unreadCount = notifications.filter((n) => !n.isRead).length;
    return NextResponse.json({ notifications, unreadCount });
  } catch (err) {
    console.error("GET /api/notifications error:", err);
    return NextResponse.json({ error: "Failed to load notifications" }, { status: 500 });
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
    console.error("POST /api/notifications error:", err);
    return NextResponse.json({ error: "Failed to mark read" }, { status: 500 });
  }
}
