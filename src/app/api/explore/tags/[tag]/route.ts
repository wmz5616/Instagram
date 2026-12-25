import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { serializePosts } from "@/lib/serializers";
import {
  handlePrismaRouteError,
  safeDecodeURIComponent,
} from "@/lib/security";

export async function GET(
  _req: Request,
  context: { params: Promise<{ tag: string }> }
) {
  try {
    const { tag } = await context.params;
    const decoded = safeDecodeURIComponent(tag);
    if (!decoded) {
      return NextResponse.json({ error: "Invalid tag" }, { status: 400 });
    }
    const normalizedTag = decoded.replace(/^#/, "").trim().toLowerCase();
    if (!normalizedTag) {
      return NextResponse.json({ error: "Invalid tag" }, { status: 400 });
    }

    const currentUserId = await getCurrentUserId();
    const blockedRows = currentUserId
      ? await prisma.blockedUser.findMany({
          where: {
            OR: [{ blockerId: currentUserId }, { blockedId: currentUserId }],
          },
          select: { blockerId: true, blockedId: true },
        })
      : [];
    const blockedIds = blockedRows.map((r) =>
      r.blockerId === currentUserId ? r.blockedId : r.blockerId
    );

    const hashtag = await prisma.hashtag.findUnique({
      where: { name: normalizedTag },
      select: { id: true, name: true },
    });

    if (!hashtag) {
      return NextResponse.json({
        tag: normalizedTag,
        postCount: 0,
        posts: [],
      });
    }

    const postLinks = await prisma.postHashtag.findMany({
      where: {
        hashtagId: hashtag.id,
        post: {
          authorId: blockedIds.length > 0 ? { notIn: blockedIds } : undefined,
          author: { isPrivate: false },
        },
      },
      orderBy: { post: { createdAt: "desc" } },
      take: 60,
      select: { postId: true },
    });

    const postIds = postLinks.map((l) => l.postId);
    const posts = postIds.length > 0 ? await serializePosts(postIds, currentUserId) : [];

    return NextResponse.json({
      tag: hashtag.name,
      postCount: posts.length,
      posts,
    });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to fetch hashtag posts");
  }
}
