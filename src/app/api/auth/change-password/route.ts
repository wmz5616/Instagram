import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId, hashPassword, verifyPassword } from "@/lib/auth";
import { readJsonBody, handlePrismaRouteError } from "@/lib/security";
import { getAuthError, normalizeLocale, type AuthErrorKey } from "@/lib/auth-errors";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "INVALID_CURRENT_PASSWORD").max(72),
  newPassword: z
    .string()
    .min(6, "PASSWORD_TOO_SHORT")
    .max(72, "PASSWORD_TOO_LONG"),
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

    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      const code = parsed.error.issues[0]?.message as AuthErrorKey | undefined;
      return NextResponse.json(
        { error: getAuthError(locale, code || "CHANGE_PASSWORD_FAILED") },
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

    const valid = await verifyPassword(parsed.data.currentPassword, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: getAuthError(locale, "INVALID_CURRENT_PASSWORD") },
        { status: 400 }
      );
    }

    const nextHash = await hashPassword(parsed.data.newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: nextHash },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handlePrismaRouteError(err, getAuthError(locale, "CHANGE_PASSWORD_FAILED"));
  }
}
