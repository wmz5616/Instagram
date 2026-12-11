import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";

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

    const [closeRows, candidates] = await Promise.all([
      prisma.closeFriend.findMany({
        where: { userId },
        select: { friendId: true },
      }),
      prisma.user.findMany({
        where: {
          id: { not: userId },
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
      }),
    ]);

    const closeSet = new Set(closeRows.map((r) => r.friendId));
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
    console.error("GET /api/users/close-friends error:", err);
    return NextResponse.json({ error: "Failed to load close friends" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success || parsed.data.friendId === userId) {
      return NextResponse.json({ error: "Invalid friendId" }, { status: 400 });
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
    console.error("POST /api/users/close-friends error:", err);
    return NextResponse.json({ error: "Failed to toggle close friend" }, { status: 500 });
  }
}
