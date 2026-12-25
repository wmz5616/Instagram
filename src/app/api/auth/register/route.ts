import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { readJsonBody, handlePrismaRouteError } from "@/lib/security";
import { getAuthError, normalizeLocale, type AuthErrorKey } from "@/lib/auth-errors";

const registerSchema = z.object({
  email: z.string().trim().email("INVALID_EMAIL").max(120),
  code: z.string().trim().regex(/^\d{6}$/, "INVALID_CODE_FORMAT"),
  fullName: z.string().trim().min(1, "FULL_NAME_REQUIRED").max(80),
  username: z
    .string()
    .trim()
    .min(3, "USERNAME_TOO_SHORT")
    .max(30)
    .regex(/^[a-zA-Z0-9._]+$/, "USERNAME_INVALID"),
  password: z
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
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const code = parsed.error.issues[0]?.message as AuthErrorKey | undefined;
      return NextResponse.json(
        { error: getAuthError(locale, code || "REGISTRATION_FAILED") },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const username = parsed.data.username.toLowerCase();

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
      select: { email: true, username: true },
    });

    if (existing) {
      return NextResponse.json(
        {
          error: getAuthError(
            locale,
            existing.username === username ? "USERNAME_TAKEN" : "EMAIL_ALREADY_REGISTERED"
          ),
        },
        { status: 409 }
      );
    }

    const verification = await prisma.emailVerificationCode.findFirst({
      where: {
        email,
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

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await prisma.user.create({
      data: {
        email,
        username,
        fullName: parsed.data.fullName,
        passwordHash,
        avatarUrl: "",
        languagePreference: locale,
      },
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        bio: true,
        website: true,
        avatarUrl: true,
        isVerified: true,
        isPrivate: true,
        themePreference: true,
        languagePreference: true,
      },
    });

    await prisma.emailVerificationCode.update({
      where: { id: verification.id },
      data: { used: true },
    });

    const token = await setSessionCookie(user.id);
    return NextResponse.json({ token, user }, { status: 201 });
  } catch (err) {
    return handlePrismaRouteError(err, getAuthError(locale, "REGISTRATION_FAILED"));
  }
}
