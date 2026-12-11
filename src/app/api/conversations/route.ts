import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import type { ConversationDTO } from "@/types/instagram";

export async function GET() {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const memberships = await prisma.conversationParticipant.findMany({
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
    });

    const conversations: ConversationDTO[] = await Promise.all(
      memberships.map(async (m) => {
        const conv = m.conversation;
        const unreadCount = await prisma.message.count({
          where: {
            conversationId: conv.id,
            senderId: { not: userId },
            createdAt: { gt: m.lastReadAt },
          },
        });

        const otherUsers = conv.participants
          .filter((p) => p.userId !== userId)
          .map((p) => p.user);

        const last = conv.messages[0] ?? null;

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
        };
      })
    );

    return NextResponse.json({ conversations });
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

    const { targetUserId, targetUsername } = await req.json();
    let otherId = targetUserId as string | undefined;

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
