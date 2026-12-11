import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { serializePosts } from "@/lib/serializers";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const tag = searchParams.get("tag")?.trim().toLowerCase();
    const currentUserId = await getCurrentUserId();

    const rows = await prisma.post.findMany({
      where: tag
        ? {
            hashtags: {
              some: {
                hashtag: { name: tag },
              },
            },
          }
        : {},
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
    console.error("GET /api/explore error:", err);
    return NextResponse.json({ error: "Failed to load explore" }, { status: 500 });
  }
}
