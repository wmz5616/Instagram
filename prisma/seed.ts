import { PrismaClient, PostType, MediaType, MessageType, NotificationType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function extractHashtags(text: string): string[] {
  const matches = text.match(/#([a-zA-Z0-9_\u4e00-\u9fa5\uac00-\ud7a3]+)/g);
  if (!matches) return [];
  return Array.from(new Set(matches.map((tag) => tag.slice(1).toLowerCase())));
}

function hoursAgo(h: number): Date {
  return new Date(Date.now() - h * 3600 * 1000);
}

function hoursFromNow(h: number): Date {
  return new Date(Date.now() + h * 3600 * 1000);
}

async function main() {
  console.log("Clearing old test data and seeding 3 official creators (Jennie, Wonyoung, Karina)...");

  // Clear all 19 tables in safe foreign-key dependency order
  await prisma.blockedUser.deleteMany();
  await prisma.closeFriend.deleteMany();
  await prisma.searchHistory.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversationParticipant.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.storyView.deleteMany();
  await prisma.story.deleteMany();
  await prisma.commentLike.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.bookmark.deleteMany();
  await prisma.like.deleteMany();
  await prisma.postHashtag.deleteMany();
  await prisma.hashtag.deleteMany();
  await prisma.postMedia.deleteMany();
  await prisma.post.deleteMany();
  await prisma.follow.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("Demo@123456", 10);

  // 1. Insert ONLY the 3 official creators (jennierubyjane as primary account)
  const jennie = await prisma.user.create({
    data: {
      username: "jennierubyjane",
      email: "jennie@instagram.local",
      passwordHash,
      fullName: "J",
      bio: "@lesyeuxdenini",
      website: "https://jenn.ie",
      avatarUrl: "/uploads/seed/avatars/jennie.jpg",
      isVerified: true,
      isPrivate: false,
      themePreference: "dark",
      languagePreference: "zh-CN",
      showThreadsBadge: true,
      isAiProfile: false,
      showAccountSuggestions: true,
      hideLikeAndShareCounts: false,
    },
  });

  const wonyoung = await prisma.user.create({
    data: {
      username: "for_everyoung10",
      email: "wonyoung@instagram.local",
      passwordHash,
      fullName: "장원영 WONYOUNG",
      bio: "",
      website: "",
      avatarUrl: "/uploads/seed/avatars/wonyoung.jpg",
      isVerified: true,
      isPrivate: false,
      themePreference: "dark",
      languagePreference: "zh-CN",
      showThreadsBadge: true,
      isAiProfile: false,
      showAccountSuggestions: true,
      hideLikeAndShareCounts: false,
    },
  });

  const karina = await prisma.user.create({
    data: {
      username: "katarinabluu",
      email: "karina@instagram.local",
      passwordHash,
      fullName: "KARINA",
      bio: "aespa",
      website: "",
      avatarUrl: "/uploads/seed/avatars/karina.jpg",
      isVerified: true,
      isPrivate: false,
      themePreference: "dark",
      languagePreference: "zh-CN",
      showThreadsBadge: true,
      isAiProfile: false,
      showAccountSuggestions: true,
      hideLikeAndShareCounts: false,
    },
  });

  // 2. Follow relationships among the 3 creators (Jennie follows Wonyoung & Karina)
  await prisma.follow.createMany({
    data: [
      { followerId: jennie.id, followingId: wonyoung.id },
      { followerId: jennie.id, followingId: karina.id },
      { followerId: wonyoung.id, followingId: jennie.id },
      { followerId: wonyoung.id, followingId: karina.id },
      { followerId: karina.id, followingId: jennie.id },
      { followerId: karina.id, followingId: wonyoung.id },
    ],
  });

  // 3. Official Posts & 10 Real Reels copied from Instagram (17 photo/carousel posts + 10 Reels = 27 posts)
  interface PostSeedSpec {
    authorId: string;
    type: PostType;
    caption: string;
    location?: string;
    aspectRatio: string;
    audioName?: string;
    createdAt: Date;
    media: Array<{
      mediaUrl: string;
      thumbnailUrl?: string;
      mediaType?: MediaType;
      altText?: string;
      width?: number;
      height?: number;
    }>;
  }

  const postSpecs: PostSeedSpec[] = [
    // --- Wonyoung (for_everyoung10) ---
    {
      authorId: wonyoung.id,
      type: PostType.CAROUSEL,
      caption: "내 때지🐽🎀🩷 @for_evercherry10 #wonyoung",
      aspectRatio: "4:5",
      createdAt: hoursAgo(2),
      media: [
        { mediaUrl: "/uploads/seed/posts/wonyoung-1a.jpg", altText: "Photo shared by 장원영 WONYOUNG" },
        { mediaUrl: "/uploads/seed/posts/wonyoung-1b.jpg", altText: "Photo shared by 장원영 WONYOUNG" },
      ],
    },
    {
      authorId: wonyoung.id,
      type: PostType.CAROUSEL,
      caption: "💋💋🩸 #wonyoung",
      aspectRatio: "4:5",
      createdAt: hoursAgo(5),
      media: [
        { mediaUrl: "/uploads/seed/posts/wonyoung-2a.jpg", altText: "Photo by 장원영 WONYOUNG" },
        { mediaUrl: "/uploads/seed/posts/wonyoung-2b.jpg", altText: "Photo by 장원영 WONYOUNG" },
      ],
    },
    {
      authorId: karina.id,
      type: PostType.CAROUSEL,
      caption: "해피홀리데이\n#Boucheron #BoucheronHoliday #WinterinParis\n\n🎱\n\n미녀에게 박수를",
      location: "Paris, France",
      aspectRatio: "4:5",
      createdAt: hoursAgo(8),
      media: [
        { mediaUrl: "/uploads/seed/posts/karina-1a.jpg", altText: "Photo by KARINA" },
        { mediaUrl: "/uploads/seed/posts/karina-1b.jpg", altText: "Photo by KARINA" },
      ],
    },
    {
      authorId: jennie.id,
      type: PostType.CAROUSEL,
      caption: "추워서삐졌다 #jennie",
      location: "Seoul, Korea",
      aspectRatio: "4:5",
      createdAt: hoursAgo(12),
      media: [
        { mediaUrl: "/uploads/seed/posts/jennie-2a.jpg", altText: "Photo by J" },
        { mediaUrl: "/uploads/seed/posts/jennie-2b.jpg", altText: "Photo by J" },
      ],
    },
    {
      authorId: wonyoung.id,
      type: PostType.REEL,
      caption:
        "Every story has an origin. This gifting season, Bvlgari ambassador @for_everyoung10 embarks on a journey From Wonder to Forever: from the exceptional craftsmanship at Bvlgari Manifattura to the thoughtful selection of a meaningful gift at the Bvlgari boutique in Milan, culminating in a serene and intimate moment at @bvlgarihotelmilano.\n#Bvlgari #BvlgariHotelMilano",
      location: "Milan, Italy",
      aspectRatio: "9:16",
      audioName: "bvlgari · 原创音频",
      createdAt: hoursAgo(14),
      media: [
        {
          mediaUrl: "/uploads/seed/reels/wonyoung-reel-3.mp4",
          thumbnailUrl: "/uploads/seed/reels/wonyoung-reel-3.jpg",
          mediaType: MediaType.VIDEO,
          altText: "Bvlgari Milan Reel by 장원영 WONYOUNG",
          width: 720,
          height: 1280,
        },
      ],
    },
    {
      authorId: jennie.id,
      type: PostType.REEL,
      caption: "Fallen Angel 🪽 #jennie",
      aspectRatio: "9:16",
      audioName: "jennierubyjane · 原创音频",
      createdAt: hoursAgo(18),
      media: [
        {
          mediaUrl: "/uploads/seed/reels/jennie-reel-3.mp4",
          thumbnailUrl: "/uploads/seed/reels/jennie-reel-3.jpg",
          mediaType: MediaType.VIDEO,
          altText: "Fallen Angel Reel by J",
          width: 720,
          height: 1280,
        },
      ],
    },
    {
      authorId: karina.id,
      type: PostType.REEL,
      caption:
        "Through the looking glass with Karina.\nBehind the scenes on set, Karina reveals the secret to her beauty routine, captured in the freshness of the moment.\n\n@katarinabluu\nDirected by @thomascristiani\n\n#CHANELSkincare #CHANELBeauty #CLEANSING #KARINA",
      aspectRatio: "9:16",
      audioName: "chanel.beauty · 原创音频",
      createdAt: hoursAgo(22),
      media: [
        {
          mediaUrl: "/uploads/seed/reels/karina-reel-1.mp4",
          thumbnailUrl: "/uploads/seed/reels/karina-reel-1.jpg",
          mediaType: MediaType.VIDEO,
          altText: "CHANEL Beauty Reel by KARINA",
          width: 720,
          height: 1280,
        },
      ],
    },
    {
      authorId: wonyoung.id,
      type: PostType.CAROUSEL,
      caption: "👑✨🌟✨🤍 #bvlgari #wonyoung",
      aspectRatio: "4:5",
      createdAt: hoursAgo(26),
      media: [
        { mediaUrl: "/uploads/seed/posts/wonyoung-3a.jpg", altText: "Photo by 장원영 WONYOUNG" },
        { mediaUrl: "/uploads/seed/posts/wonyoung-3b.jpg", altText: "Photo by 장원영 WONYOUNG" },
      ],
    },
    {
      authorId: wonyoung.id,
      type: PostType.REEL,
      caption:
        "No better place to take a selfie than at the Singapore Grand Prix.\n\nJANG WON YOUNG wearing the Tommy Heathered Mini Dress.\n\n@for_everyoung10\n@cadillacf1 #tommyhilfiger #wonyoung",
      location: "Singapore",
      aspectRatio: "9:16",
      audioName: "tommyhilfiger · 原创音频",
      createdAt: hoursAgo(30),
      media: [
        {
          mediaUrl: "/uploads/seed/reels/wonyoung-reel-4.mp4",
          thumbnailUrl: "/uploads/seed/reels/wonyoung-reel-4.jpg",
          mediaType: MediaType.VIDEO,
          altText: "Singapore Grand Prix Reel by 장원영 WONYOUNG",
          width: 720,
          height: 1280,
        },
      ],
    },
    {
      authorId: karina.id,
      type: PostType.CAROUSEL,
      caption: "Really Luv\n#boucheron #karina",
      aspectRatio: "4:5",
      createdAt: hoursAgo(36),
      media: [
        { mediaUrl: "/uploads/seed/posts/karina-2a.jpg", altText: "Photo by KARINA" },
        { mediaUrl: "/uploads/seed/posts/karina-2b.jpg", altText: "Photo by KARINA" },
      ],
    },
    {
      authorId: jennie.id,
      type: PostType.REEL,
      caption: "One of the girls in 🇰🇷 #jennie",
      location: "Seoul, Korea",
      aspectRatio: "9:16",
      audioName: "jennierubyjane · 原创音频",
      createdAt: hoursAgo(42),
      media: [
        {
          mediaUrl: "/uploads/seed/reels/jennie-reel-2.mp4",
          thumbnailUrl: "/uploads/seed/reels/jennie-reel-2.jpg",
          mediaType: MediaType.VIDEO,
          altText: "One of the girls in Korea Reel by J",
          width: 720,
          height: 1280,
        },
      ],
    },
    {
      authorId: karina.id,
      type: PostType.REEL,
      caption:
        "#협찬\nSAY GLOSS\n카리나의 목소리로 시작되는 샤넬 뷰티 ‘루쥬 코코 글로스’의 컬러 플레이. 460 슈페르포지시옹, 436 솔레어, 448 오퓰렁스까지. 세 가지 컬러가 입술 위에서 번갈아 빛나는 순간!\n\n@CHANEL.BEAUTY.KOREA #루쥬코코글로스 #샤넬뷰티",
      aspectRatio: "9:16",
      audioName: "voguekorea · 原创音频",
      createdAt: hoursAgo(48),
      media: [
        {
          mediaUrl: "/uploads/seed/reels/karina-reel-2.mp4",
          thumbnailUrl: "/uploads/seed/reels/karina-reel-2.jpg",
          mediaType: MediaType.VIDEO,
          altText: "Vogue Korea CHANEL Beauty Reel by KARINA",
          width: 720,
          height: 1280,
        },
      ],
    },
    {
      authorId: wonyoung.id,
      type: PostType.CAROUSEL,
      caption: "🎀❤️🦢✨ #wonyoung",
      aspectRatio: "4:5",
      createdAt: hoursAgo(54),
      media: [
        { mediaUrl: "/uploads/seed/posts/wonyoung-4a.jpg", altText: "Photo by 장원영 WONYOUNG" },
        { mediaUrl: "/uploads/seed/posts/wonyoung-4b.jpg", altText: "Photo by 장원영 WONYOUNG" },
      ],
    },
    {
      authorId: karina.id,
      type: PostType.REEL,
      caption:
        "2026 Veggie Collection🍅\n\nThe 2026 Veggie Collection campaign, starring @katarinabluu of Aespa, translates a bizarre obsession into a surreal mise-en-scène set against a desolate field.\n\nGentle Monster presents the 2026 Veggie Collection. #GentleMonster #Karina",
      aspectRatio: "9:16",
      audioName: "gentlemonster · 原创音频",
      createdAt: hoursAgo(62),
      media: [
        {
          mediaUrl: "/uploads/seed/reels/karina-reel-3.mp4",
          thumbnailUrl: "/uploads/seed/reels/karina-reel-3.jpg",
          mediaType: MediaType.VIDEO,
          altText: "Gentle Monster 2026 Veggie Collection Reel by KARINA",
          width: 720,
          height: 1280,
        },
      ],
    },
    {
      authorId: karina.id,
      type: PostType.CAROUSEL,
      caption: "미리해피홀리데이\n#샤넬홀리데이팝업 #샤넬스페셜이벤트 #샤넬향수\n@CHANEL.BEAUTY.KOREA",
      aspectRatio: "4:5",
      createdAt: hoursAgo(72),
      media: [
        { mediaUrl: "/uploads/seed/posts/karina-3a.jpg", altText: "Photo by KARINA" },
        { mediaUrl: "/uploads/seed/posts/karina-3b.jpg", altText: "Photo by KARINA" },
      ],
    },
    {
      authorId: wonyoung.id,
      type: PostType.REEL,
      caption: "🩵 @dr.altheaglobal #wonyoung",
      aspectRatio: "9:16",
      audioName: "for_everyoung10 · 原创音频",
      createdAt: hoursAgo(78),
      media: [
        {
          mediaUrl: "/uploads/seed/reels/wonyoung-reel-1.mp4",
          thumbnailUrl: "/uploads/seed/reels/wonyoung-reel-1.jpg",
          mediaType: MediaType.VIDEO,
          altText: "Dr. Althea Reel by 장원영 WONYOUNG",
          width: 1276,
          height: 718,
        },
      ],
    },
    {
      authorId: jennie.id,
      type: PostType.CAROUSEL,
      caption: "the only two ways i know how to heal @vaselinebrand #jennie",
      aspectRatio: "4:5",
      createdAt: hoursAgo(84),
      media: [
        { mediaUrl: "/uploads/seed/posts/jennie-3a.jpg", altText: "Photo by J" },
        { mediaUrl: "/uploads/seed/posts/jennie-3b.jpg", altText: "Photo by J" },
      ],
    },
    {
      authorId: jennie.id,
      type: PostType.REEL,
      caption: "Dracula Live from Boston 🧛 Thank you @jennierubyjane #jennie",
      location: "Boston",
      aspectRatio: "9:16",
      audioName: "tameimpala · 原创音频",
      createdAt: hoursAgo(96),
      media: [
        {
          mediaUrl: "/uploads/seed/reels/jennie-reel-1.mp4",
          thumbnailUrl: "/uploads/seed/reels/jennie-reel-1.jpg",
          mediaType: MediaType.VIDEO,
          altText: "Dracula Live from Boston Reel by J",
          width: 960,
          height: 720,
        },
      ],
    },
    {
      authorId: wonyoung.id,
      type: PostType.REEL,
      caption: "🌷🌸🤍🎀 @kerastase_official #wonyoung",
      aspectRatio: "9:16",
      audioName: "for_everyoung10 · 原创音频",
      createdAt: hoursAgo(102),
      media: [
        {
          mediaUrl: "/uploads/seed/reels/wonyoung-reel-2.mp4",
          thumbnailUrl: "/uploads/seed/reels/wonyoung-reel-2.jpg",
          mediaType: MediaType.VIDEO,
          altText: "Kerastase Reel by 장원영 WONYOUNG",
          width: 1276,
          height: 718,
        },
      ],
    },
    {
      authorId: wonyoung.id,
      type: PostType.POST,
      caption: "December moments 🤍✨ #wonyoung",
      aspectRatio: "4:5",
      createdAt: hoursAgo(110),
      media: [
        { mediaUrl: "/uploads/seed/posts/wonyoung-5.jpg", altText: "Photo by 장원영 WONYOUNG" },
      ],
    },
    {
      authorId: karina.id,
      type: PostType.CAROUSEL,
      caption: "다시 오면 눈 볼 수 있으려나\n@prada #prada #karina",
      location: "Milan, Italy",
      aspectRatio: "4:5",
      createdAt: hoursAgo(130),
      media: [
        { mediaUrl: "/uploads/seed/posts/karina-4a.jpg", altText: "Photo by KARINA" },
        { mediaUrl: "/uploads/seed/posts/karina-4b.jpg", altText: "Photo by KARINA" },
      ],
    },
    {
      authorId: jennie.id,
      type: PostType.CAROUSEL,
      caption: "Boo! im your bride 👻 #jennie",
      aspectRatio: "4:5",
      createdAt: hoursAgo(150),
      media: [
        { mediaUrl: "/uploads/seed/posts/jennie-4a.jpg", altText: "Photo by J" },
        { mediaUrl: "/uploads/seed/posts/jennie-4b.jpg", altText: "Photo by J" },
      ],
    },
    {
      authorId: wonyoung.id,
      type: PostType.POST,
      caption: "Cozy winter vibes with @ugg_korea 🧸❄️ #ugg #wonyoung",
      aspectRatio: "4:5",
      createdAt: hoursAgo(170),
      media: [
        { mediaUrl: "/uploads/seed/posts/wonyoung-6.jpg", altText: "Photo shared by 장원영 WONYOUNG tagging @ugg_korea" },
      ],
    },
    {
      authorId: karina.id,
      type: PostType.POST,
      caption: "Autumn stroll 🍂🖤 #aespa #karina",
      aspectRatio: "4:5",
      createdAt: hoursAgo(195),
      media: [
        { mediaUrl: "/uploads/seed/posts/karina-5.jpg", altText: "Photo by KARINA" },
      ],
    },
    {
      authorId: jennie.id,
      type: PostType.CAROUSEL,
      caption: "sukiiiiiiiii #jennie",
      aspectRatio: "4:5",
      createdAt: hoursAgo(215),
      media: [
        { mediaUrl: "/uploads/seed/posts/jennie-5a.jpg", altText: "Photo by J" },
        { mediaUrl: "/uploads/seed/posts/jennie-5b.jpg", altText: "Photo by J" },
      ],
    },
    {
      authorId: karina.id,
      type: PostType.POST,
      caption: "Checkered day ✨ #karina #aespa",
      aspectRatio: "4:5",
      createdAt: hoursAgo(240),
      media: [
        { mediaUrl: "/uploads/seed/posts/karina-6.jpg", altText: "Photo by KARINA" },
      ],
    },
    {
      authorId: jennie.id,
      type: PostType.POST,
      caption: "October aura 🖤 @lesyeuxdenini #jennie",
      aspectRatio: "4:5",
      createdAt: hoursAgo(264),
      media: [
        { mediaUrl: "/uploads/seed/posts/jennie-6.jpg", altText: "Photo by J" },
      ],
    },
  ];

  const createdPosts: Array<{ id: string; authorId: string }> = [];

  for (const spec of postSpecs) {
    const post = await prisma.post.create({
      data: {
        authorId: spec.authorId,
        type: spec.type,
        caption: spec.caption,
        location: spec.location || null,
        aspectRatio: spec.aspectRatio,
        audioName: spec.audioName || null,
        createdAt: spec.createdAt,
        media: {
          create: spec.media.map((m, idx) => ({
            mediaUrl: m.mediaUrl,
            thumbnailUrl: m.thumbnailUrl || null,
            mediaType: m.mediaType || MediaType.IMAGE,
            altText: m.altText || null,
            width: m.width || 1080,
            height: m.height || 1350,
            orderIndex: idx,
          })),
        },
      },
    });

    createdPosts.push({ id: post.id, authorId: spec.authorId });

    const tags = extractHashtags(spec.caption);
    for (const tagName of tags) {
      const hashtag = await prisma.hashtag.upsert({
        where: { name: tagName },
        update: {},
        create: { name: tagName },
      });
      await prisma.postHashtag.create({
        data: { postId: post.id, hashtagId: hashtag.id },
      });
    }
  }

  // 4. Likes & Bookmarks among the 3 creators
  const allUsers = [jennie, wonyoung, karina];
  for (const p of createdPosts) {
    for (const u of allUsers) {
      if (u.id === p.authorId) continue;
      await prisma.like.create({
        data: { userId: u.id, postId: p.id },
      });
    }
  }

  // Jennie saves Wonyoung & Karina's top posts
  await prisma.bookmark.createMany({
    data: [
      { userId: jennie.id, postId: createdPosts[0].id },
      { userId: jennie.id, postId: createdPosts[2].id },
      { userId: jennie.id, postId: createdPosts[4].id },
    ],
  });

  // 5. Authentic Comments among the 3 creators
  const c1 = await prisma.comment.create({
    data: {
      postId: createdPosts[0].id, // Wonyoung post 1
      authorId: jennie.id,
      content: "너무 귀여워 🎀🩷",
      createdAt: hoursAgo(1.5),
    },
  });
  await prisma.comment.create({
    data: {
      postId: createdPosts[0].id,
      authorId: karina.id,
      content: "우리 집 인형이에요!! 🧸✨",
      createdAt: hoursAgo(1.2),
    },
  });
  await prisma.comment.create({
    data: {
      postId: createdPosts[0].id,
      authorId: wonyoung.id,
      parentId: c1.id,
      content: "언니 고마워요 🩷",
      createdAt: hoursAgo(1),
    },
  });

  await prisma.comment.create({
    data: {
      postId: createdPosts[2].id, // Karina Boucheron Paris
      authorId: jennie.id,
      content: "Paris looks stunning on you ✨",
      createdAt: hoursAgo(6),
    },
  });
  await prisma.comment.create({
    data: {
      postId: createdPosts[2].id,
      authorId: wonyoung.id,
      content: "해피홀리데이 ❄️🤍",
      createdAt: hoursAgo(5.5),
    },
  });

  const cJennie = await prisma.comment.create({
    data: {
      postId: createdPosts[3].id, // Jennie 추워서삐졌다
      authorId: wonyoung.id,
      content: "언니 너무 따뜻해 보여요 🤍",
      createdAt: hoursAgo(9),
    },
  });
  await prisma.comment.create({
    data: {
      postId: createdPosts[3].id,
      authorId: karina.id,
      content: "겨울 분위기 최고 ❄️🖤",
      createdAt: hoursAgo(8),
    },
  });

  await prisma.comment.create({
    data: {
      postId: createdPosts[4].id, // Wonyoung Bvlgari Milan Reel
      authorId: jennie.id,
      content: "Milan suits you so well ✨🤍",
      createdAt: hoursAgo(10),
    },
  });
  await prisma.comment.create({
    data: {
      postId: createdPosts[6].id, // Karina CHANEL Beauty Reel
      authorId: wonyoung.id,
      content: "언니 분위기 진짜 레전드 🖤✨",
      createdAt: hoursAgo(16),
    },
  });

  await prisma.commentLike.createMany({
    data: [
      { userId: wonyoung.id, commentId: c1.id },
      { userId: jennie.id, commentId: cJennie.id },
    ],
  });

  // 6. Active 24h Stories for all 3 creators (real official photos!)
  await prisma.story.createMany({
    data: [
      {
        authorId: jennie.id,
        mediaUrl: "/uploads/seed/posts/jennie-2a.jpg",
        mediaType: MediaType.IMAGE,
        caption: "추워서삐졌다 ❄️",
        expiresAt: hoursFromNow(22),
        createdAt: hoursAgo(2),
      },
      {
        authorId: wonyoung.id,
        mediaUrl: "/uploads/seed/posts/wonyoung-3a.jpg",
        mediaType: MediaType.IMAGE,
        caption: "👑✨🤍",
        expiresAt: hoursFromNow(20),
        createdAt: hoursAgo(4),
      },
      {
        authorId: karina.id,
        mediaUrl: "/uploads/seed/posts/karina-1a.jpg",
        mediaType: MediaType.IMAGE,
        caption: "Winter in Paris 🎱✨",
        expiresAt: hoursFromNow(18),
        createdAt: hoursAgo(6),
      },
    ],
  });

  // 7. Direct Message Conversations (Jennie <-> Wonyoung, Jennie <-> Karina)
  const convWonyoung = await prisma.conversation.create({
    data: {
      isGroup: false,
      updatedAt: hoursAgo(1),
      participants: {
        create: [
          { userId: jennie.id, lastReadAt: hoursAgo(0.5) },
          { userId: wonyoung.id, lastReadAt: hoursAgo(1) },
        ],
      },
      messages: {
        create: [
          {
            senderId: wonyoung.id,
            content: "언니 오늘 날씨 진짜 추워요 ❄️🎀",
            messageType: MessageType.TEXT,
            createdAt: hoursAgo(1.5),
          },
          {
            senderId: jennie.id,
            content: "따뜻하게 입고 다녀 원영아 🤍",
            messageType: MessageType.TEXT,
            createdAt: hoursAgo(1),
          },
        ],
      },
    },
  });

  const convKarina = await prisma.conversation.create({
    data: {
      isGroup: false,
      updatedAt: hoursAgo(3),
      participants: {
        create: [
          { userId: jennie.id, lastReadAt: hoursAgo(2) },
          { userId: karina.id, lastReadAt: hoursAgo(3) },
        ],
      },
      messages: {
        create: [
          {
            senderId: karina.id,
            content: "파리 사진 올려봤어요! 해피홀리데이 ✨",
            messageType: MessageType.TEXT,
            createdAt: hoursAgo(3.5),
          },
          {
            senderId: jennie.id,
            content: "사진 너무 예쁘다 🖤",
            messageType: MessageType.TEXT,
            createdAt: hoursAgo(3),
          },
        ],
      },
    },
  });

  void convWonyoung;
  void convKarina;

  // 8. Notifications for Jennie (primary account)
  await prisma.notification.createMany({
    data: [
      {
        recipientId: jennie.id,
        actorId: wonyoung.id,
        type: NotificationType.COMMENT,
        postId: createdPosts[3].id,
        commentId: cJennie.id,
        isRead: false,
        createdAt: hoursAgo(2),
      },
      {
        recipientId: jennie.id,
        actorId: karina.id,
        type: NotificationType.LIKE,
        postId: createdPosts[3].id,
        isRead: false,
        createdAt: hoursAgo(4),
      },
      {
        recipientId: jennie.id,
        actorId: wonyoung.id,
        type: NotificationType.FOLLOW,
        isRead: true,
        createdAt: hoursAgo(20),
      },
      {
        recipientId: jennie.id,
        actorId: karina.id,
        type: NotificationType.FOLLOW,
        isRead: true,
        createdAt: hoursAgo(30),
      },
    ],
  });

  // 9. Search history for Jennie
  await prisma.searchHistory.createMany({
    data: [
      { userId: jennie.id, query: "for_everyoung10", targetId: wonyoung.id, type: "user", createdAt: hoursAgo(1) },
      { userId: jennie.id, query: "katarinabluu", targetId: karina.id, type: "user", createdAt: hoursAgo(3) },
      { userId: jennie.id, query: "boucheron", type: "hashtag", createdAt: hoursAgo(5) },
    ],
  });

  console.log("Seed complete! 3 official creators (jennierubyjane, for_everyoung10, katarinabluu), 17 photo/carousel posts & 10 real Reels loaded.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
