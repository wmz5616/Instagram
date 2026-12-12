import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";

export async function GET() {
  try {
    const currentUserId = await getCurrentUserId();

    let excludeIds: string[] = [];
    let followingIds: string[] = [];

    if (currentUserId) {
      const myFollows = await prisma.follow.findMany({
        where: { followerId: currentUserId },
        select: { followingId: true },
      });
      followingIds = myFollows.map((f) => f.followingId);
      excludeIds = [currentUserId, ...followingIds];
    }

    const followingSet = new Set(followingIds);

    let candidates = await prisma.user.findMany({
      where: excludeIds.length > 0 ? { id: { notIn: excludeIds } } : {},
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
      candidates = await prisma.user.findMany({
        where: { id: { not: currentUserId } },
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
    console.error("GET /api/users/suggestions error:", err);
    return NextResponse.json({ error: "Failed to load suggestions" }, { status: 500 });
  }
}
