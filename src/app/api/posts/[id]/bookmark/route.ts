import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";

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

    const existing = await prisma.bookmark.findUnique({
      where: { userId_postId: { userId, postId } },
    });

    if (existing) {
      await prisma.bookmark.delete({ where: { id: existing.id } });
      return NextResponse.json({ isBookmarked: false });
    }

    let collectionName = "All Posts";
    try {
      const body = await req.json();
      if (body?.collectionName && typeof body.collectionName === "string") {
        collectionName = body.collectionName.trim() || "All Posts";
      }
    } catch {
      // optional body
    }

    await prisma.bookmark.create({
      data: { userId, postId, collectionName },
    });

    return NextResponse.json({ isBookmarked: true });
  } catch (err) {
    console.error("POST /api/posts/[id]/bookmark error:", err);
    return NextResponse.json({ error: "Failed to toggle bookmark" }, { status: 500 });
  }
}
