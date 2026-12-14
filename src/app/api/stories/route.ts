import { NextResponse } from "next/server";
import { z } from "zod";
import { MediaType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import {
  getBidirectionalBlockedIds,
  handlePrismaRouteError,
  isSafeBgGradient,
  isSafeMediaUrl,
  readJsonBody,
} from "@/lib/security";
import type { StoryGroupDTO, UserSettingsData } from "@/types/instagram";

const createStorySchema = z.object({
  mediaUrl: z.string().min(1).max(500),
  mediaType: z.enum(["IMAGE", "VIDEO"]).default("IMAGE"),
  caption: z.string().max(300).optional(),
  bgGradient: z.string().max(240).optional(),
});

export async function GET() {
  try {
    const currentUserId = await getCurrentUserId();
    const now = new Date();

    const blockedSet = await getBidirectionalBlockedIds(currentUserId);
    const blockedIds = Array.from(blockedSet);

    let authorWhere: Record<string, unknown> = {
      author: { isPrivate: false },
    };
    if (currentUserId) {
      const follows = await prisma.follow.findMany({
        where: { followerId: currentUserId },
        select: { followingId: true },
      });
      const allowedFollowIds = [currentUserId, ...follows.map((f) => f.followingId)].filter(
        (id) => !blockedSet.has(id)
      );
      if (follows.length > 0) {
        authorWhere = { authorId: { in: allowedFollowIds } };
      } else {
        authorWhere = {
          ...(blockedIds.length > 0 ? { authorId: { notIn: blockedIds } } : {}),
          OR: [{ author: { isPrivate: false } }, { authorId: currentUserId }],
        };
      }
    }

    const stories = await prisma.story.findMany({
      where: {
        expiresAt: { gt: now },
        ...authorWhere,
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
            settingsJson: true,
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
      if (currentUserId && s.authorId !== currentUserId) {
        const authorSettings = (s.author.settingsJson || {}) as UserSettingsData;
        if (
          Array.isArray(authorSettings.hiddenStoryUserIds) &&
          authorSettings.hiddenStoryUserIds.includes(currentUserId)
        ) {
          continue;
        }
      }

      const viewerRecord = Array.isArray(s.views) ? s.views[0] : undefined;
      const isViewed = Boolean(viewerRecord);
      const isLiked = Boolean(viewerRecord?.liked);

      let group = groupMap.get(s.authorId);
      if (!group) {
        group = {
          user: {
            id: s.author.id,
            username: s.author.username,
            fullName: s.author.fullName,
            avatarUrl: s.author.avatarUrl,
            isVerified: s.author.isVerified,
          },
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
    return handlePrismaRouteError(err, "Failed to load stories");
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await readJsonBody(req);
    const parsed = createStorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid story payload" }, { status: 400 });
    }

    if (!isSafeMediaUrl(parsed.data.mediaUrl, false)) {
      return NextResponse.json({ error: "Invalid story media URL" }, { status: 400 });
    }
    if (parsed.data.bgGradient && !isSafeBgGradient(parsed.data.bgGradient)) {
      return NextResponse.json({ error: "Invalid background gradient" }, { status: 400 });
    }

    const expiresAt = new Date(Date.now() + 24 * 3600 * 1000);
    const story = await prisma.story.create({
      data: {
        authorId: userId,
        mediaUrl: parsed.data.mediaUrl.trim(),
        mediaType: parsed.data.mediaType as MediaType,
        caption: parsed.data.caption?.trim() || null,
        bgGradient: parsed.data.bgGradient?.trim() || null,
        expiresAt,
      },
    });

    return NextResponse.json({ story }, { status: 201 });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to create story");
  }
}
