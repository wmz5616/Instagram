import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { clearSessionCookie, getCurrentUserId, verifyPassword } from "@/lib/auth";
import { readJsonBody, handlePrismaRouteError } from "@/lib/security";
import { getAuthError, normalizeLocale } from "@/lib/auth-errors";

const deleteAccountSchema = z.object({
  password: z.string().min(1).max(72),
  locale: z.string().optional(),
});

export async function POST(req: Request) {
  let locale = normalizeLocale(undefined);
  try {
    const body = (await readJsonBody(req)) as Record<string, unknown> | null;
    locale = normalizeLocale(body?.locale);

    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json(
        { error: getAuthError(locale, "UNAUTHORIZED") },
        { status: 401 }
      );
    }

    const parsed = deleteAccountSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getAuthError(locale, "INVALID_CURRENT_PASSWORD") },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, passwordHash: true },
    });
    if (!user) {
      return NextResponse.json(
        { error: getAuthError(locale, "UNAUTHORIZED") },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: getAuthError(locale, "INVALID_CURRENT_PASSWORD") },
        { status: 400 }
      );
    }

    await prisma.user.delete({ where: { id: user.id } });
    await clearSessionCookie();

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handlePrismaRouteError(err, getAuthError(locale, "CHANGE_PASSWORD_FAILED"));
  }
}
