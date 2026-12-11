import { NextResponse } from "next/server";
import { z } from "zod";
import { NotificationType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { emitRealtimeEvent } from "@/lib/realtime";
import type { CommentDTO } from "@/types/instagram";

const commentSchema = z.object({
  content: z.string().trim().min(1, "Comment cannot be empty").max(1000),
  parentId: z.string().nullable().optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await context.params;
    const currentUserId = await getCurrentUserId();

    const rows = await prisma.comment.findMany({
      where: { postId, parentId: null },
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
        _count: {
          select: { likes: true, replies: true },
        },
        replies: {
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
    console.error("GET /api/posts/[id]/comments error:", err);
    return NextResponse.json({ error: "Failed to load comments" }, { status: 500 });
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
      select: { id: true, authorId: true, disableComments: true },
    });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    if (post.disableComments) {
      return NextResponse.json({ error: "Comments are disabled for this post" }, { status: 403 });
    }

    const body = await req.json();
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
        select: { id: true, authorId: true },
      });
      if (parent) parentAuthorId = parent.authorId;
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
    console.error("POST /api/posts/[id]/comments error:", err);
    return NextResponse.json({ error: "Failed to post comment" }, { status: 500 });
  }
}
