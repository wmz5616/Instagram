import fs from "fs/promises";
import path from "path";
import sharp from "sharp";

const ROOT = process.cwd();
const SEED_DIR = path.join(ROOT, "public", "uploads", "seed");

const AVATARS = [
  { file: "avatar-alex.jpg", url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&q=80", colors: ["#1e3a8a", "#3b82f6"], initials: "AC" },
  { file: "avatar-maya.jpg", url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&h=300&fit=crop&q=80", colors: ["#9d174d", "#f472b6"], initials: "ML" },
  { file: "avatar-kenji.jpg", url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&h=300&fit=crop&q=80", colors: ["#0f172a", "#475569"], initials: "KS" },
  { file: "avatar-sofia.jpg", url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop&q=80", colors: ["#7c2d12", "#fb923c"], initials: "SR" },
  { file: "avatar-liam.jpg", url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&h=300&fit=crop&q=80", colors: ["#064e3b", "#34d399"], initials: "LW" },
  { file: "avatar-chloe.jpg", url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&h=300&fit=crop&q=80", colors: ["#581c87", "#c084fc"], initials: "CV" },
  { file: "avatar-mateo.jpg", url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&h=300&fit=crop&q=80", colors: ["#1e293b", "#38bdf8"], initials: "MG" },
  { file: "avatar-hana.jpg", url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&h=300&fit=crop&q=80", colors: ["#881337", "#fb7185"], initials: "HY" },
  { file: "avatar-noah.jpg", url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&h=300&fit=crop&q=80", colors: ["#312e81", "#818cf8"], initials: "NB" },
  { file: "avatar-elena.jpg", url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=300&h=300&fit=crop&q=80", colors: ["#134e4a", "#2dd4bf"], initials: "EK" },
  { file: "avatar-omar.jpg", url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop&q=80", colors: ["#713f12", "#facc15"], initials: "OF" },
  { file: "avatar-zoe.jpg", url: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=300&h=300&fit=crop&q=80", colors: ["#4c1d95", "#a78bfa"], initials: "ZP" },
];

const PHOTOS = [
  { file: "post-tokyo-night.jpg", url: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1080&h=1080&fit=crop&q=82", w: 1080, h: 1080, colors: ["#0f172a", "#db2777", "#38bdf8"], title: "Tokyo Midnight" },
  { file: "post-tokyo-alley.jpg", url: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1080&h=1080&fit=crop&q=82", w: 1080, h: 1080, colors: ["#1e1b4b", "#f43f5e", "#f59e0b"], title: "Shinjuku Neon" },
  { file: "post-kyoto-temple.jpg", url: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1080&h=1350&fit=crop&q=82", w: 1080, h: 1350, colors: ["#7f1d1d", "#ea580c", "#fde68a"], title: "Kyoto Autumn" },
  { file: "post-coffee-latte.jpg", url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1080&h=1080&fit=crop&q=82", w: 1080, h: 1080, colors: ["#451a03", "#b45309", "#fef3c7"], title: "Morning Espresso" },
  { file: "post-coffee-pour.jpg", url: "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=1080&h=1080&fit=crop&q=82", w: 1080, h: 1080, colors: ["#292524", "#78350f", "#d6d3d1"], title: "V60 Pour Over" },
  { file: "post-arch-minimal.jpg", url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1080&h=1350&fit=crop&q=82", w: 1080, h: 1350, colors: ["#e2e8f0", "#94a3b8", "#334155"], title: "Nordic Interior" },
  { file: "post-arch-concrete.jpg", url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1080&h=1350&fit=crop&q=82", w: 1080, h: 1350, colors: ["#0f172a", "#475569", "#bae6fd"], title: "Glass Geometry" },
  { file: "post-iceland-fjord.jpg", url: "https://images.unsplash.com/photo-1504829857797-ddff29c27927?w=1080&h=1080&fit=crop&q=82", w: 1080, h: 1080, colors: ["#0c4a6e", "#0284c7", "#e0f2fe"], title: "Iceland Dawn" },
  { file: "post-iceland-glacier.jpg", url: "https://images.unsplash.com/photo-1476610182048-b716b8518aae?w=1080&h=1080&fit=crop&q=82", w: 1080, h: 1080, colors: ["#164e63", "#06b6d4", "#cffafe"], title: "Glacier Lagoon" },
  { file: "post-food-ramen.jpg", url: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=1080&h=1080&fit=crop&q=82", w: 1080, h: 1080, colors: ["#7c2d12", "#f97316", "#fed7aa"], title: "Tonkotsu Ramen" },
  { file: "post-food-pastry.jpg", url: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1080&h=1080&fit=crop&q=82", w: 1080, h: 1080, colors: ["#78350f", "#d97706", "#fef3c7"], title: "Artisan Croissant" },
  { file: "post-ocean-sunset.jpg", url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1080&h=1350&fit=crop&q=82", w: 1080, h: 1350, colors: ["#c2410c", "#fb7185", "#fde047"], title: "Golden Coast" },
  { file: "post-mountain-alps.jpg", url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1080&h=1080&fit=crop&q=82", w: 1080, h: 1080, colors: ["#1e3a8a", "#64748b", "#f8fafc"], title: "Swiss Peaks" },
  { file: "post-setup-desk.jpg", url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1080&h=1080&fit=crop&q=82", w: 1080, h: 1080, colors: ["#18181b", "#3f3f46", "#a1a1aa"], title: "Creator Desk" },
  { file: "post-street-paris.jpg", url: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1080&h=1350&fit=crop&q=82", w: 1080, h: 1350, colors: ["#334155", "#94a3b8", "#f1f5f9"], title: "Paris Morning" },
  { file: "post-fashion-studio.jpg", url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1080&h=1350&fit=crop&q=82", w: 1080, h: 1350, colors: ["#831843", "#ec4899", "#fbcfe8"], title: "Studio Editorial" },
  { file: "post-camera-film.jpg", url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=1080&h=1080&fit=crop&q=82", w: 1080, h: 1080, colors: ["#1c1917", "#57534e", "#e7e5e4"], title: "35mm Analog" },
  { file: "post-forest-mist.jpg", url: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1080&h=1350&fit=crop&q=82", w: 1080, h: 1350, colors: ["#052e16", "#15803d", "#bbf7d0"], title: "Misty Pines" },
  { file: "post-shanghai-skyline.jpg", url: "https://images.unsplash.com/photo-1538428494232-9c0d8a3ab403?w=1080&h=1080&fit=crop&q=82", w: 1080, h: 1080, colors: ["#0f172a", "#6366f1", "#f43f5e"], title: "Shanghai Dusk" },
  { file: "post-santorini-blue.jpg", url: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=1080&h=1350&fit=crop&q=82", w: 1080, h: 1350, colors: ["#0369a1", "#38bdf8", "#f8fafc"], title: "Aegean Blue" },
  { file: "post-vinyl-music.jpg", url: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1080&h=1080&fit=crop&q=82", w: 1080, h: 1080, colors: ["#3b0764", "#9333ea", "#f5d0fe"], title: "Late Night Vinyl" },
  { file: "post-desert-dunes.jpg", url: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=1080&h=1080&fit=crop&q=82", w: 1080, h: 1080, colors: ["#9a3412", "#f97316", "#ffedd5"], title: "Sahara Dunes" },
  { file: "post-seoul-cafe.jpg", url: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1080&h=1080&fit=crop&q=82", w: 1080, h: 1080, colors: ["#44403c", "#a8a29e", "#f5f5f4"], title: "Seongsu Cafe" },
  { file: "post-cat-sunlight.jpg", url: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=1080&h=1080&fit=crop&q=82", w: 1080, h: 1080, colors: ["#713f12", "#eab308", "#fef9c3"], title: "Afternoon Nap" },
  { file: "story-1.jpg", url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=720&h=1280&fit=crop&q=80", w: 720, h: 1280, colors: ["#0f172a", "#0ea5e9", "#f8fafc"], title: "Yosemite Light" },
  { file: "story-2.jpg", url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=720&h=1280&fit=crop&q=80", w: 720, h: 1280, colors: ["#7c2d12", "#f59e0b", "#fef3c7"], title: "Brunch Club" },
  { file: "story-3.jpg", url: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=720&h=1280&fit=crop&q=80", w: 720, h: 1280, colors: ["#1e1b4b", "#6366f1", "#e0e7ff"], title: "Starry Ridge" },
  { file: "story-4.jpg", url: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=720&h=1280&fit=crop&q=80", w: 720, h: 1280, colors: ["#172554", "#3b82f6", "#dbeafe"], title: "City Skyline" },
  { file: "story-5.jpg", url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=720&h=1280&fit=crop&q=80", w: 720, h: 1280, colors: ["#064e3b", "#10b981", "#d1fae5"], title: "Lake Escape" },
  { file: "story-6.jpg", url: "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=720&h=1280&fit=crop&q=80", w: 720, h: 1280, colors: ["#701a75", "#e879f9", "#fae8ff"], title: "Studio Vibes" },
];

const REELS = [
  {
    file: "reel-ocean.mp4",
    poster: "reel-ocean-poster.jpg",
    url: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    posterUrl: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=720&h=1280&fit=crop&q=80",
    colors: ["#831843", "#f43f5e", "#fde047"],
    title: "Spring Bloom",
  },
  {
    file: "reel-nature.mp4",
    poster: "reel-nature-poster.jpg",
    url: "https://www.w3schools.com/html/mov_bbb.mp4",
    posterUrl: "https://images.unsplash.com/photo-1501854155220-3d7174d44d87?w=720&h=1280&fit=crop&q=80",
    colors: ["#1e1b4b", "#f97316", "#facc15"],
    title: "Golden Horizon",
  },
  {
    file: "reel-drive.mp4",
    poster: "reel-drive-poster.jpg",
    url: "https://media.w3.org/2010/05/bunny/trailer.mp4",
    posterUrl: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=720&h=1280&fit=crop&q=80",
    colors: ["#0f172a", "#06b6d4", "#a5f3fc"],
    title: "Coastal Drive",
  },
  {
    file: "reel-escape.mp4",
    poster: "reel-escape-poster.jpg",
    url: "https://media.w3.org/2010/05/sintel/trailer.mp4",
    posterUrl: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=720&h=1280&fit=crop&q=80",
    colors: ["#064e3b", "#14b8a6", "#ccfbf1"],
    title: "Mountain Escape",
  },
];

async function fetchWithTimeout(url, timeoutMs = 9000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "Mozilla/5.0 InstagramCloneSeed/1.0" },
    });
    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return null;
  } finally {
    clearTimeout(id);
  }
}

async function generateFallbackAvatar(targetPath, colors, initials) {
  const svg = `<svg width="300" height="300" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${colors[0]}"/>
        <stop offset="100%" stop-color="${colors[1]}"/>
      </linearGradient>
    </defs>
    <rect width="300" height="300" fill="url(#g)"/>
    <circle cx="150" cy="115" r="46" fill="rgba(255,255,255,0.22)"/>
    <ellipse cx="150" cy="245" rx="85" ry="62" fill="rgba(255,255,255,0.18)"/>
    <text x="150" y="172" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="78" font-weight="700" opacity="0.95">${initials}</text>
  </svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toFile(targetPath);
}

async function generateFallbackPhoto(targetPath, w, h, colors, title) {
  const svg = `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${colors[0]}"/>
        <stop offset="52%" stop-color="${colors[1]}"/>
        <stop offset="100%" stop-color="${colors[2]}"/>
      </linearGradient>
      <radialGradient id="glow1" cx="28%" cy="32%" r="48%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="glow2" cx="76%" cy="74%" r="42%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#bg)"/>
    <rect width="${w}" height="${h}" fill="url(#glow1)"/>
    <rect width="${w}" height="${h}" fill="url(#glow2)"/>
    <circle cx="${Math.round(w * 0.72)}" cy="${Math.round(h * 0.28)}" r="${Math.round(w * 0.18)}" fill="rgba(255,255,255,0.12)"/>
    <path d="M0 ${Math.round(h * 0.72)} Q ${Math.round(w * 0.35)} ${Math.round(h * 0.56)} ${Math.round(w * 0.62)} ${Math.round(h * 0.7)} T ${w} ${Math.round(h * 0.64)} L ${w} ${h} L 0 ${h} Z" fill="rgba(0,0,0,0.22)"/>
    <text x="${Math.round(w * 0.08)}" y="${Math.round(h * 0.88)}" fill="rgba(255,255,255,0.92)" font-family="Helvetica, Arial, sans-serif" font-size="${Math.round(w * 0.055)}" font-weight="600">${title}</text>
  </svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 86 }).toFile(targetPath);
}

async function fileExistsNonEmpty(p) {
  try {
    const st = await fs.stat(p);
    return st.size > 1000;
  } catch {
    return false;
  }
}

export async function ensureSeedMedia() {
  await fs.mkdir(path.join(SEED_DIR, "avatars"), { recursive: true });
  await fs.mkdir(path.join(SEED_DIR, "posts"), { recursive: true });
  await fs.mkdir(path.join(SEED_DIR, "reels"), { recursive: true });

  console.log("Preparing local seed media in public/uploads/seed/...");

  let downloaded = 0;
  let generated = 0;

  // Avatars
  await Promise.all(
    AVATARS.map(async (item) => {
      const target = path.join(SEED_DIR, "avatars", item.file);
      if (await fileExistsNonEmpty(target)) return;
      const buf = await fetchWithTimeout(item.url, 8000);
      if (buf && buf.length > 2000) {
        await fs.writeFile(target, buf);
        downloaded++;
      } else {
        await generateFallbackAvatar(target, item.colors, item.initials);
        generated++;
      }
    })
  );

  // Photos & Stories
  for (let i = 0; i < PHOTOS.length; i += 6) {
    const batch = PHOTOS.slice(i, i + 6);
    await Promise.all(
      batch.map(async (item) => {
        const target = path.join(SEED_DIR, "posts", item.file);
        if (await fileExistsNonEmpty(target)) return;
        const buf = await fetchWithTimeout(item.url, 9000);
        if (buf && buf.length > 4000) {
          await fs.writeFile(target, buf);
          downloaded++;
        } else {
          await generateFallbackPhoto(target, item.w, item.h, item.colors, item.title);
          generated++;
        }
      })
    );
  }

  // Reels posters + MP4 clips
  const availableVideos = {};
  await Promise.all(
    REELS.map(async (item) => {
      const posterTarget = path.join(SEED_DIR, "reels", item.poster);
      if (!(await fileExistsNonEmpty(posterTarget))) {
        const pBuf = await fetchWithTimeout(item.posterUrl, 9000);
        if (pBuf && pBuf.length > 4000) {
          await fs.writeFile(posterTarget, pBuf);
          downloaded++;
        } else {
          await generateFallbackPhoto(posterTarget, 720, 1280, item.colors, item.title);
          generated++;
        }
      }

      const videoTarget = path.join(SEED_DIR, "reels", item.file);
      if (await fileExistsNonEmpty(videoTarget)) {
        availableVideos[item.file] = true;
        return;
      }
      const vBuf = await fetchWithTimeout(item.url, 14000);
      if (vBuf && vBuf.length > 20000) {
        await fs.writeFile(videoTarget, vBuf);
        availableVideos[item.file] = true;
        downloaded++;
      } else {
        availableVideos[item.file] = false;
      }
    })
  );

  // Guarantee every Reel has a real playable local MP4 even if one mirror is slow
  const fallbackMp4 = path.join(SEED_DIR, "reels", "reel-ocean.mp4");
  if (await fileExistsNonEmpty(fallbackMp4)) {
    for (const item of REELS) {
      if (!availableVideos[item.file]) {
        const target = path.join(SEED_DIR, "reels", item.file);
        await fs.copyFile(fallbackMp4, target);
        availableVideos[item.file] = true;
      }
    }
  }

  console.log(`Seed media ready! Downloaded: ${downloaded}, Generated fallback: ${generated}`);
  return availableVideos;
}

if (process.argv[1]?.endsWith("generate-seed-media.mjs")) {
  ensureSeedMedia().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
