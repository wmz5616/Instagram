import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { handlePrismaRouteError, readJsonBody } from "@/lib/security";

const actionSchema = z.object({
  action: z.enum(["accept", "delete", "block", "hide"]),
});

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

    const body = await readJsonBody(req);
    const parsed = actionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const conv = await prisma.conversation.findUnique({
      where: { id: conversationId },
      include: { participants: true },
    });
    if (!conv || !conv.participants.some((p) => p.userId === userId)) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    const me = await prisma.user.findUnique({
      where: { id: userId },
      select: { settingsJson: true },
    });
    const currentSettings =
      me?.settingsJson && typeof me.settingsJson === "object" && !Array.isArray(me.settingsJson)
        ? (me.settingsJson as Record<string, unknown>)
        : {};

    const accepted = new Set<string>(
      Array.isArray(currentSettings.acceptedConversationIds)
        ? (currentSettings.acceptedConversationIds as string[])
        : []
    );
    const hidden = new Set<string>(
      Array.isArray(currentSettings.hiddenConversationIds)
        ? (currentSettings.hiddenConversationIds as string[])
        : []
    );

    const { action } = parsed.data;

    if (action === "accept") {
      accepted.add(conversationId);
      hidden.delete(conversationId);
      await prisma.user.update({
        where: { id: userId },
        data: {
          settingsJson: {
            ...currentSettings,
            acceptedConversationIds: Array.from(accepted),
            hiddenConversationIds: Array.from(hidden),
          } as Prisma.InputJsonValue,
        },
      });
      return NextResponse.json({ ok: true, action: "accept" });
    }

    if (action === "hide") {
      hidden.add(conversationId);
      accepted.delete(conversationId);
      await prisma.user.update({
        where: { id: userId },
        data: {
          settingsJson: {
            ...currentSettings,
            acceptedConversationIds: Array.from(accepted),
            hiddenConversationIds: Array.from(hidden),
          } as Prisma.InputJsonValue,
        },
      });
      return NextResponse.json({ ok: true, action: "hide" });
    }

    if (action === "block") {
      const otherIds = conv.participants.filter((p) => p.userId !== userId).map((p) => p.userId);
      // Only block the peer in 1-to-1 chats; for groups just leave the group without mass-blocking unrelated members
      const targetsToBlock = !conv.isGroup ? otherIds.slice(0, 1) : [];
      if (targetsToBlock.length > 0) {
        const targetId = targetsToBlock[0];
        await prisma.$transaction([
          prisma.blockedUser.upsert({
            where: { blockerId_blockedId: { blockerId: userId, blockedId: targetId } },
            update: {},
            create: { blockerId: userId, blockedId: targetId },
          }),
          prisma.follow.deleteMany({
            where: {
              OR: [
                { followerId: userId, followingId: targetId },
                { followerId: targetId, followingId: userId },
              ],
            },
          }),
          prisma.closeFriend.deleteMany({
            where: {
              OR: [
                { userId, friendId: targetId },
                { userId: targetId, friendId: userId },
              ],
            },
          }),
        ]);
      }
    }

    // Both "delete" and "block" remove current user from this conversation
    await prisma.conversationParticipant.deleteMany({
      where: { conversationId, userId },
    });
    const remaining = await prisma.conversationParticipant.count({
      where: { conversationId },
    });
    if (remaining === 0) {
      await prisma.conversation.delete({ where: { id: conversationId } });
    }

    accepted.delete(conversationId);
    hidden.delete(conversationId);
    await prisma.user.update({
      where: { id: userId },
      data: {
        settingsJson: {
          ...currentSettings,
          acceptedConversationIds: Array.from(accepted),
          hiddenConversationIds: Array.from(hidden),
        } as Prisma.InputJsonValue,
      },
    });

    return NextResponse.json({ ok: true, action });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to process request action");
  }
}
