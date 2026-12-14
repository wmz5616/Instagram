import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { getBidirectionalBlockedIds, handlePrismaRouteError } from "@/lib/security";

export async function GET() {
  try {
    const currentUserId = await getCurrentUserId();

    let excludeIds: string[] = [];
    let followingIds: string[] = [];
    let blockedIds: string[] = [];

    if (currentUserId) {
      const [myFollows, blockedSet] = await Promise.all([
        prisma.follow.findMany({
          where: { followerId: currentUserId },
          select: { followingId: true },
        }),
        getBidirectionalBlockedIds(currentUserId),
      ]);
      followingIds = myFollows.map((f) => f.followingId);
      blockedIds = Array.from(blockedSet);
      excludeIds = Array.from(new Set([currentUserId, ...followingIds, ...blockedIds]));
    }

    const followingSet = new Set(followingIds);

    let candidates = await prisma.user.findMany({
      where: {
        showAccountSuggestions: true,
        ...(excludeIds.length > 0 ? { id: { notIn: excludeIds } } : {}),
      },
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        username: true,
        fullName: true,
        avatarUrl: true,
        isVerified: true,
        followers: {
          where: followingIds.length > 0 ? { followerId: { in: followingIds } } : undefined,
          take: 3,
          include: {
            follower: { select: { username: true, avatarUrl: true } },
          },
        },
      },
    });

    if (candidates.length === 0 && currentUserId) {
      const fallbackExclude = Array.from(new Set([currentUserId, ...blockedIds]));
      candidates = await prisma.user.findMany({
        where: {
          showAccountSuggestions: true,
          id: { notIn: fallbackExclude },
        },
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          username: true,
          fullName: true,
          avatarUrl: true,
          isVerified: true,
          followers: {
            where: { followerId: { not: currentUserId } },
            take: 3,
            include: {
              follower: { select: { username: true, avatarUrl: true } },
            },
          },
        },
      });
    }

    const suggestions = candidates.map((c) => {
      const mutuals = c.followers.map((f) => f.follower);
      return {
        id: c.id,
        username: c.username,
        fullName: c.fullName,
        avatarUrl: c.avatarUrl,
        isVerified: c.isVerified,
        isFollowing: followingSet.has(c.id),
        mutualUsernames: mutuals.map((m) => m.username),
        mutualAvatars: mutuals.map((m) => m.avatarUrl),
      };
    });

    return NextResponse.json({ suggestions });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to load suggestions");
  }
}
