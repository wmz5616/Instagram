import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { handlePrismaRouteError } from "@/lib/security";
import type { UserSettingsData } from "@/types/instagram";

export async function DELETE(req: Request) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const scope = searchParams.get("scope") === "hidden" ? "hidden" : "requests";

    const [me, followingRows, memberships] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId }, select: { settingsJson: true } }),
      prisma.follow.findMany({ where: { followerId: userId }, select: { followingId: true } }),
      prisma.conversationParticipant.findMany({
        where: { userId },
        include: {
          conversation: {
            include: {
              participants: { select: { userId: true } },
              messages: { take: 1, orderBy: { createdAt: "desc" } },
            },
          },
        },
      }),
    ]);

    const settings = (me?.settingsJson || {}) as UserSettingsData;
    const followingSet = new Set(followingRows.map((f) => f.followingId));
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

    const toRemove: string[] = [];
    for (const m of memberships) {
      const conv = m.conversation;
      const otherIds = conv.participants.filter((p) => p.userId !== userId).map((p) => p.userId);
      const last = conv.messages[0] ?? null;
      const lastText = (last?.content || "").toLowerCase();
      const matchesHiddenWord =
        customWords.length > 0 && customWords.some((w) => lastText.includes(w));
      const mySentCount = await prisma.message.count({
        where: { conversationId: conv.id, senderId: userId },
        take: 1,
      });

      const isBaseRequest =
        !acceptedSet.has(conv.id) &&
        mySentCount === 0 &&
        !otherIds.some((id) => followingSet.has(id)) &&
        last !== null;

      let folder: "primary" | "request" | "hidden_request" = "primary";
      if (hiddenSet.has(conv.id) || otherIds.some((id) => restrictedSet.has(id))) {
        folder = "hidden_request";
      } else if (isBaseRequest) {
        folder = matchesHiddenWord ? "hidden_request" : "request";
      }

      if (
        (scope === "hidden" && folder === "hidden_request") ||
        (scope === "requests" && folder === "request")
      ) {
        toRemove.push(conv.id);
      }
    }

    if (toRemove.length > 0) {
      await prisma.conversationParticipant.deleteMany({
        where: { userId, conversationId: { in: toRemove } },
      });
      for (const convId of toRemove) {
        const remaining = await prisma.conversationParticipant.count({
          where: { conversationId: convId },
        });
        if (remaining === 0) {
          await prisma.conversation.delete({ where: { id: convId } }).catch(() => {});
        }
      }
      const nextHidden = Array.from(hiddenSet).filter((id) => !toRemove.includes(id));
      await prisma.user.update({
        where: { id: userId },
        data: {
          settingsJson: {
            ...settings,
            hiddenConversationIds: nextHidden,
          } as Prisma.InputJsonValue,
        },
      });
    }

    return NextResponse.json({ ok: true, deletedCount: toRemove.length });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to delete requests");
  }
}
