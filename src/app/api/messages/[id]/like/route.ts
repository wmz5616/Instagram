import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { emitRealtimeEvent } from "@/lib/realtime";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: messageId } = await context.params;
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const msg = await prisma.message.findUnique({
      where: { id: messageId },
      include: {
        conversation: { include: { participants: true } },
      },
    });
    if (!msg) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }

    const isMember = msg.conversation.participants.some((p) => p.userId === userId);
    if (!isMember) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updated = await prisma.message.update({
      where: { id: messageId },
      data: { isLiked: !msg.isLiked },
    });

    for (const p of msg.conversation.participants) {
      if (p.userId !== userId) {
        emitRealtimeEvent({
          type: "message_like",
          recipientId: p.userId,
          payload: { conversationId: msg.conversationId, messageId, isLiked: updated.isLiked },
        });
      }
    }

    return NextResponse.json({ isLiked: updated.isLiked });
  } catch (err) {
    console.error("POST /api/messages/[id]/like error:", err);
    return NextResponse.json({ error: "Failed to like message" }, { status: 500 });
  }
}
