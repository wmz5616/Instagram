import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { readJsonBody, handlePrismaRouteError } from "@/lib/security";

const registerSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").max(120),
  fullName: z.string().trim().min(1, "Full name is required").max(80),
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(30)
    .regex(
      /^[a-zA-Z0-9._]+$/,
      "Username can only contain letters, numbers, periods and underscores"
    ),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(72, "Password must be at most 72 characters"),
});

export async function POST(req: Request) {
  try {
    const body = await readJsonBody(req);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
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
          error:
            existing.username === username
              ? "This username isn't available. Please try another."
              : "Another account is using this email.",
        },
        { status: 409 }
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

    await setSessionCookie(user.id);
    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    return handlePrismaRouteError(err, "Registration failed");
  }
}
