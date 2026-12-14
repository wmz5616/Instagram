import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { serializePosts } from "@/lib/serializers";
import { getBidirectionalBlockedIds, handlePrismaRouteError } from "@/lib/security";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const tag = searchParams.get("tag")?.trim().toLowerCase();
    const currentUserId = await getCurrentUserId();

    const blockedSet = await getBidirectionalBlockedIds(currentUserId);
    const blockedIds = Array.from(blockedSet);

    const visibilityFilter = {
      ...(blockedIds.length > 0 ? { authorId: { notIn: blockedIds } } : {}),
      OR: [
        { author: { isPrivate: false } },
        ...(currentUserId ? [{ authorId: currentUserId }] : []),
      ],
    };

    const rows = await prisma.post.findMany({
      where: tag
        ? {
            ...visibilityFilter,
            hashtags: {
              some: {
                hashtag: { name: tag },
              },
            },
          }
        : visibilityFilter,
      orderBy: [{ likes: { _count: "desc" } }, { createdAt: "desc" }],
      take: 45,
      select: { id: true },
    });

    const [posts, trendingTags] = await Promise.all([
      serializePosts(
        rows.map((r) => r.id),
        currentUserId
      ),
      prisma.hashtag.findMany({
        take: 14,
        orderBy: { posts: { _count: "desc" } },
        select: {
          name: true,
          _count: { select: { posts: true } },
        },
      }),
    ]);

    return NextResponse.json({
      posts,
      activeTag: tag || null,
      trendingTags: trendingTags.map((t) => ({
        name: t.name,
        postCount: t._count.posts,
      })),
    });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to load explore");
  }
}
