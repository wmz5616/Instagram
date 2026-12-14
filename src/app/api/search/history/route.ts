import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { handlePrismaRouteError, readJsonBody } from "@/lib/security";

const searchHistorySchema = z.object({
  query: z.string().trim().min(1).max(100),
  targetId: z.string().max(64).optional().nullable(),
  type: z.enum(["user", "hashtag", "text"]).default("user"),
});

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
    return handlePrismaRouteError(err, "Failed to load search history");
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await readJsonBody(req);
    const parsed = searchHistorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid search history payload" }, { status: 400 });
    }

    const { query, targetId, type } = parsed.data;

    await prisma.searchHistory.deleteMany({
      where: { userId, query, type },
    });

    const item = await prisma.searchHistory.create({
      data: {
        userId,
        query,
        targetId: targetId || null,
        type,
      },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to save search history");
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
    return handlePrismaRouteError(err, "Failed to clear search history");
  }
}
