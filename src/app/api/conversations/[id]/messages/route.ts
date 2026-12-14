import { NextResponse } from "next/server";
import { MessageType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { emitRealtimeEvent } from "@/lib/realtime";
import { isValidStickerId } from "@/lib/chat-assets";
import {
  canAccessUserContent,
  getBidirectionalBlockedIds,
  handlePrismaRouteError,
  isSafeMediaUrl,
  readJsonBody,
} from "@/lib/security";
import type { MessageDTO, UserSettingsData } from "@/types/instagram";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: conversationId } = await context.params;
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const participant = await prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });
    if (!participant) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.conversationParticipant.update({
      where: { id: participant.id },
      data: { lastReadAt: new Date() },
    });

    const latestRows = await prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: "desc" },
      take: 100,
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
        sharedPost: {
          select: {
            id: true,
            caption: true,
            author: { select: { username: true, avatarUrl: true } },
            media: {
              take: 1,
              orderBy: { orderIndex: "asc" },
              select: { mediaUrl: true, thumbnailUrl: true },
            },
          },
        },
      },
    });
    const rows = latestRows.reverse();

    const messages: MessageDTO[] = rows.map((m) => ({
      id: m.id,
      conversationId: m.conversationId,
      senderId: m.senderId,
      content: m.content,
      mediaUrl: m.mediaUrl,
      messageType: m.messageType,
      isLiked: m.isLiked,
      createdAt: m.createdAt.toISOString(),
      sender: m.sender,
      sharedPost: m.sharedPost
        ? {
            id: m.sharedPost.id,
            caption: m.sharedPost.caption,
            authorUsername: m.sharedPost.author.username,
            authorAvatar: m.sharedPost.author.avatarUrl,
            thumbnailUrl:
              m.sharedPost.media[0]?.thumbnailUrl || m.sharedPost.media[0]?.mediaUrl || "",
          }
        : null,
    }));

    return NextResponse.json({ messages });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to load messages");
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: conversationId } = await context.params;
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [conversation, participants, blockedSet] = await Promise.all([
      prisma.conversation.findUnique({
        where: { id: conversationId },
        select: { id: true, isGroup: true },
      }),
      prisma.conversationParticipant.findMany({
        where: { conversationId },
        include: {
          user: { select: { id: true, settingsJson: true } },
        },
      }),
      getBidirectionalBlockedIds(userId),
    ]);
    const myParticipant = participants.find((p) => p.userId === userId);
    if (!conversation || !myParticipant) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const otherParticipants = participants.filter((p) => p.userId !== userId);
    if (!conversation.isGroup && otherParticipants.length === 1) {
      const peer = otherParticipants[0].user;
      if (blockedSet.has(peer.id)) {
        return NextResponse.json({ error: "Cannot message this user" }, { status: 403 });
      }
      const peerSettings = (peer.settingsJson || {}) as UserSettingsData;
      const policy = peerSettings.allowMessagesFrom ?? "everyone";
      if (policy === "none") {
        return NextResponse.json({ error: "User is not accepting messages" }, { status: 403 });
      }
      if (policy === "followers") {
        const followLink = await prisma.follow.findFirst({
          where: {
            OR: [
              { followerId: userId, followingId: peer.id },
              { followerId: peer.id, followingId: userId },
            ],
          },
          select: { id: true },
        });
        if (!followLink) {
          return NextResponse.json({ error: "User only accepts messages from followers" }, { status: 403 });
        }
      }
    }

    const body = await readJsonBody<{
      messageType?: MessageType;
      content?: string;
      stickerId?: string;
      mediaUrl?: string;
      sharedPostId?: string;
      storyId?: string;
    }>(req);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    const messageType: MessageType =
      body.messageType && Object.values(MessageType).includes(body.messageType)
        ? body.messageType
        : body.stickerId
        ? MessageType.STICKER
        : body.sharedPostId
        ? MessageType.POST_SHARE
        : body.mediaUrl
        ? MessageType.IMAGE
        : MessageType.TEXT;

    const rawContent = typeof body.content === "string" ? body.content.trim() : null;
    const stickerId =
      messageType === MessageType.STICKER
        ? (typeof body.stickerId === "string" && body.stickerId.trim()) || rawContent || ""
        : null;

    if (messageType === MessageType.STICKER) {
      if (!isValidStickerId(stickerId)) {
        return NextResponse.json({ error: "Invalid sticker ID" }, { status: 400 });
      }
    }

    const content =
      messageType === MessageType.HEART
        ? "❤️"
        : messageType === MessageType.STICKER
        ? stickerId
        : rawContent;

    if (content && content.length > 2000) {
      return NextResponse.json({ error: "Message too long (max 2000 characters)" }, { status: 400 });
    }
    if (body.mediaUrl && !isSafeMediaUrl(body.mediaUrl, false)) {
      return NextResponse.json({ error: "Invalid media URL" }, { status: 400 });
    }
    if (messageType === MessageType.IMAGE && !body.mediaUrl) {
      return NextResponse.json({ error: "Image mediaUrl is required" }, { status: 400 });
    }
    if (
      !content &&
      !body.mediaUrl &&
      !body.sharedPostId &&
      messageType !== MessageType.HEART &&
      messageType !== MessageType.STICKER
    ) {
      return NextResponse.json({ error: "Message content cannot be empty" }, { status: 400 });
    }

    if (body.sharedPostId) {
      const sharedPost = await prisma.post.findUnique({
        where: { id: body.sharedPostId },
        select: { id: true, authorId: true },
      });
      if (!sharedPost) {
        return NextResponse.json({ error: "Shared post not found" }, { status: 404 });
      }
      const access = await canAccessUserContent(userId, sharedPost.authorId);
      if (!access.allowed) {
        return NextResponse.json({ error: "Cannot share this post" }, { status: 403 });
      }
    }

    if (body.storyId) {
      const story = await prisma.story.findUnique({
        where: { id: body.storyId },
        select: { id: true, authorId: true },
      });
      if (!story) {
        return NextResponse.json({ error: "Story not found" }, { status: 404 });
      }
      const access = await canAccessUserContent(userId, story.authorId);
      if (!access.allowed) {
        return NextResponse.json({ error: "Cannot reply to this story" }, { status: 403 });
      }
    }

    const created = await prisma.message.create({
      data: {
        conversationId,
        senderId: userId,
        content,
        mediaUrl: body.mediaUrl || null,
        sharedPostId: body.sharedPostId || null,
        storyId: body.storyId || null,
        messageType,
      },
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
        sharedPost: {
          select: {
            id: true,
            caption: true,
            author: { select: { username: true, avatarUrl: true } },
            media: {
              take: 1,
              orderBy: { orderIndex: "asc" },
              select: { mediaUrl: true, thumbnailUrl: true },
            },
          },
        },
      },
    });

    await Promise.all([
      prisma.conversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date() },
      }),
      prisma.conversationParticipant.update({
        where: { id: myParticipant.id },
        data: { lastReadAt: new Date() },
      }),
      (async () => {
        const sender = await prisma.user.findUnique({
          where: { id: userId },
          select: { settingsJson: true },
        });
        const prev =
          sender?.settingsJson &&
          typeof sender.settingsJson === "object" &&
          !Array.isArray(sender.settingsJson)
            ? (sender.settingsJson as Record<string, unknown>)
            : {};
        const accepted = new Set<string>(
          Array.isArray(prev.acceptedConversationIds)
            ? (prev.acceptedConversationIds as string[])
            : []
        );
        const prevHidden = Array.isArray(prev.hiddenConversationIds)
          ? (prev.hiddenConversationIds as string[])
          : [];
        const wasHidden = prevHidden.includes(conversationId);
        if (!accepted.has(conversationId) || wasHidden) {
          accepted.add(conversationId);
          await prisma.user.update({
            where: { id: userId },
            data: {
              settingsJson: {
                ...prev,
                acceptedConversationIds: Array.from(accepted),
                hiddenConversationIds: prevHidden.filter((cid) => cid !== conversationId),
              } as Prisma.InputJsonValue,
            },
          });
        }
      })(),
    ]);

    const messageDto: MessageDTO = {
      id: created.id,
      conversationId: created.conversationId,
      senderId: created.senderId,
      content: created.content,
      mediaUrl: created.mediaUrl,
      messageType: created.messageType,
      isLiked: created.isLiked,
      createdAt: created.createdAt.toISOString(),
      sender: created.sender,
      sharedPost: created.sharedPost
        ? {
            id: created.sharedPost.id,
            caption: created.sharedPost.caption,
            authorUsername: created.sharedPost.author.username,
            authorAvatar: created.sharedPost.author.avatarUrl,
            thumbnailUrl:
              created.sharedPost.media[0]?.thumbnailUrl ||
              created.sharedPost.media[0]?.mediaUrl ||
              "",
          }
        : null,
    };

    for (const p of participants) {
      if (p.userId !== userId && !blockedSet.has(p.userId)) {
        emitRealtimeEvent({
          type: "message",
          recipientId: p.userId,
          payload: { conversationId, message: messageDto },
        });
      }
    }

    return NextResponse.json({ message: messageDto }, { status: 201 });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to send message");
  }
}
