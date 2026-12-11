import { NextResponse } from "next/server";
import { PostType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { serializePosts } from "@/lib/serializers";

export async function GET() {
  try {
    const currentUserId = await getCurrentUserId();
    const rows = await prisma.post.findMany({
      where: { type: PostType.REEL },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: { id: true },
    });

    const reels = await serializePosts(
      rows.map((r) => r.id),
      currentUserId
    );

    return NextResponse.json({ reels });
  } catch (err) {
    console.error("GET /api/reels error:", err);
    return NextResponse.json({ error: "Failed to load reels" }, { status: 500 });
  }
}
