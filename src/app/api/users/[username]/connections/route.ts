import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import {
  canAccessUserContent,
  getBidirectionalBlockedIds,
  handlePrismaRouteError,
  safeDecodeURIComponent,
} from "@/lib/security";

export async function GET(
  req: Request,
  context: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await context.params;
    const decodedUsername = safeDecodeURIComponent(username);
    if (!decodedUsername) {
      return NextResponse.json({ error: "Invalid username" }, { status: 400 });
    }
    const { searchParams } = new URL(req.url);
    const kind = searchParams.get("type") === "following" ? "following" : "followers";
    const currentUserId = await getCurrentUserId();

    const target = await prisma.user.findUnique({
      where: { username: decodedUsername },
      select: { id: true },
    });
    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const access = await canAccessUserContent(currentUserId, target.id);
    if (!access.allowed) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [blockedSet, rows] = await Promise.all([
      getBidirectionalBlockedIds(currentUserId),
      kind === "followers"
        ? prisma.follow.findMany({
            where: { followingId: target.id },
            take: 200,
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
        : prisma.follow.findMany({
            where: { followerId: target.id },
            take: 200,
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
          }),
    ]);

    const users = rows
      .map((r) => ("follower" in r ? r.follower : r.following))
      .filter((u) => !blockedSet.has(u.id));
    const userIds = users.map((u) => u.id);
    let followingSet = new Set<string>();
    const activeStoryMap = new Map<string, string[]>();
    const viewedStorySet = new Set<string>();

    if (userIds.length > 0) {
      const [myFollows, activeStories] = await Promise.all([
        currentUserId
          ? prisma.follow.findMany({
              where: {
                followerId: currentUserId,
                followingId: { in: userIds },
              },
              select: { followingId: true },
            })
          : Promise.resolve([]),
        prisma.story.findMany({
          where: {
            authorId: { in: userIds },
            expiresAt: { gt: new Date() },
          },
          select: { id: true, authorId: true },
        }),
      ]);

      followingSet = new Set(myFollows.map((f) => f.followingId));

      for (const s of activeStories) {
        const list = activeStoryMap.get(s.authorId) || [];
        list.push(s.id);
        activeStoryMap.set(s.authorId, list);
      }

      if (currentUserId && activeStories.length > 0) {
        const views = await prisma.storyView.findMany({
          where: {
            viewerId: currentUserId,
            storyId: { in: activeStories.map((s) => s.id) },
          },
          select: { storyId: true },
        });
        for (const v of views) viewedStorySet.add(v.storyId);
      }
    }

    return NextResponse.json({
      users: users.map((u) => {
        const storyIds = activeStoryMap.get(u.id) || [];
        const hasActiveStory = storyIds.length > 0;
        const hasUnreadStory =
          hasActiveStory && storyIds.some((sid) => !viewedStorySet.has(sid));
        return {
          ...u,
          isFollowing: followingSet.has(u.id),
          hasActiveStory,
          hasUnreadStory,
        };
      }),
    });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to load connections");
  }
}
