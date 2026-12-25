import { NextResponse } from "next/server";
import { NotificationType } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { emitRealtimeEvent } from "@/lib/realtime";
import { handlePrismaRouteError, readJsonBody } from "@/lib/security";

const actionSchema = z.object({
  action: z.enum(["accept", "reject"]),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await readJsonBody(req);
    const parsed = actionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const request = await prisma.followRequest.findUnique({
      where: { id },
      select: { id: true, requesterId: true, targetId: true },
    });

    if (!request || request.targetId !== userId) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    if (parsed.data.action === "accept") {
      await prisma.$transaction([
        prisma.follow.upsert({
          where: {
            followerId_followingId: {
              followerId: request.requesterId,
              followingId: userId,
            },
          },
          update: {},
          create: {
            followerId: request.requesterId,
            followingId: userId,
          },
        }),
        prisma.followRequest.delete({ where: { id: request.id } }),
      ]);

      const notif = await prisma.notification.create({
        data: {
          recipientId: userId,
          actorId: request.requesterId,
          type: NotificationType.FOLLOW,
        },
      });
      emitRealtimeEvent({
        type: "notification",
        recipientId: userId,
        payload: { id: notif.id, type: "FOLLOW" },
      });
    } else {
      await prisma.followRequest.delete({ where: { id: request.id } });
    }

    return NextResponse.json({ ok: true, action: parsed.data.action });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to process follow request");
  }
}
