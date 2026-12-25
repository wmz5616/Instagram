import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { readJsonBody, handlePrismaRouteError } from "@/lib/security";
import { getAuthError, normalizeLocale, type AuthErrorKey } from "@/lib/auth-errors";

const resetSchema = z.object({
  identifier: z.string().trim().min(1, "IDENTIFIER_REQUIRED").max(120),
  code: z.string().trim().regex(/^\d{6}$/, "INVALID_CODE_FORMAT"),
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
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      const code = parsed.error.issues[0]?.message as AuthErrorKey | undefined;
      return NextResponse.json(
        { error: getAuthError(locale, code || "RESET_FAILED") },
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

    const verification = await prisma.emailVerificationCode.findFirst({
      where: {
        email: user.email,
        used: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!verification || verification.code !== parsed.data.code) {
      return NextResponse.json(
        { error: getAuthError(locale, "CODE_INVALID_OR_EXPIRED") },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.newPassword);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { passwordHash },
      }),
      prisma.emailVerificationCode.update({
        where: { id: verification.id },
        data: { used: true },
      }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handlePrismaRouteError(err, getAuthError(locale, "RESET_FAILED"));
  }
}
