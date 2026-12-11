import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import type { UserNoteDTO, UserSettingsData } from "@/types/instagram";

const noteSchema = z.object({
  text: z.string().trim().min(1).max(60),
  audience: z.enum(["mutual_followers", "close_friends"]).default("mutual_followers"),
});

function extractValidNote(settingsJson: unknown) {
  const s = (settingsJson && typeof settingsJson === "object"
    ? settingsJson
    : {}) as UserSettingsData;
  const note = s.activeNote;
  if (!note || !note.text || !note.expiresAt) return null;
  if (new Date(note.expiresAt).getTime() <= Date.now()) return null;
  return note;
}

export async function GET() {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [me, followingRows, closeFriendOfRows] = await Promise.all([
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
      prisma.closeFriend.findMany({
        where: { friendId: userId },
        select: { userId: true },
      }),
    ]);

    if (!me) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const closeFriendOwners = new Set(closeFriendOfRows.map((r) => r.userId));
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

    const notes: UserNoteDTO[] = [];
    for (const row of followingRows) {
      const u = row.following;
      const active = extractValidNote(u.settingsJson);
      if (!active) continue;
      if (active.audience === "close_friends" && !closeFriendOwners.has(u.id)) {
        continue;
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
    console.error("GET /api/notes error:", err);
    return NextResponse.json({ error: "Failed to load notes" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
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
