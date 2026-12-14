import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const REACTION_SETS = [
  ["😍", "✨", "🔥"],
  ["😊", "🤍", "🎀"],
  ["🙌", "💫", "✨"],
  ["🔥", "🖤", "⚡"],
  ["💖", "🌸", "✨"],
  ["🤩", "💎", "🤍"],
];

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const excludeRaw = searchParams.get("exclude") || "";
    const excludeSet = new Set(
      excludeRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    );

    const mediaRows = await prisma.postMedia.findMany({
      where: {
        post: {
          author: { isPrivate: false },
        },
      },
      take: 80,
      orderBy: { id: "desc" },
      select: {
        mediaUrl: true,
        thumbnailUrl: true,
        mediaType: true,
        post: {
          select: {
            author: {
              select: {
                username: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    const seen = new Set<string>();
    const candidates: Array<{ imageUrl: string; avatarUrl: string; username: string }> = [];

    for (const row of mediaRows) {
      const imageUrl = row.mediaType === "VIDEO" ? row.thumbnailUrl : row.mediaUrl;
      if (!imageUrl || seen.has(imageUrl)) continue;
      seen.add(imageUrl);
      candidates.push({
        imageUrl,
        avatarUrl: row.post.author.avatarUrl,
        username: row.post.author.username,
      });
    }

    // Prefer images not shown on the previous refresh, and try to mix different creators
    const freshPool = shuffle(candidates.filter((c) => !excludeSet.has(c.imageUrl)));
    const fallbackPool = shuffle(candidates.filter((c) => excludeSet.has(c.imageUrl)));
    const orderedPool = [...freshPool, ...fallbackPool];

    const picked: typeof candidates = [];
    const usedCreators = new Set<string>();

    // First pass: pick distinct creators when available for visual variety
    for (const item of orderedPool) {
      if (picked.length >= 3) break;
      if (!usedCreators.has(item.username)) {
        picked.push(item);
        usedCreators.add(item.username);
      }
    }
    // Second pass: fill up to 3 if fewer than 3 distinct creators remain
    for (const item of orderedPool) {
      if (picked.length >= 3) break;
      if (!picked.some((p) => p.imageUrl === item.imageUrl)) {
        picked.push(item);
      }
    }

    // Shuffle slot order (left, center, right) so creators rotate positions too
    const cards = shuffle(picked);
    const reactions = REACTION_SETS[Math.floor(Math.random() * REACTION_SETS.length)];
    const badgeAvatar = cards[2]?.avatarUrl || cards[0]?.avatarUrl || "";

    return NextResponse.json(
      {
        cards: cards.map((c) => c.imageUrl),
        badgeAvatar,
        reactions,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (err) {
    console.error("GET /api/auth/showcase error:", err);
    return NextResponse.json(
      { cards: [], badgeAvatar: "", reactions: REACTION_SETS[0] },
      { status: 500 }
    );
  }
}
