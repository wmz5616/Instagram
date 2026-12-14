import { NextResponse } from "next/server";
import { z } from "zod";
import { NotificationType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { emitRealtimeEvent } from "@/lib/realtime";
import {
  readJsonBody,
  canAccessUserContent,
  getBidirectionalBlockedIds,
  handlePrismaRouteError,
} from "@/lib/security";
import type { CommentDTO, UserSettingsData } from "@/types/instagram";

const commentSchema = z.object({
  content: z.string().trim().min(1, "Comment cannot be empty").max(1000),
  parentId: z.string().max(64).nullable().optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await context.params;
    const currentUserId = await getCurrentUserId();

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, authorId: true },
    });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const access = await canAccessUserContent(currentUserId, post.authorId);
    if (!access.allowed) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const blockedIds = await getBidirectionalBlockedIds(currentUserId);
    const blockedArray = Array.from(blockedIds);

    const rows = await prisma.comment.findMany({
      where: {
        postId,
        parentId: null,
        ...(blockedArray.length > 0 ? { authorId: { notIn: blockedArray } } : {}),
      },
      orderBy: { createdAt: "asc" },
      take: 150,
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
        _count: {
          select: { likes: true, replies: true },
        },
        replies: {
          where: blockedArray.length > 0 ? { authorId: { notIn: blockedArray } } : undefined,
          orderBy: { createdAt: "asc" },
          take: 50,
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
            _count: {
              select: { likes: true, replies: true },
            },
          },
        },
      },
    });

    const allIds = rows.flatMap((c) => [c.id, ...c.replies.map((r) => r.id)]);
    let likedSet = new Set<string>();
    if (currentUserId && allIds.length > 0) {
      const likes = await prisma.commentLike.findMany({
        where: { userId: currentUserId, commentId: { in: allIds } },
        select: { commentId: true },
      });
      likedSet = new Set(likes.map((l) => l.commentId));
    }

    const comments: CommentDTO[] = rows.map((c) => ({
      id: c.id,
      postId: c.postId,
      parentId: c.parentId,
      content: c.content,
      createdAt: c.createdAt.toISOString(),
      author: c.author,
      likeCount: c._count.likes,
      isLiked: likedSet.has(c.id),
      replyCount: c._count.replies,
      replies: c.replies.map((r) => ({
        id: r.id,
        postId: r.postId,
        parentId: r.parentId,
        content: r.content,
        createdAt: r.createdAt.toISOString(),
        author: r.author,
        likeCount: r._count.likes,
        isLiked: likedSet.has(r.id),
        replyCount: 0,
      })),
    }));

    return NextResponse.json({ comments });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to load comments");
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await context.params;
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: {
        id: true,
        authorId: true,
        disableComments: true,
        author: { select: { settingsJson: true } },
      },
    });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    if (post.disableComments) {
      return NextResponse.json({ error: "Comments are disabled for this post" }, { status: 403 });
    }

    const access = await canAccessUserContent(userId, post.authorId);
    if (!access.allowed) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Enforce author's `allowCommentsFrom` preference
    if (post.authorId !== userId) {
      const authorSettings = (post.author.settingsJson || {}) as UserSettingsData;
      const policy = authorSettings.allowCommentsFrom || "everyone";
      if (policy === "none") {
        return NextResponse.json({ error: "Comments are restricted by author" }, { status: 403 });
      }
      if (policy === "following") {
        const authorFollowsMe = await prisma.follow.findUnique({
          where: { followerId_followingId: { followerId: post.authorId, followingId: userId } },
          select: { id: true },
        });
        if (!authorFollowsMe) {
          return NextResponse.json({ error: "Comments are restricted to people author follows" }, { status: 403 });
        }
      } else if (policy === "followers") {
        const iFollowAuthor = await prisma.follow.findUnique({
          where: { followerId_followingId: { followerId: userId, followingId: post.authorId } },
          select: { id: true },
        });
        if (!iFollowAuthor) {
          return NextResponse.json({ error: "Comments are restricted to followers" }, { status: 403 });
        }
      }
    }

    const body = await readJsonBody(req);
    const parsed = commentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid comment" },
        { status: 400 }
      );
    }

    let parentAuthorId: string | null = null;
    if (parsed.data.parentId) {
      const parent = await prisma.comment.findUnique({
        where: { id: parsed.data.parentId },
        select: { id: true, postId: true, parentId: true, authorId: true },
      });
      if (!parent || parent.postId !== postId || parent.parentId !== null) {
        return NextResponse.json({ error: "Invalid parent comment" }, { status: 400 });
      }
      parentAuthorId = parent.authorId;
    }

    const created = await prisma.comment.create({
      data: {
        postId,
        authorId: userId,
        parentId: parsed.data.parentId ?? null,
        content: parsed.data.content,
      },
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
      },
    });

    const recipientId = parentAuthorId && parentAuthorId !== userId ? parentAuthorId : post.authorId;
    if (recipientId !== userId) {
      const type = parsed.data.parentId ? NotificationType.REPLY : NotificationType.COMMENT;
      const notif = await prisma.notification.create({
        data: {
          recipientId,
          actorId: userId,
          type,
          postId,
          commentId: created.id,
        },
      });
      emitRealtimeEvent({
        type: "notification",
        recipientId,
        payload: { id: notif.id, type, postId },
      });
    }

    const commentCount = await prisma.comment.count({ where: { postId } });

    const comment: CommentDTO = {
      id: created.id,
      postId: created.postId,
      parentId: created.parentId,
      content: created.content,
      createdAt: created.createdAt.toISOString(),
      author: created.author,
      likeCount: 0,
      isLiked: false,
      replyCount: 0,
      replies: [],
    };

    return NextResponse.json({ comment, commentCount }, { status: 201 });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to post comment");
  }
}
