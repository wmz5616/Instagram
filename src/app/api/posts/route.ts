import { NextResponse } from "next/server";
import { z } from "zod";
import { PostType, MediaType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { serializePosts } from "@/lib/serializers";
import { extractHashtags } from "@/lib/format";

const createPostSchema = z.object({
  type: z.enum(["POST", "CAROUSEL", "REEL"]).optional(),
  caption: z.string().max(2200).optional().default(""),
  location: z.string().max(120).optional().default(""),
  aspectRatio: z.string().max(20).optional().default("1:1"),
  audioName: z.string().max(120).optional(),
  hideLikeCount: z.boolean().optional().default(false),
  disableComments: z.boolean().optional().default(false),
  media: z
    .array(
      z.object({
        mediaUrl: z.string().min(1),
        thumbnailUrl: z.string().nullable().optional(),
        mediaType: z.enum(["IMAGE", "VIDEO"]).default("IMAGE"),
        filterCss: z.string().nullable().optional(),
        altText: z.string().nullable().optional(),
        width: z.number().optional().default(1080),
        height: z.number().optional().default(1080),
        durationSec: z.number().nullable().optional(),
      })
    )
    .min(1, "At least one media file is required")
    .max(10),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("mode") || "feed"; // "feed" | "following" | "all"
    const cursor = searchParams.get("cursor");
    const limit = Math.min(30, Math.max(1, Number(searchParams.get("limit") || 12)));

    const currentUserId = await getCurrentUserId();

    let where: Record<string, unknown> = {};
    if (mode === "following" && currentUserId) {
      const follows = await prisma.follow.findMany({
        where: { followerId: currentUserId },
        select: { followingId: true },
      });
      const ids = [currentUserId, ...follows.map((f) => f.followingId)];
      where = { authorId: { in: ids } };
    } else if (mode === "feed" && currentUserId) {
      // Prioritize followed + own posts first, fallback smoothly to all posts if user follows nobody
      const follows = await prisma.follow.findMany({
        where: { followerId: currentUserId },
        select: { followingId: true },
      });
      if (follows.length > 0) {
        const ids = [currentUserId, ...follows.map((f) => f.followingId)];
        where = { authorId: { in: ids } };
      }
    }

    const rows = await prisma.post.findMany({
      where,
      take: limit + 1,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      orderBy: { createdAt: "desc" },
      select: { id: true },
    });

    const hasMore = rows.length > limit;
    const pageRows = hasMore ? rows.slice(0, limit) : rows;
    const posts = await serializePosts(
      pageRows.map((r) => r.id),
      currentUserId
    );

    return NextResponse.json({
      posts,
      nextCursor: hasMore ? pageRows[pageRows.length - 1]?.id : null,
    });
  } catch (err) {
    console.error("GET /api/posts error:", err);
    return NextResponse.json({ error: "Failed to load posts" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid post data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const inferredType: PostType =
      data.type ??
      (data.media.length > 1
        ? PostType.CAROUSEL
        : data.media[0].mediaType === "VIDEO"
        ? PostType.REEL
        : PostType.POST);

    const post = await prisma.post.create({
      data: {
        authorId: userId,
        type: inferredType,
        caption: data.caption?.trim() || null,
        location: data.location?.trim() || null,
        aspectRatio: data.aspectRatio,
        audioName: data.audioName?.trim() || null,
        hideLikeCount: data.hideLikeCount,
        disableComments: data.disableComments,
        media: {
          create: data.media.map((m, idx) => ({
            mediaUrl: m.mediaUrl,
            thumbnailUrl: m.thumbnailUrl ?? null,
            mediaType: m.mediaType as MediaType,
            filterCss: m.filterCss ?? null,
            altText: m.altText ?? null,
            width: m.width,
            height: m.height,
            durationSec: m.durationSec ?? null,
            orderIndex: idx,
          })),
        },
      },
      select: { id: true },
    });

    const hashtags = extractHashtags(data.caption);
    for (const name of hashtags) {
      const tag = await prisma.hashtag.upsert({
        where: { name },
        update: {},
        create: { name },
      });
      await prisma.postHashtag.create({
        data: { postId: post.id, hashtagId: tag.id },
      });
    }

    const [serialized] = await serializePosts([post.id], userId);
    return NextResponse.json({ post: serialized }, { status: 201 });
  } catch (err) {
    console.error("POST /api/posts error:", err);
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 });
  }
}
