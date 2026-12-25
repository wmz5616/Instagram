import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { readJsonBody, handlePrismaRouteError } from "@/lib/security";
import { sendVerificationEmail } from "@/lib/email";
import { getAuthError, normalizeLocale } from "@/lib/auth-errors";

const sendCodeSchema = z.object({
  email: z.string().trim().email("INVALID_EMAIL").max(120),
  locale: z.string().optional(),
});

const COOLDOWN_MS = 60 * 1000;
const EXPIRES_MS = 10 * 60 * 1000;

export async function POST(req: Request) {
  let locale = normalizeLocale(undefined);
  try {
    const body = (await readJsonBody(req)) as Record<string, unknown> | null;
    locale = normalizeLocale(body?.locale);
    const parsed = sendCodeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getAuthError(locale, "INVALID_EMAIL") },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existingUser) {
      return NextResponse.json(
        { error: getAuthError(locale, "EMAIL_ALREADY_REGISTERED") },
        { status: 409 }
      );
    }

    const latestCode = await prisma.emailVerificationCode.findFirst({
      where: { email },
      orderBy: { createdAt: "desc" },
      select: { createdAt: true },
    });

    if (latestCode) {
      const elapsed = Date.now() - latestCode.createdAt.getTime();
      if (elapsed < COOLDOWN_MS) {
        const waitSec = Math.ceil((COOLDOWN_MS - elapsed) / 1000);
        return NextResponse.json(
          { error: getAuthError(locale, "RATE_LIMITED", { seconds: waitSec }) },
          { status: 429 }
        );
      }
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    const record = await prisma.emailVerificationCode.create({
      data: {
        email,
        code,
        expiresAt: new Date(Date.now() + EXPIRES_MS),
      },
    });

    try {
      await sendVerificationEmail(email, code, locale);
    } catch (mailErr) {
      await prisma.emailVerificationCode.delete({ where: { id: record.id } }).catch(() => {});
      const message =
        mailErr instanceof Error
          ? mailErr.message
          : getAuthError(locale, "EMAIL_SEND_FAILED");
      return NextResponse.json({ error: message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handlePrismaRouteError(err, getAuthError(locale, "EMAIL_SEND_FAILED"));
  }
}
