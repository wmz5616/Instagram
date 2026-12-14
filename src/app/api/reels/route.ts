import { NextResponse } from "next/server";
import { PostType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { serializePosts } from "@/lib/serializers";
import { getBidirectionalBlockedIds, handlePrismaRouteError } from "@/lib/security";

export async function GET() {
  try {
    const currentUserId = await getCurrentUserId();
    const blockedSet = await getBidirectionalBlockedIds(currentUserId);
    const blockedIds = Array.from(blockedSet);

    const rows = await prisma.post.findMany({
      where: {
        type: PostType.REEL,
        ...(blockedIds.length > 0 ? { authorId: { notIn: blockedIds } } : {}),
        OR: [
          { author: { isPrivate: false } },
          ...(currentUserId ? [{ authorId: currentUserId }] : []),
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: { id: true },
    });

    const reels = await serializePosts(
      rows.map((r) => r.id),
      currentUserId
    );

    return NextResponse.json({ reels });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to load reels");
  }
}
