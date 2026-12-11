import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";

const blockSchema = z.object({
  userId: z.string().min(1),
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
    console.error("GET /api/users/blocked error:", err);
    return NextResponse.json({ error: "Failed to load blocked accounts" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const currentUserId = await getCurrentUserId();
    if (!currentUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = blockSchema.safeParse(body);
    if (!parsed.success || parsed.data.userId === currentUserId) {
      return NextResponse.json({ error: "Invalid userId" }, { status: 400 });
    }

    await prisma.blockedUser.upsert({
      where: {
        blockerId_blockedId: {
          blockerId: currentUserId,
          blockedId: parsed.data.userId,
        },
      },
      update: {},
      create: {
        blockerId: currentUserId,
        blockedId: parsed.data.userId,
      },
    });

    return NextResponse.json({ blocked: true });
  } catch (err) {
    console.error("POST /api/users/blocked error:", err);
    return NextResponse.json({ error: "Failed to block user" }, { status: 500 });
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
    console.error("DELETE /api/users/blocked error:", err);
    return NextResponse.json({ error: "Failed to unblock user" }, { status: 500 });
  }
}
