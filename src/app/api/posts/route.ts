import { NextResponse } from "next/server";
import { z } from "zod";
import { PostType, MediaType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { serializePosts } from "@/lib/serializers";
import { extractHashtags } from "@/lib/format";
import {
  readJsonBody,
  isSafeMediaUrl,
  isSafeCssFilter,
  getBidirectionalBlockedIds,
  handlePrismaRouteError,
} from "@/lib/security";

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
        mediaUrl: z
          .string()
          .min(1)
          .max(500)
          .refine((u) => isSafeMediaUrl(u), "Invalid media URL"),
        thumbnailUrl: z
          .string()
          .max(500)
          .nullable()
          .optional()
          .refine((u) => !u || isSafeMediaUrl(u), "Invalid thumbnail URL"),
        mediaType: z.enum(["IMAGE", "VIDEO"]).default("IMAGE"),
        filterCss: z
          .string()
          .max(200)
          .nullable()
          .optional()
          .refine((css) => isSafeCssFilter(css), "Invalid filter CSS"),
        altText: z.string().max(300).nullable().optional(),
        width: z.number().int().min(1).max(10000).optional().default(1080),
        height: z.number().int().min(1).max(10000).optional().default(1080),
        durationSec: z.number().min(0).max(3600).nullable().optional(),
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
    const parsedLimit = Number(searchParams.get("limit"));
    const limit = Number.isFinite(parsedLimit) && parsedLimit > 0
      ? Math.min(30, Math.max(1, Math.floor(parsedLimit)))
      : 12;

    const currentUserId = await getCurrentUserId();
    const blockedIds = await getBidirectionalBlockedIds(currentUserId);
    const blockedArr = Array.from(blockedIds);

    let followedIds: string[] = [];
    if (currentUserId) {
      const follows = await prisma.follow.findMany({
        where: { followerId: currentUserId },
        select: { followingId: true },
      });
      followedIds = follows.map((f) => f.followingId).filter((id) => !blockedIds.has(id));
    }

    const visibilityClause: Prisma.PostWhereInput = currentUserId
      ? {
          OR: [
            { authorId: currentUserId },
            { authorId: { in: followedIds } },
            { author: { isPrivate: false } },
          ],
        }
      : { author: { isPrivate: false } };

    const andClauses: Prisma.PostWhereInput[] = [visibilityClause];
    if (blockedArr.length > 0) {
      andClauses.push({ authorId: { notIn: blockedArr } });
    }

    if ((mode === "following" || mode === "feed") && currentUserId) {
      if (mode === "following" || followedIds.length > 0) {
        andClauses.push({ authorId: { in: [currentUserId, ...followedIds] } });
      }
    }

    const where: Prisma.PostWhereInput = { AND: andClauses };

    let rows: Array<{ id: string }>;
    try {
      rows = await prisma.post.findMany({
        where,
        take: limit + 1,
        ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
        orderBy: { createdAt: "desc" },
        select: { id: true },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") {
        return NextResponse.json({ posts: [], nextCursor: null });
      }
      throw e;
    }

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
    return handlePrismaRouteError(err, "Failed to load posts");
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await readJsonBody(req);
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

    const hashtags = extractHashtags(data.caption).slice(0, 30);
    for (const name of hashtags) {
      const tag = await prisma.hashtag.upsert({
        where: { name },
        update: {},
        create: { name },
      });
      await prisma.postHashtag.upsert({
        where: { postId_hashtagId: { postId: post.id, hashtagId: tag.id } },
        update: {},
        create: { postId: post.id, hashtagId: tag.id },
      });
    }

    const [serialized] = await serializePosts([post.id], userId);
    return NextResponse.json({ post: serialized }, { status: 201 });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to create post");
  }
}
