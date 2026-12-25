import { SignJWT, jwtVerify } from "jose";
import { cookies, headers } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

export const SESSION_COOKIE_NAME = "ig_session";
export const SAVED_ACCOUNTS_COOKIE_NAME = "ig_saved_accounts";

function getSecretKey() {
  const secret = process.env.JWT_SECRET || "instagram-local-dev-super-secret-key-change-in-prod-2026";
  return new TextEncoder().encode(secret);
}

async function isHttpsRequest(): Promise<boolean> {
  const headerStore = await headers();
  const proto = headerStore.get("x-forwarded-proto") || "";
  const origin = headerStore.get("origin") || headerStore.get("referer") || "";
  return proto === "https" || origin.startsWith("https://");
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(userId: string): Promise<string> {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

export async function getSavedAccountIds(): Promise<string[]> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SAVED_ACCOUNTS_COOKIE_NAME)?.value;
  if (!token) return [];
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });
    if (Array.isArray(payload.ids)) {
      return payload.ids.filter((id): id is string => typeof id === "string").slice(0, 6);
    }
    return [];
  } catch {
    return [];
  }
}

export async function addSavedAccountId(userId: string): Promise<void> {
  const [existingIds, cookieStore, isHttps] = await Promise.all([
    getSavedAccountIds(),
    cookies(),
    isHttpsRequest(),
  ]);
  const nextIds = [userId, ...existingIds.filter((id) => id !== userId)].slice(0, 6);
  const token = await new SignJWT({ ids: nextIds })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecretKey());

  cookieStore.set(SAVED_ACCOUNTS_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function setSessionCookie(userId: string): Promise<string> {
  const [token, cookieStore, isHttps] = await Promise.all([
    createSessionToken(userId),
    cookies(),
    isHttpsRequest(),
  ]);

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  await addSavedAccountId(userId);
  return token;
}

export async function clearSessionCookie(): Promise<void> {
  const [cookieStore, isHttps] = await Promise.all([cookies(), isHttpsRequest()]);
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  let token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    const headerStore = await headers();
    const authHeader = headerStore.get("authorization") || "";
    if (authHeader.startsWith("Bearer ")) {
      token = authHeader.slice(7).trim();
    }
  }

  if (!token) return null;
  return verifySessionToken(token);
}

export async function getCurrentUser() {
  const userId = await getCurrentUserId();
  if (!userId) return null;

  return prisma.user.findUnique({
    where: { id: userId },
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
      gender: true,
      themePreference: true,
      languagePreference: true,
      showThreadsBadge: true,
      isAiProfile: true,
      showAccountSuggestions: true,
      hideLikeAndShareCounts: true,
      settingsJson: true,
      createdAt: true,
    },
  });
}
