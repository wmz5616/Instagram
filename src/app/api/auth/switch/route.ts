import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";

export async function GET() {
  const accounts = await prisma.user.findMany({
    take: 6,
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      username: true,
      fullName: true,
      avatarUrl: true,
      isVerified: true,
    },
  });
  return NextResponse.json({ accounts });
}

export async function POST(req: Request) {
  try {
    const { username } = await req.json();
    if (!username || typeof username !== "string") {
      return NextResponse.json({ error: "username required" }, { status: 400 });
    }
    const user = await prisma.user.findUnique({
      where: { username },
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
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    await setSessionCookie(user.id);
    return NextResponse.json({ user });
  } catch (err) {
    console.error("POST /api/auth/switch error:", err);
    return NextResponse.json({ error: "Failed to switch account" }, { status: 500 });
  }
}
