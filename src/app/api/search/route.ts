import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { getBidirectionalBlockedIds, handlePrismaRouteError } from "@/lib/security";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim().slice(0, 100);
    const currentUserId = await getCurrentUserId();

    if (!q) {
      return NextResponse.json({ users: [], hashtags: [] });
    }

    const cleanTag = q.startsWith("#") ? q.slice(1).toLowerCase() : q.toLowerCase();
    const blockedSet = await getBidirectionalBlockedIds(currentUserId);
    const blockedIds = Array.from(blockedSet);

    const [users, hashtags] = await Promise.all([
      prisma.user.findMany({
        where: {
          ...(blockedIds.length > 0 ? { id: { notIn: blockedIds } } : {}),
          OR: [
            { username: { contains: q } },
            { fullName: { contains: q } },
          ],
        },
        take: 12,
        select: {
          id: true,
          username: true,
          fullName: true,
          avatarUrl: true,
          isVerified: true,
          _count: { select: { followers: true } },
        },
      }),
      prisma.hashtag.findMany({
        where: {
          name: { contains: cleanTag },
        },
        take: 8,
        select: {
          id: true,
          name: true,
          _count: { select: { posts: true } },
        },
      }),
    ]);

    let followingSet = new Set<string>();
    if (currentUserId && users.length > 0) {
      const follows = await prisma.follow.findMany({
        where: {
          followerId: currentUserId,
          followingId: { in: users.map((u) => u.id) },
        },
        select: { followingId: true },
      });
      followingSet = new Set(follows.map((f) => f.followingId));
    }

    return NextResponse.json({
      users: users.map((u) => ({
        id: u.id,
        username: u.username,
        fullName: u.fullName,
        avatarUrl: u.avatarUrl,
        isVerified: u.isVerified,
        followerCount: u._count.followers,
        isFollowing: followingSet.has(u.id),
      })),
      hashtags: hashtags.map((h) => ({
        id: h.id,
        name: h.name,
        postCount: h._count.posts,
      })),
    });
  } catch (err) {
    return handlePrismaRouteError(err, "Search failed");
  }
}
