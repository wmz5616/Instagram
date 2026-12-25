import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword, setSessionCookie } from "@/lib/auth";
import { readJsonBody } from "@/lib/security";
import { getAuthError, normalizeLocale } from "@/lib/auth-errors";

// Precomputed dummy bcrypt hash to equalize timing when account does not exist
const DUMMY_BCRYPT_HASH =
  "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy";

const loginSchema = z.object({
  identifier: z.string().trim().min(1).max(120),
  password: z.string().min(1).max(72),
  locale: z.string().optional(),
});

export async function POST(req: Request) {
  let locale = normalizeLocale(undefined);
  try {
    const body = (await readJsonBody(req)) as Record<string, unknown> | null;
    locale = normalizeLocale(body?.locale);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getAuthError(locale, "INVALID_CREDENTIALS") },
        { status: 400 }
      );
    }

    const identifier = parsed.data.identifier.toLowerCase();
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ username: identifier }, { email: identifier }],
      },
    });

    if (!user) {
      await verifyPassword(parsed.data.password, DUMMY_BCRYPT_HASH);
      return NextResponse.json(
        { error: getAuthError(locale, "INVALID_CREDENTIALS") },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: getAuthError(locale, "INVALID_CREDENTIALS") },
        { status: 401 }
      );
    }

    const token = await setSessionCookie(user.id);

    return NextResponse.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        bio: user.bio,
        website: user.website,
        avatarUrl: user.avatarUrl,
        isVerified: user.isVerified,
        isPrivate: user.isPrivate,
        themePreference: user.themePreference,
        languagePreference: user.languagePreference,
      },
    });
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return NextResponse.json(
      { error: getAuthError(locale, "LOGIN_FAILED") },
      { status: 500 }
    );
  }
}
