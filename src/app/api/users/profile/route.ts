import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import {
  readJsonBody,
  normalizeWebsiteUrl,
  isSafeMediaUrl,
  handlePrismaRouteError,
} from "@/lib/security";

const RESERVED_SETTINGS_KEYS = new Set([
  "activeNote",
  "acceptedConversationIds",
  "hiddenConversationIds",
  "__proto__",
  "constructor",
  "prototype",
]);

const MAX_SETTINGS_JSON_BYTES = 16 * 1024; // 16KB cap

const profileSchema = z.object({
  fullName: z.string().trim().min(1).max(80).optional(),
  bio: z.string().max(300).optional(),
  website: z.string().max(200).optional(),
  avatarUrl: z.string().max(500).optional(),
  isPrivate: z.boolean().optional(),
  gender: z.string().max(60).nullable().optional(),
  themePreference: z.enum(["light", "dark"]).optional(),
  languagePreference: z.string().trim().min(2).max(20).optional(),
  showThreadsBadge: z.boolean().optional(),
  isAiProfile: z.boolean().optional(),
  showAccountSuggestions: z.boolean().optional(),
  hideLikeAndShareCounts: z.boolean().optional(),
  settingsJson: z.record(z.string(), z.unknown()).optional(),
});

export async function PATCH(req: Request) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await readJsonBody(req);
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid profile data" }, { status: 400 });
    }

    const { settingsJson, website, avatarUrl, ...rest } = parsed.data;
    const data: Prisma.UserUpdateInput = { ...rest };

    if (website !== undefined) {
      const trimmed = website.trim();
      if (!trimmed) {
        data.website = "";
      } else {
        const normalized = normalizeWebsiteUrl(trimmed);
        if (!normalized) {
          return NextResponse.json({ error: "Invalid website URL" }, { status: 400 });
        }
        data.website = normalized;
      }
    }

    if (avatarUrl !== undefined) {
      if (!isSafeMediaUrl(avatarUrl, true)) {
        return NextResponse.json({ error: "Invalid avatar URL" }, { status: 400 });
      }
      data.avatarUrl = avatarUrl.trim();
    }

    if (settingsJson !== undefined) {
      const sanitizedPatch: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(settingsJson)) {
        if (!RESERVED_SETTINGS_KEYS.has(k) && k.length <= 64) {
          sanitizedPatch[k] = v;
        }
      }

      const existing = await prisma.user.findUnique({
        where: { id: userId },
        select: { settingsJson: true },
      });
      if (!existing) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      const prev =
        existing.settingsJson &&
        typeof existing.settingsJson === "object" &&
        !Array.isArray(existing.settingsJson)
          ? (existing.settingsJson as Record<string, unknown>)
          : {};
      const merged = { ...prev, ...sanitizedPatch };
      if (Buffer.byteLength(JSON.stringify(merged), "utf8") > MAX_SETTINGS_JSON_BYTES) {
        return NextResponse.json({ error: "Settings payload too large" }, { status: 400 });
      }
      data.settingsJson = merged as Prisma.InputJsonValue;
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data,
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
      },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    return handlePrismaRouteError(err, "Failed to update profile");
  }
}
