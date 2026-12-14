import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { readJsonBody, handlePrismaRouteError } from "@/lib/security";

const blockSchema = z.object({
  userId: z.string().min(1).max(64),
});

export async function GET(req: Request) {
  try {
    const currentUserId = await getCurrentUserId();
    if (!currentUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim();

    const blockedRows = await prisma.blockedUser.findMany({
      where: { blockerId: currentUserId },
      include: {
        blocked: {
          select: {
            id: true,
            username: true,
            fullName: true,
            avatarUrl: true,
            isVerified: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const blockedIds = new Set(blockedRows.map((r) => r.blockedId));
    let candidates: Array<{
      id: string;
      username: string;
      fullName: string;
      avatarUrl: string;
      isVerified: boolean;
    }> = [];

    if (q) {
      candidates = await prisma.user.findMany({
        where: {
          id: { notIn: [currentUserId, ...Array.from(blockedIds)] },
          OR: [
            { username: { contains: q } },
            { fullName: { contains: q } },
          ],
        },
        select: {
          id: true,
          username: true,
          fullName: true,
          avatarUrl: true,
          isVerified: true,
        },
        take: 10,
      });
    }

    return NextResponse.json({
      blocked: blockedRows.map((r) => ({
        ...r.blocked,
        blockedAt: r.createdAt.toISOString(),
      })),
      candidates,
    });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to load blocked accounts");
  }
}

export async function POST(req: Request) {
  try {
    const currentUserId = await getCurrentUserId();
    if (!currentUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await readJsonBody(req);
    const parsed = blockSchema.safeParse(body);
    if (!parsed.success || parsed.data.userId === currentUserId) {
      return NextResponse.json({ error: "Invalid userId" }, { status: 400 });
    }

    const targetId = parsed.data.userId;
    const targetExists = await prisma.user.findUnique({
      where: { id: targetId },
      select: { id: true },
    });
    if (!targetExists) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Blocking atomically severs bidirectional follows and close-friends relationships
    await prisma.$transaction([
      prisma.blockedUser.upsert({
        where: {
          blockerId_blockedId: {
            blockerId: currentUserId,
            blockedId: targetId,
          },
        },
        update: {},
        create: {
          blockerId: currentUserId,
          blockedId: targetId,
        },
      }),
      prisma.follow.deleteMany({
        where: {
          OR: [
            { followerId: currentUserId, followingId: targetId },
            { followerId: targetId, followingId: currentUserId },
          ],
        },
      }),
      prisma.closeFriend.deleteMany({
        where: {
          OR: [
            { userId: currentUserId, friendId: targetId },
            { userId: targetId, friendId: currentUserId },
          ],
        },
      }),
    ]);

    return NextResponse.json({ blocked: true });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to block user");
  }
}

export async function DELETE(req: Request) {
  try {
    const currentUserId = await getCurrentUserId();
    if (!currentUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const targetId = searchParams.get("userId");
    if (!targetId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    await prisma.blockedUser.deleteMany({
      where: {
        blockerId: currentUserId,
        blockedId: targetId,
      },
    });

    return NextResponse.json({ blocked: false });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to unblock user");
  }
}
