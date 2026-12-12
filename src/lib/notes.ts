import { prisma } from "@/lib/prisma";
import type { UserNoteDTO, UserSettingsData } from "@/types/instagram";

export interface RawActiveNote {
  text: string;
  audience: "mutual_followers" | "close_friends";
  createdAt: string;
  expiresAt: string;
}

export function extractValidNote(settingsJson: unknown): RawActiveNote | null {
  const s = (
    settingsJson && typeof settingsJson === "object" && !Array.isArray(settingsJson)
      ? settingsJson
      : {}
  ) as UserSettingsData;
  const note = s.activeNote;
  if (!note || !note.text || !note.expiresAt) return null;
  if (new Date(note.expiresAt).getTime() <= Date.now()) return null;
  return {
    text: note.text,
    audience: note.audience === "close_friends" ? "close_friends" : "mutual_followers",
    createdAt: note.createdAt,
    expiresAt: note.expiresAt,
  };
}

export async function getBlockedUserIdSet(userId: string): Promise<Set<string>> {
  const rows = await prisma.blockedUser.findMany({
    where: {
      OR: [{ blockerId: userId }, { blockedId: userId }],
    },
    select: { blockerId: true, blockedId: true },
  });
  const set = new Set<string>();
  for (const r of rows) {
    if (r.blockerId !== userId) set.add(r.blockerId);
    if (r.blockedId !== userId) set.add(r.blockedId);
  }
  return set;
}

export async function getVisibleNoteForViewer(params: {
  viewerId: string | null;
  targetUser: {
    id: string;
    username: string;
    fullName: string;
    avatarUrl: string;
    isVerified: boolean;
    settingsJson: unknown;
  };
}): Promise<UserNoteDTO | null> {
  const { viewerId, targetUser } = params;
  if (!viewerId) return null;

  const active = extractValidNote(targetUser.settingsJson);
  if (!active) return null;

  const toDTO = (): UserNoteDTO => ({
    user: {
      id: targetUser.id,
      username: targetUser.username,
      fullName: targetUser.fullName,
      avatarUrl: targetUser.avatarUrl,
      isVerified: targetUser.isVerified,
    },
    ...active,
  });

  if (viewerId === targetUser.id) {
    return toDTO();
  }

  const [blockRow, viewerFollowsTarget, targetFollowsViewer, closeFriendRow] = await Promise.all([
    prisma.blockedUser.findFirst({
      where: {
        OR: [
          { blockerId: viewerId, blockedId: targetUser.id },
          { blockerId: targetUser.id, blockedId: viewerId },
        ],
      },
      select: { id: true },
    }),
    prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: viewerId,
          followingId: targetUser.id,
        },
      },
      select: { id: true },
    }),
    prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: targetUser.id,
          followingId: viewerId,
        },
      },
      select: { id: true },
    }),
    prisma.closeFriend.findUnique({
      where: {
        userId_friendId: {
          userId: targetUser.id,
          friendId: viewerId,
        },
      },
      select: { id: true },
    }),
  ]);

  if (blockRow) return null;

  if (active.audience === "close_friends") {
    return closeFriendRow ? toDTO() : null;
  }

  if (viewerFollowsTarget && targetFollowsViewer) {
    return toDTO();
  }

  return null;
}

