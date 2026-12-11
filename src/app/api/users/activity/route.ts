import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";

export async function GET() {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [account, posts, likes, comments, searches] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          username: true,
          fullName: true,
          email: true,
          bio: true,
          website: true,
          isPrivate: true,
          isVerified: true,
          themePreference: true,
          languagePreference: true,
          createdAt: true,
          updatedAt: true,
          settingsJson: true,
        },
      }),
      prisma.post.findMany({
        where: { authorId: userId },
        orderBy: { createdAt: "desc" },
        take: 60,
        include: {
          media: { orderBy: { orderIndex: "asc" }, take: 1 },
          _count: { select: { likes: true, comments: true } },
        },
      }),
      prisma.like.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 60,
        include: {
          post: {
            include: {
              author: { select: { id: true, username: true, avatarUrl: true, isVerified: true } },
              media: { orderBy: { orderIndex: "asc" }, take: 1 },
            },
          },
        },
      }),
      prisma.comment.findMany({
        where: { authorId: userId },
        orderBy: { createdAt: "desc" },
        take: 60,
        include: {
          post: {
            include: {
              author: { select: { id: true, username: true } },
              media: { orderBy: { orderIndex: "asc" }, take: 1 },
            },
          },
        },
      }),
      prisma.searchHistory.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
    ]);

    return NextResponse.json({
      account,
      posts: posts.map((p) => ({
        id: p.id,
        type: p.type,
        caption: p.caption,
        createdAt: p.createdAt,
        likeCount: p._count.likes,
        commentCount: p._count.comments,
        thumbnailUrl: p.media[0]?.thumbnailUrl || p.media[0]?.mediaUrl || "",
        mediaType: p.media[0]?.mediaType || "IMAGE",
      })),
      likes: likes.map((l) => ({
        id: l.id,
        postId: l.postId,
        createdAt: l.createdAt,
        authorUsername: l.post.author.username,
        caption: l.post.caption,
        thumbnailUrl: l.post.media[0]?.thumbnailUrl || l.post.media[0]?.mediaUrl || "",
        mediaType: l.post.media[0]?.mediaType || "IMAGE",
      })),
      comments: comments.map((c) => ({
        id: c.id,
        postId: c.postId,
        content: c.content,
        createdAt: c.createdAt,
        postAuthorUsername: c.post.author.username,
        thumbnailUrl: c.post.media[0]?.thumbnailUrl || c.post.media[0]?.mediaUrl || "",
      })),
      searches: searches.map((s) => ({
        id: s.id,
        query: s.query,
        createdAt: s.createdAt,
      })),
    });
  } catch (err) {
    console.error("GET /api/users/activity error:", err);
    return NextResponse.json({ error: "Failed to load activity" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");

    if (type === "search") {
      const id = searchParams.get("id");
      if (id) {
        await prisma.searchHistory.deleteMany({ where: { id, userId } });
      } else {
        await prisma.searchHistory.deleteMany({ where: { userId } });
      }
      return NextResponse.json({ ok: true });
    }

    if (type === "like") {
      const postId = searchParams.get("postId");
      if (!postId) {
        return NextResponse.json({ error: "Missing postId" }, { status: 400 });
      }
      await prisma.like.deleteMany({ where: { userId, postId } });
      return NextResponse.json({ ok: true });
    }

    if (type === "comment") {
      const commentId = searchParams.get("commentId");
      if (!commentId) {
        return NextResponse.json({ error: "Missing commentId" }, { status: 400 });
      }
      await prisma.comment.deleteMany({ where: { id: commentId, authorId: userId } });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  } catch (err) {
    console.error("DELETE /api/users/activity error:", err);
    return NextResponse.json({ error: "Failed to delete activity item" }, { status: 500 });
  }
}
