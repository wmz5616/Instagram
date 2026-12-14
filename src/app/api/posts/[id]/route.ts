import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { serializePosts } from "@/lib/serializers";
import {
  canAccessUserContent,
  handlePrismaRouteError,
  readJsonBody,
} from "@/lib/security";

const patchPostSchema = z.object({
  caption: z.string().max(2200).optional(),
  location: z.string().max(120).optional(),
  hideLikeCount: z.boolean().optional(),
  disableComments: z.boolean().optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const currentUserId = await getCurrentUserId();
    const raw = await prisma.post.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    });
    if (!raw) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    const access = await canAccessUserContent(currentUserId, raw.authorId);
    if (!access.allowed) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const [post] = await serializePosts([id], currentUserId);
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    return NextResponse.json({ post });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to fetch post");
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const existing = await prisma.post.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    if (existing.authorId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await readJsonBody(req);
    const parsed = patchPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payload" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    await prisma.post.update({
      where: { id },
      data: {
        caption: data.caption !== undefined ? data.caption : existing.caption,
        location: data.location !== undefined ? data.location : existing.location,
        hideLikeCount:
          data.hideLikeCount !== undefined ? data.hideLikeCount : existing.hideLikeCount,
        disableComments:
          data.disableComments !== undefined
            ? data.disableComments
            : existing.disableComments,
      },
    });

    if (data.caption !== undefined) {
      const tags = Array.from(
        new Set(
          (data.caption.match(/#([a-zA-Z0-9_\u4e00-\u9fff]+)/g) || [])
            .map((t) => t.slice(1).toLowerCase())
            .filter((t) => t.length > 0 && t.length <= 64)
        )
      ).slice(0, 30);

      await prisma.postHashtag.deleteMany({ where: { postId: id } });
      for (const name of tags) {
        const hashtag = await prisma.hashtag.upsert({
          where: { name },
          update: {},
          create: { name },
        });
        await prisma.postHashtag.upsert({
          where: { postId_hashtagId: { postId: id, hashtagId: hashtag.id } },
          update: {},
          create: { postId: id, hashtagId: hashtag.id },
        });
      }
    }

    const [post] = await serializePosts([id], userId);
    return NextResponse.json({ post });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to update post");
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const existing = await prisma.post.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    if (existing.authorId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.post.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to delete post");
  }
}
