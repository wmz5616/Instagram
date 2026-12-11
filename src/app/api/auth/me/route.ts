import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ user: null, unreadNotifications: 0, unreadMessages: 0 });
    }

    const [unreadNotifications, participantRows] = await Promise.all([
      prisma.notification.count({
        where: { recipientId: user.id, isRead: false },
      }),
      prisma.conversationParticipant.findMany({
        where: { userId: user.id },
        select: {
          conversationId: true,
          lastReadAt: true,
        },
      }),
    ]);

    let unreadMessages = 0;
    for (const p of participantRows) {
      const cnt = await prisma.message.count({
        where: {
          conversationId: p.conversationId,
          senderId: { not: user.id },
          createdAt: { gt: p.lastReadAt },
        },
      });
      if (cnt > 0) unreadMessages += cnt;
    }

    return NextResponse.json({
      user,
      unreadNotifications,
      unreadMessages,
    });
  } catch (err) {
    console.error("GET /api/auth/me error:", err);
    return NextResponse.json({ error: "Failed to fetch session" }, { status: 500 });
  }
}
