import { getMessages, type Locale } from "@/i18n";

export function formatRelativeTime(
  dateInput: string | Date,
  locale: Locale = "zh-CN"
): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  const units = getMessages(locale).time;

  const sep = locale === "zh-CN" || locale === "zh-TW" ? " " : "";
  if (diffSec < 60) return `${diffSec}${sep}${units.s}`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}${sep}${units.m}`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}${sep}${units.h}`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}${sep}${units.d}`;
  const diffWeek = Math.floor(diffDay / 7);
  if (diffWeek < 52) return `${diffWeek}${sep}${units.w}`;
  return `${Math.floor(diffDay / 365)}${sep}${units.y}`;
}

export function formatCount(count: number, locale: Locale = "zh-CN"): string {
  if (locale === "zh-CN") {
    if (count >= 100_000_000) return `${(count / 100_000_000).toFixed(1).replace(/\.0$/, "")}亿`;
    if (count >= 10_000) return `${(count / 10_000).toFixed(1).replace(/\.0$/, "")}万`;
    return count.toLocaleString("zh-CN");
  }
  if (locale === "zh-TW") {
    if (count >= 100_000_000) return `${(count / 100_000_000).toFixed(1).replace(/\.0$/, "")}億`;
    if (count >= 10_000) return `${(count / 10_000).toFixed(1).replace(/\.0$/, "")}萬`;
    return count.toLocaleString("zh-TW");
  }
  if (locale === "ja") {
    if (count >= 10_000) return `${(count / 10_000).toFixed(1).replace(/\.0$/, "")}万`;
    return count.toLocaleString("ja-JP");
  }
  if (locale === "ko") {
    if (count >= 10_000) return `${(count / 10_000).toFixed(1).replace(/\.0$/, "")}만`;
    return count.toLocaleString("ko-KR");
  }
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (count >= 10_000) {
    return `${(count / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return count.toLocaleString("en-US");
}

export function truncateAtWord(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  const slice = text.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(" ");
  if (lastSpace > Math.floor(maxLen * 0.5)) {
    return slice.slice(0, lastSpace);
  }
  return slice;
}

export function extractHashtags(text: string | null | undefined): string[] {
  if (!text) return [];
  const matches = text.match(/#([a-zA-Z0-9_\u4e00-\u9fa5]+)/g);
  if (!matches) return [];
  return Array.from(new Set(matches.map((tag) => tag.slice(1).toLowerCase())));
}

export const IG_FILTERS: { name: string; label: string; css: string }[] = [
  { name: "normal", label: "Original", css: "none" },
  { name: "clarendon", label: "Clarendon", css: "contrast(1.2) saturate(1.35)" },
  { name: "gingham", label: "Gingham", css: "brightness(1.05) hue-rotate(-10deg) saturate(0.85)" },
  { name: "moon", label: "Moon", css: "grayscale(1) contrast(1.1) brightness(1.1)" },
  { name: "lark", label: "Lark", css: "contrast(0.9) brightness(1.08) saturate(1.15)" },
  { name: "reyes", label: "Reyes", css: "sepia(0.22) brightness(1.1) contrast(0.85) saturate(0.75)" },
  { name: "juno", label: "Juno", css: "contrast(1.15) saturate(1.4) sepia(0.08)" },
  { name: "slumber", label: "Slumber", css: "saturate(0.66) brightness(1.05) sepia(0.15)" },
  { name: "aden", label: "Aden", css: "hue-rotate(-20deg) contrast(0.9) saturate(0.85) brightness(1.15)" },
];
