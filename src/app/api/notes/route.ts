import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { extractValidNote, getBlockedUserIdSet } from "@/lib/notes";
import { handlePrismaRouteError, readJsonBody } from "@/lib/security";
import type { UserNoteDTO, UserSettingsData } from "@/types/instagram";

const noteSchema = z.object({
  text: z.string().trim().min(1).max(60),
  audience: z.enum(["mutual_followers", "close_friends"]).default("mutual_followers"),
});

export async function GET() {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [me, followingRows, followerRows, closeFriendOfRows, blockedSet] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          username: true,
          fullName: true,
          avatarUrl: true,
          isVerified: true,
          settingsJson: true,
        },
      }),
      prisma.follow.findMany({
        where: { followerId: userId },
        select: {
          following: {
            select: {
              id: true,
              username: true,
              fullName: true,
              avatarUrl: true,
              isVerified: true,
              settingsJson: true,
            },
          },
        },
      }),
      prisma.follow.findMany({
        where: { followingId: userId },
        select: { followerId: true },
      }),
      prisma.closeFriend.findMany({
        where: { friendId: userId },
        select: {
          user: {
            select: {
              id: true,
              username: true,
              fullName: true,
              avatarUrl: true,
              isVerified: true,
              settingsJson: true,
            },
          },
        },
      }),
      getBlockedUserIdSet(userId),
    ]);

    if (!me) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const mySettings = (
      me.settingsJson && typeof me.settingsJson === "object" && !Array.isArray(me.settingsJson)
        ? me.settingsJson
        : {}
    ) as UserSettingsData;
    const mutedUsers = mySettings.mutedUsers || {};

    const myActive = extractValidNote(me.settingsJson);
    const myNote: UserNoteDTO | null = myActive
      ? {
          user: {
            id: me.id,
            username: me.username,
            fullName: me.fullName,
            avatarUrl: me.avatarUrl,
            isVerified: me.isVerified,
          },
          text: myActive.text,
          audience: myActive.audience,
          createdAt: myActive.createdAt,
          expiresAt: myActive.expiresAt,
        }
      : null;

    const followingSet = new Set(followingRows.map((r) => r.following.id));
    const followersSet = new Set(followerRows.map((r) => r.followerId));
    const closeFriendOwners = new Set(closeFriendOfRows.map((r) => r.user.id));

    const candidateMap = new Map<
      string,
      {
        id: string;
        username: string;
        fullName: string;
        avatarUrl: string;
        isVerified: boolean;
        settingsJson: unknown;
      }
    >();

    for (const row of followingRows) {
      candidateMap.set(row.following.id, row.following);
    }
    for (const row of closeFriendOfRows) {
      if (!candidateMap.has(row.user.id)) {
        candidateMap.set(row.user.id, row.user);
      }
    }

    const notes: UserNoteDTO[] = [];
    for (const u of candidateMap.values()) {
      if (u.id === userId) continue;
      if (blockedSet.has(u.id)) continue;
      if (mutedUsers[u.id]?.stories) continue;

      const active = extractValidNote(u.settingsJson);
      if (!active) continue;

      if (active.audience === "close_friends") {
        if (!closeFriendOwners.has(u.id)) continue;
      } else {
        const iFollowThem = followingSet.has(u.id);
        const theyFollowMe = followersSet.has(u.id);
        if (!iFollowThem || !theyFollowMe) continue;
      }

      notes.push({
        user: {
          id: u.id,
          username: u.username,
          fullName: u.fullName,
          avatarUrl: u.avatarUrl,
          isVerified: u.isVerified,
        },
        text: active.text,
        audience: active.audience,
        createdAt: active.createdAt,
        expiresAt: active.expiresAt,
      });
    }

    notes.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json({ myNote, notes });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to load notes");
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await readJsonBody(req);
    const parsed = noteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Note text must be 1 to 60 characters" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        fullName: true,
        avatarUrl: true,
        isVerified: true,
        settingsJson: true,
      },
    });
    if (!existing) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const activeNote = {
      text: parsed.data.text,
      audience: parsed.data.audience,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
    };

    const currentSettings =
      existing.settingsJson && typeof existing.settingsJson === "object" && !Array.isArray(existing.settingsJson)
        ? (existing.settingsJson as Record<string, unknown>)
        : {};

    await prisma.user.update({
      where: { id: userId },
      data: {
        settingsJson: {
          ...currentSettings,
          activeNote,
        } as Prisma.InputJsonValue,
      },
    });

    const note: UserNoteDTO = {
      user: {
        id: existing.id,
        username: existing.username,
        fullName: existing.fullName,
        avatarUrl: existing.avatarUrl,
        isVerified: existing.isVerified,
      },
      ...activeNote,
    };

    return NextResponse.json({ note }, { status: 201 });
  } catch (err) {
    console.error("POST /api/notes error:", err);
    return NextResponse.json({ error: "Failed to save note" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const existing = await prisma.user.findUnique({
      where: { id: userId },
      select: { settingsJson: true },
    });
    const currentSettings =
      existing?.settingsJson && typeof existing.settingsJson === "object" && !Array.isArray(existing.settingsJson)
        ? (existing.settingsJson as Record<string, unknown>)
        : {};

    await prisma.user.update({
      where: { id: userId },
      data: {
        settingsJson: {
          ...currentSettings,
          activeNote: null,
        } as Prisma.InputJsonValue,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/notes error:", err);
    return NextResponse.json({ error: "Failed to delete note" }, { status: 500 });
  }
}
