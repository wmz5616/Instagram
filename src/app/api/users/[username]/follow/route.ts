import { NextResponse } from "next/server";
import { NotificationType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { emitRealtimeEvent } from "@/lib/realtime";

export async function POST(
  _req: Request,
  context: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await context.params;
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const target = await prisma.user.findUnique({
      where: { username: decodeURIComponent(username) },
      select: { id: true },
    });
    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    if (target.id === userId) {
      return NextResponse.json({ error: "Cannot follow yourself" }, { status: 400 });
    }

    const existing = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: userId,
          followingId: target.id,
        },
      },
    });

    let isFollowing = false;
    if (existing) {
      await prisma.follow.delete({ where: { id: existing.id } });
    } else {
      await prisma.follow.create({
        data: { followerId: userId, followingId: target.id },
      });
      isFollowing = true;

      const notif = await prisma.notification.create({
        data: {
          recipientId: target.id,
          actorId: userId,
          type: NotificationType.FOLLOW,
        },
      });
      emitRealtimeEvent({
        type: "notification",
        recipientId: target.id,
        payload: { id: notif.id, type: "FOLLOW" },
      });
    }

    const followerCount = await prisma.follow.count({
      where: { followingId: target.id },
    });

    return NextResponse.json({ isFollowing, followerCount });
  } catch (err) {
    console.error("POST /api/users/[username]/follow error:", err);
    return NextResponse.json({ error: "Failed to toggle follow" }, { status: 500 });
  }
}
