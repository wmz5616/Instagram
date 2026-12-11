import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import type { ConversationDTO, UserSettingsData } from "@/types/instagram";

export async function GET() {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [me, followingRows, blockedRows, memberships] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: { settingsJson: true },
      }),
      prisma.follow.findMany({
        where: { followerId: userId },
        select: { followingId: true },
      }),
      prisma.blockedUser.findMany({
        where: { blockerId: userId },
        select: { blockedId: true },
      }),
      prisma.conversationParticipant.findMany({
        where: { userId },
        include: {
          conversation: {
            include: {
              participants: {
                include: {
                  user: {
                    select: {
                      id: true,
                      username: true,
                      fullName: true,
                      avatarUrl: true,
                      isVerified: true,
                    },
                  },
                },
              },
              messages: {
                take: 1,
                orderBy: { createdAt: "desc" },
                include: {
                  sender: {
                    select: {
                      id: true,
                      username: true,
                      fullName: true,
                      avatarUrl: true,
                      isVerified: true,
                    },
                  },
                },
              },
            },
          },
        },
        orderBy: { conversation: { updatedAt: "desc" } },
      }),
    ]);

    const settings = (me?.settingsJson || {}) as UserSettingsData;
    const followingSet = new Set(followingRows.map((f) => f.followingId));
    const blockedSet = new Set(blockedRows.map((b) => b.blockedId));
    const acceptedSet = new Set<string>(
      Array.isArray(settings.acceptedConversationIds) ? settings.acceptedConversationIds : []
    );
    const hiddenSet = new Set<string>(
      Array.isArray(settings.hiddenConversationIds) ? settings.hiddenConversationIds : []
    );
    const restrictedSet = new Set<string>(
      Array.isArray(settings.restrictedUserIds) ? settings.restrictedUserIds : []
    );
    const customWords = String(settings.customHiddenWords || "")
      .split(/[,，\n]/)
      .map((w) => w.trim().toLowerCase())
      .filter(Boolean);

    const allDtos: ConversationDTO[] = await Promise.all(
      memberships.map(async (m) => {
        const conv = m.conversation;
        const [unreadCount, mySentCount] = await Promise.all([
          prisma.message.count({
            where: {
              conversationId: conv.id,
              senderId: { not: userId },
              createdAt: { gt: m.lastReadAt },
            },
          }),
          prisma.message.count({
            where: {
              conversationId: conv.id,
              senderId: userId,
            },
            take: 1,
          }),
        ]);

        const otherUsers = conv.participants
          .filter((p) => p.userId !== userId)
          .map((p) => p.user);

        const last = conv.messages[0] ?? null;

        // Classify folder: primary vs request vs hidden_request
        const hasRestrictedPeer = otherUsers.some((u) => restrictedSet.has(u.id));
        const hasFollowedPeer = otherUsers.some((u) => followingSet.has(u.id));
        const lastText = (last?.content || "").toLowerCase();
        const matchesHiddenWord =
          customWords.length > 0 && customWords.some((w) => lastText.includes(w));

        let folder: "primary" | "request" | "hidden_request" = "primary";
        if (hiddenSet.has(conv.id) || hasRestrictedPeer) {
          folder = "hidden_request";
        } else if (
          !acceptedSet.has(conv.id) &&
          mySentCount === 0 &&
          !hasFollowedPeer &&
          last !== null
        ) {
          folder = matchesHiddenWord ? "hidden_request" : "request";
        }

        return {
          id: conv.id,
          isGroup: conv.isGroup,
          title: conv.title,
          updatedAt: conv.updatedAt.toISOString(),
          otherUsers,
          lastMessage: last
            ? {
                id: last.id,
                conversationId: last.conversationId,
                senderId: last.senderId,
                content: last.content,
                mediaUrl: last.mediaUrl,
                messageType: last.messageType,
                isLiked: last.isLiked,
                createdAt: last.createdAt.toISOString(),
                sender: last.sender,
              }
            : null,
          unreadCount,
          folder,
        };
      })
    );

    const visible = allDtos.filter(
      (c) => !c.otherUsers.every((u) => blockedSet.has(u.id)) || c.otherUsers.length === 0
    );

    const conversations = visible.filter((c) => c.folder === "primary");
    const requests = visible.filter((c) => c.folder === "request");
    const hiddenRequests = visible.filter((c) => c.folder === "hidden_request");

    return NextResponse.json({ conversations, requests, hiddenRequests });
  } catch (err) {
    console.error("GET /api/conversations error:", err);
    return NextResponse.json({ error: "Failed to load conversations" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { targetUserId, targetUsername, targetUserIds, title } = body as {
      targetUserId?: string;
      targetUsername?: string;
      targetUserIds?: string[];
      title?: string;
    };

    // Multi-recipient group chat support
    if (Array.isArray(targetUserIds) && targetUserIds.length > 1) {
      const uniqueOthers = Array.from(new Set(targetUserIds.filter((id) => id && id !== userId)));
      if (uniqueOthers.length === 0) {
        return NextResponse.json({ error: "Valid recipients required" }, { status: 400 });
      }
      const created = await prisma.conversation.create({
        data: {
          isGroup: uniqueOthers.length > 1,
          title: title?.trim() || null,
          participants: {
            create: [{ userId }, ...uniqueOthers.map((uid) => ({ userId: uid }))],
          },
        },
        select: { id: true },
      });
      return NextResponse.json({ conversationId: created.id }, { status: 201 });
    }

    let otherId =
      targetUserId ||
      (Array.isArray(targetUserIds) && targetUserIds.length === 1 ? targetUserIds[0] : undefined);

    if (!otherId && targetUsername) {
      const target = await prisma.user.findUnique({
        where: { username: targetUsername },
        select: { id: true },
      });
      otherId = target?.id;
    }

    if (!otherId || otherId === userId) {
      return NextResponse.json({ error: "Valid recipient required" }, { status: 400 });
    }

    // Reuse existing 1-to-1 conversation if one exists
    const existing = await prisma.conversation.findFirst({
      where: {
        isGroup: false,
        AND: [
          { participants: { some: { userId } } },
          { participants: { some: { userId: otherId } } },
        ],
      },
      select: { id: true },
    });

    if (existing) {
      // Ensure initiating a chat marks it as accepted/primary for the current user
      const me = await prisma.user.findUnique({
        where: { id: userId },
        select: { settingsJson: true },
      });
      const currentSettings = (me?.settingsJson || {}) as Record<string, unknown>;
      const accepted = new Set<string>(
        Array.isArray(currentSettings.acceptedConversationIds)
          ? (currentSettings.acceptedConversationIds as string[])
          : []
      );
      const hidden = (
        Array.isArray(currentSettings.hiddenConversationIds)
          ? (currentSettings.hiddenConversationIds as string[])
          : []
      ).filter((cid) => cid !== existing.id);
      accepted.add(existing.id);

      await prisma.user.update({
        where: { id: userId },
        data: {
          settingsJson: {
            ...currentSettings,
            acceptedConversationIds: Array.from(accepted),
            hiddenConversationIds: hidden,
          } as Prisma.InputJsonValue,
        },
      });

      return NextResponse.json({ conversationId: existing.id });
    }

    const created = await prisma.conversation.create({
      data: {
        isGroup: false,
        participants: {
          create: [{ userId }, { userId: otherId }],
        },
      },
      select: { id: true },
    });

    return NextResponse.json({ conversationId: created.id }, { status: 201 });
  } catch (err) {
    console.error("POST /api/conversations error:", err);
    return NextResponse.json({ error: "Failed to create conversation" }, { status: 500 });
  }
}
