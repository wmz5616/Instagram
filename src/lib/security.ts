import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

/**
 * Safely parses JSON request body; returns null on invalid JSON instead of throwing 500.
 */
export async function readJsonBody<T = Record<string, unknown>>(
  req: Request
): Promise<T | null> {
  try {
    const parsed = await req.json();
    if (parsed === null || typeof parsed !== "object") return null;
    return parsed as T;
  } catch {
    return null;
  }
}

/**
 * Safely decodes URI path parameter; returns null on malformed percent-encoding.
 */
export function safeDecodeURIComponent(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

/**
 * Normalizes and strictly validates website URLs (http/https only; blocks javascript:/data:/vbscript:).
 */
export function normalizeWebsiteUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 200) return null;
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (!parsed.hostname || !parsed.hostname.includes(".")) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Validates avatar/media URLs to allow only safe local `/uploads/...` paths (no `..`)
 * or explicit `https://` URLs within a bounded length. Empty string is allowed for cleared avatars.
 */
export function isSafeMediaUrl(url: string | null | undefined, allowEmpty = false): boolean {
  if (!url) return allowEmpty;
  const trimmed = url.trim();
  if (!trimmed) return allowEmpty;
  if (trimmed.length > 500) return false;
  if (trimmed.startsWith("/uploads/")) {
    return !trimmed.includes("..") && !trimmed.includes("\\") && !/[\r\n\0]/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

const SAFE_CSS_FILTER_REGEX =
  /^(none|((contrast|saturate|brightness|sepia|grayscale|hue-rotate)\([0-9.]+(%|deg)?\)\s*)+)$/i;

export function isSafeCssFilter(css: string | null | undefined): boolean {
  if (!css) return true;
  const trimmed = css.trim();
  if (trimmed.length > 200) return false;
  return SAFE_CSS_FILTER_REGEX.test(trimmed);
}

export function isSafeBgGradient(grad: string | null | undefined): boolean {
  if (!grad) return true;
  const trimmed = grad.trim();
  if (trimmed.length > 240) return false;
  if (/url\s*\(|expression\s*\(|javascript:|;/i.test(trimmed)) return false;
  return /^(linear-gradient|radial-gradient)\([0-9a-zA-Z#%,.\s()-]+\)$/.test(trimmed);
}

/**
 * Returns the set of user IDs blocked in EITHER direction relative to viewerId.
 */
export async function getBidirectionalBlockedIds(viewerId: string | null): Promise<Set<string>> {
  if (!viewerId) return new Set();
  const rows = await prisma.blockedUser.findMany({
    where: {
      OR: [{ blockerId: viewerId }, { blockedId: viewerId }],
    },
    select: { blockerId: true, blockedId: true },
  });
  const blocked = new Set<string>();
  for (const r of rows) {
    if (r.blockerId === viewerId) blocked.add(r.blockedId);
    if (r.blockedId === viewerId) blocked.add(r.blockerId);
  }
  return blocked;
}

/**
 * Checks whether viewerId is blocked in either direction with targetUserId.
 */
export async function isBlockedBetween(userA: string, userB: string): Promise<boolean> {
  if (userA === userB) return false;
  const row = await prisma.blockedUser.findFirst({
    where: {
      OR: [
        { blockerId: userA, blockedId: userB },
        { blockerId: userB, blockedId: userA },
      ],
    },
    select: { id: true },
  });
  return Boolean(row);
}

/**
 * Checks whether viewerId can view targetUserId's private content (posts, stories, connections).
 */
export async function canAccessUserContent(
  viewerId: string | null,
  targetUserId: string
): Promise<{ allowed: boolean; blocked: boolean; isPrivate: boolean }> {
  if (viewerId && viewerId === targetUserId) {
    return { allowed: true, blocked: false, isPrivate: false };
  }

  const [target, blocked, following] = await Promise.all([
    prisma.user.findUnique({
      where: { id: targetUserId },
      select: { isPrivate: true },
    }),
    viewerId ? isBlockedBetween(viewerId, targetUserId) : Promise.resolve(false),
    viewerId
      ? prisma.follow.findUnique({
          where: { followerId_followingId: { followerId: viewerId, followingId: targetUserId } },
          select: { id: true },
        })
      : Promise.resolve(null),
  ]);

  if (!target) return { allowed: false, blocked: false, isPrivate: false };
  if (blocked) return { allowed: false, blocked: true, isPrivate: target.isPrivate };
  if (target.isPrivate && !following) {
    return { allowed: false, blocked: false, isPrivate: true };
  }
  return { allowed: true, blocked: false, isPrivate: target.isPrivate };
}

/**
 * Maps common Prisma known errors to clean HTTP status codes instead of 500s.
 */
export function handlePrismaRouteError(err: unknown, fallbackMessage: string) {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return NextResponse.json({ error: "Resource already exists" }, { status: 409 });
    }
    if (err.code === "P2003" || err.code === "P2025") {
      return NextResponse.json({ error: "Resource not found" }, { status: 404 });
    }
  }
  console.error(fallbackMessage, err);
  return NextResponse.json({ error: fallbackMessage }, { status: 500 });
}
