import { NextResponse } from "next/server";
import { z } from "zod";
import { MediaType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import type { StoryGroupDTO } from "@/types/instagram";

const createStorySchema = z.object({
  mediaUrl: z.string().min(1),
  mediaType: z.enum(["IMAGE", "VIDEO"]).default("IMAGE"),
  caption: z.string().max(300).optional(),
  bgGradient: z.string().max(150).optional(),
});

export async function GET() {
  try {
    const currentUserId = await getCurrentUserId();
    const now = new Date();

    let authorFilter: { in: string[] } | undefined;
    if (currentUserId) {
      const follows = await prisma.follow.findMany({
        where: { followerId: currentUserId },
        select: { followingId: true },
      });
      if (follows.length > 0) {
        authorFilter = { in: [currentUserId, ...follows.map((f) => f.followingId)] };
      }
    }

    const stories = await prisma.story.findMany({
      where: {
        expiresAt: { gt: now },
        ...(authorFilter ? { authorId: authorFilter } : {}),
      },
      orderBy: { createdAt: "asc" },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            fullName: true,
            avatarUrl: true,
            isVerified: true,
          },
        },
        _count: { select: { views: true } },
        views: currentUserId
          ? {
              where: { viewerId: currentUserId },
              select: { id: true, liked: true },
            }
          : false,
      },
    });

    const groupMap = new Map<string, StoryGroupDTO>();
    for (const s of stories) {
      const viewerRecord = Array.isArray(s.views) ? s.views[0] : undefined;
      const isViewed = Boolean(viewerRecord);
      const isLiked = Boolean(viewerRecord?.liked);

      let group = groupMap.get(s.authorId);
      if (!group) {
        group = {
          user: s.author,
          hasUnread: false,
          stories: [],
        };
        groupMap.set(s.authorId, group);
      }

      if (!isViewed) group.hasUnread = true;
      group.stories.push({
        id: s.id,
        mediaUrl: s.mediaUrl,
        mediaType: s.mediaType,
        caption: s.caption,
        bgGradient: s.bgGradient,
        createdAt: s.createdAt.toISOString(),
        expiresAt: s.expiresAt.toISOString(),
        isViewed,
        isLiked,
        viewCount: s._count.views,
      });
    }

    const groups = Array.from(groupMap.values()).sort((a, b) => {
      if (currentUserId && a.user.id === currentUserId) return -1;
      if (currentUserId && b.user.id === currentUserId) return 1;
      if (a.hasUnread !== b.hasUnread) return a.hasUnread ? -1 : 1;
      return 0;
    });

    return NextResponse.json({ groups });
  } catch (err) {
    console.error("GET /api/stories error:", err);
    return NextResponse.json({ error: "Failed to load stories" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createStorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid story payload" }, { status: 400 });
    }

    const expiresAt = new Date(Date.now() + 24 * 3600 * 1000);
    const story = await prisma.story.create({
      data: {
        authorId: userId,
        mediaUrl: parsed.data.mediaUrl,
        mediaType: parsed.data.mediaType as MediaType,
        caption: parsed.data.caption?.trim() || null,
        bgGradient: parsed.data.bgGradient || null,
        expiresAt,
      },
    });

    return NextResponse.json({ story }, { status: 201 });
  } catch (err) {
    console.error("POST /api/stories error:", err);
    return NextResponse.json({ error: "Failed to create story" }, { status: 500 });
  }
}
