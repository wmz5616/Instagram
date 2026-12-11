import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";

const profileSchema = z.object({
  fullName: z.string().trim().min(1).max(80).optional(),
  bio: z.string().max(300).optional(),
  website: z.string().max(200).optional(),
  avatarUrl: z.string().min(1).optional(),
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

    const body = await req.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid profile data" }, { status: 400 });
    }

    const { settingsJson, ...rest } = parsed.data;
    const data: Prisma.UserUpdateInput = { ...rest };

    if (settingsJson !== undefined) {
      const existing = await prisma.user.findUnique({
        where: { id: userId },
        select: { settingsJson: true },
      });
      const prev =
        existing?.settingsJson && typeof existing.settingsJson === "object" && !Array.isArray(existing.settingsJson)
          ? (existing.settingsJson as Record<string, unknown>)
          : {};
      data.settingsJson = { ...prev, ...settingsJson } as Prisma.InputJsonValue;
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
    console.error("PATCH /api/users/profile error:", err);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
