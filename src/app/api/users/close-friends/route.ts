import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import {
  getBidirectionalBlockedIds,
  handlePrismaRouteError,
  isBlockedBetween,
  readJsonBody,
} from "@/lib/security";

const toggleSchema = z.object({
  friendId: z.string().min(1),
});

export async function GET(req: Request) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim();

    const [closeRows, blockedSet] = await Promise.all([
      prisma.closeFriend.findMany({
        where: { userId },
        select: { friendId: true },
      }),
      getBidirectionalBlockedIds(userId),
    ]);

    const excludeIds = Array.from(new Set([userId, ...blockedSet]));
    const candidates = await prisma.user.findMany({
      where: {
        id: { notIn: excludeIds },
        ...(q
          ? {
              OR: [
                { username: { contains: q } },
                { fullName: { contains: q } },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        username: true,
        fullName: true,
        avatarUrl: true,
        isVerified: true,
      },
      orderBy: { username: "asc" },
      take: 50,
    });

    const closeSet = new Set(closeRows.map((r) => r.friendId).filter((id) => !blockedSet.has(id)));
    const users = candidates
      .map((u) => ({
        ...u,
        isCloseFriend: closeSet.has(u.id),
      }))
      .sort((a, b) => Number(b.isCloseFriend) - Number(a.isCloseFriend));

    return NextResponse.json({
      users,
      closeFriendCount: closeSet.size,
    });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to load close friends");
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await readJsonBody(req);
    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success || parsed.data.friendId === userId) {
      return NextResponse.json({ error: "Invalid friendId" }, { status: 400 });
    }

    const [target, blocked] = await Promise.all([
      prisma.user.findUnique({ where: { id: parsed.data.friendId }, select: { id: true } }),
      isBlockedBetween(userId, parsed.data.friendId),
    ]);
    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    if (blocked) {
      return NextResponse.json({ error: "Cannot add blocked user" }, { status: 403 });
    }

    const existing = await prisma.closeFriend.findUnique({
      where: {
        userId_friendId: {
          userId,
          friendId: parsed.data.friendId,
        },
      },
    });

    if (existing) {
      await prisma.closeFriend.delete({ where: { id: existing.id } });
      return NextResponse.json({ isCloseFriend: false });
    }

    await prisma.closeFriend.create({
      data: {
        userId,
        friendId: parsed.data.friendId,
      },
    });

    return NextResponse.json({ isCloseFriend: true });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to toggle close friend");
  }
}
