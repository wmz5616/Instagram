import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { readJsonBody, handlePrismaRouteError } from "@/lib/security";
import { sendPasswordResetEmail } from "@/lib/email";
import { getAuthError, normalizeLocale } from "@/lib/auth-errors";

const forgotSchema = z.object({
  identifier: z.string().trim().min(1, "IDENTIFIER_REQUIRED").max(120),
  locale: z.string().optional(),
});

const COOLDOWN_MS = 60 * 1000;
const EXPIRES_MS = 10 * 60 * 1000;

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

export async function POST(req: Request) {
  let locale = normalizeLocale(undefined);
  try {
    const body = (await readJsonBody(req)) as Record<string, unknown> | null;
    locale = normalizeLocale(body?.locale);
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getAuthError(locale, "IDENTIFIER_REQUIRED") },
        { status: 400 }
      );
    }

    const idLower = parsed.data.identifier.toLowerCase();
    const user = await prisma.user.findFirst({
      where: { OR: [{ email: idLower }, { username: idLower }] },
      select: { id: true, email: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: getAuthError(locale, "ACCOUNT_NOT_FOUND") },
        { status: 404 }
      );
    }

    const latestCode = await prisma.emailVerificationCode.findFirst({
      where: { email: user.email },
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
        email: user.email,
        code,
        expiresAt: new Date(Date.now() + EXPIRES_MS),
      },
    });

    try {
      await sendPasswordResetEmail(user.email, code, locale);
    } catch (mailErr) {
      await prisma.emailVerificationCode.delete({ where: { id: record.id } }).catch(() => {});
      const message =
        mailErr instanceof Error
          ? mailErr.message
          : getAuthError(locale, "EMAIL_SEND_FAILED");
      return NextResponse.json({ error: message }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      maskedEmail: maskEmail(user.email),
    });
  } catch (err) {
    return handlePrismaRouteError(err, getAuthError(locale, "EMAIL_SEND_FAILED"));
  }
}
