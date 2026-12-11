import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";

export async function GET() {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ history: [] });
    }

    const rows = await prisma.searchHistory.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 12,
    });

    const targetIds = rows.map((r) => r.targetId).filter((id): id is string => Boolean(id));
    const users =
      targetIds.length > 0
        ? await prisma.user.findMany({
            where: { id: { in: targetIds } },
            select: {
              id: true,
              username: true,
              fullName: true,
              avatarUrl: true,
              isVerified: true,
            },
          })
        : [];
    const userMap = new Map(users.map((u) => [u.id, u]));

    const history = rows.map((r) => ({
      id: r.id,
      query: r.query,
      type: r.type,
      user: r.targetId ? userMap.get(r.targetId) ?? null : null,
      createdAt: r.createdAt.toISOString(),
    }));

    return NextResponse.json({ history });
  } catch (err) {
    console.error("GET /api/search/history error:", err);
    return NextResponse.json({ error: "Failed to load search history" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { query, targetId, type } = await req.json();
    if (!query || typeof query !== "string") {
      return NextResponse.json({ error: "query required" }, { status: 400 });
    }

    await prisma.searchHistory.deleteMany({
      where: { userId, query, type: type || "user" },
    });

    const item = await prisma.searchHistory.create({
      data: {
        userId,
        query: query.trim(),
        targetId: targetId || null,
        type: type || "user",
      },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error("POST /api/search/history error:", err);
    return NextResponse.json({ error: "Failed to save search history" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (id) {
      await prisma.searchHistory.deleteMany({ where: { id, userId } });
    } else {
      await prisma.searchHistory.deleteMany({ where: { userId } });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/search/history error:", err);
    return NextResponse.json({ error: "Failed to clear search history" }, { status: 500 });
  }
}
