import { NextResponse } from "next/server";
import { MessageType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { emitRealtimeEvent } from "@/lib/realtime";
import type { MessageDTO } from "@/types/instagram";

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

    const rows = await prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: "asc" },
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
    console.error("GET /api/conversations/[id]/messages error:", err);
    return NextResponse.json({ error: "Failed to load messages" }, { status: 500 });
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

    const participants = await prisma.conversationParticipant.findMany({
      where: { conversationId },
    });
    const myParticipant = participants.find((p) => p.userId === userId);
    if (!myParticipant) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const messageType: MessageType =
      body.messageType && Object.values(MessageType).includes(body.messageType)
        ? body.messageType
        : body.sharedPostId
        ? MessageType.POST_SHARE
        : body.mediaUrl
        ? MessageType.IMAGE
        : MessageType.TEXT;

    const content = typeof body.content === "string" ? body.content.trim() : null;
    if (!content && !body.mediaUrl && !body.sharedPostId && messageType !== MessageType.HEART) {
      return NextResponse.json({ error: "Message content cannot be empty" }, { status: 400 });
    }

    const created = await prisma.message.create({
      data: {
        conversationId,
        senderId: userId,
        content: messageType === MessageType.HEART ? "❤️" : content,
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
      if (p.userId !== userId) {
        emitRealtimeEvent({
          type: "message",
          recipientId: p.userId,
          payload: { conversationId, message: messageDto },
        });
      }
    }

    return NextResponse.json({ message: messageDto }, { status: 201 });
  } catch (err) {
    console.error("POST /api/conversations/[id]/messages error:", err);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
