import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";

export async function GET(
  req: Request,
  context: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await context.params;
    const { searchParams } = new URL(req.url);
    const kind = searchParams.get("type") === "following" ? "following" : "followers";
    const currentUserId = await getCurrentUserId();

    const target = await prisma.user.findUnique({
      where: { username: decodeURIComponent(username) },
      select: { id: true },
    });
    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const rows =
      kind === "followers"
        ? await prisma.follow.findMany({
            where: { followingId: target.id },
            include: {
              follower: {
                select: {
                  id: true,
                  username: true,
                  fullName: true,
                  avatarUrl: true,
                  isVerified: true,
                },
              },
            },
          })
        : await prisma.follow.findMany({
            where: { followerId: target.id },
            include: {
              following: {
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

    const users = rows.map((r) => ("follower" in r ? r.follower : r.following));
    let followingSet = new Set<string>();
    if (currentUserId && users.length > 0) {
      const myFollows = await prisma.follow.findMany({
        where: {
          followerId: currentUserId,
          followingId: { in: users.map((u) => u.id) },
        },
        select: { followingId: true },
      });
      followingSet = new Set(myFollows.map((f) => f.followingId));
    }

    return NextResponse.json({
      users: users.map((u) => ({
        ...u,
        isFollowing: followingSet.has(u.id),
      })),
    });
  } catch (err) {
    console.error("GET /api/users/[username]/connections error:", err);
    return NextResponse.json({ error: "Failed to load connections" }, { status: 500 });
  }
}
