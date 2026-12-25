import { NextResponse } from "next/server";
import { NotificationType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { emitRealtimeEvent } from "@/lib/realtime";
import {
  handlePrismaRouteError,
  isBlockedBetween,
  safeDecodeURIComponent,
} from "@/lib/security";

export async function POST(
  _req: Request,
  context: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await context.params;
    const decodedUsername = safeDecodeURIComponent(username);
    if (!decodedUsername) {
      return NextResponse.json({ error: "Invalid username" }, { status: 400 });
    }
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const target = await prisma.user.findUnique({
      where: { username: decodedUsername },
      select: { id: true, isPrivate: true },
    });
    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    if (target.id === userId) {
      return NextResponse.json({ error: "Cannot follow yourself" }, { status: 400 });
    }

    const blocked = await isBlockedBetween(userId, target.id);
    if (blocked) {
      return NextResponse.json({ error: "Cannot follow this user" }, { status: 403 });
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
    let isRequested = false;

    if (existing) {
      await prisma.follow.delete({ where: { id: existing.id } });
    } else if (target.isPrivate) {
      const existingReq = await prisma.followRequest.findUnique({
        where: {
          requesterId_targetId: {
            requesterId: userId,
            targetId: target.id,
          },
        },
      });
      if (existingReq) {
        await prisma.followRequest.delete({ where: { id: existingReq.id } });
        isRequested = false;
      } else {
        await prisma.followRequest.create({
          data: { requesterId: userId, targetId: target.id },
        });
        isRequested = true;
        emitRealtimeEvent({
          type: "notification",
          recipientId: target.id,
          payload: { type: "FOLLOW_REQUEST" },
        });
      }
    } else {
      await prisma.follow.create({
        data: { followerId: userId, followingId: target.id },
      });
      isFollowing = true;

      const existingNotif = await prisma.notification.findFirst({
        where: {
          recipientId: target.id,
          actorId: userId,
          type: NotificationType.FOLLOW,
        },
        select: { id: true },
      });
      if (!existingNotif) {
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
    }

    const followerCount = await prisma.follow.count({
      where: { followingId: target.id },
    });

    return NextResponse.json({ isFollowing, isRequested, followerCount });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to toggle follow");
  }
}
