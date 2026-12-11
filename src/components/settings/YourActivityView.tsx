"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import {
  SettingsBackChevronIcon,
  SettingsRightChevronIcon,
  SettingsArchiveIcon,
  SettingsAccountToolsIcon,
} from "@/components/icons/SettingsIcons";
import { HeartIcon, CreatePostGridIcon, SearchIcon } from "@/components/icons/InstagramIcons";

interface ActivityData {
  account: {
    id: string;
    username: string;
    fullName: string;
    email: string;
    bio: string | null;
    website: string | null;
    isPrivate: boolean;
    isVerified: boolean;
    themePreference: string;
    languagePreference: string;
    createdAt: string;
    updatedAt: string;
  } | null;
  posts: Array<{
    id: string;
    type: string;
    caption: string | null;
    createdAt: string;
    likeCount: number;
    commentCount: number;
    thumbnailUrl: string;
    mediaType: "IMAGE" | "VIDEO";
  }>;
  likes: Array<{
    id: string;
    postId: string;
    createdAt: string;
    authorUsername: string;
    caption: string | null;
    thumbnailUrl: string;
    mediaType: "IMAGE" | "VIDEO";
  }>;
  comments: Array<{
    id: string;
    postId: string;
    content: string;
    createdAt: string;
    postAuthorUsername: string;
    thumbnailUrl: string;
  }>;
  searches: Array<{
    id: string;
    query: string;
    createdAt: string;
  }>;
}

type ActivitySubView = null | "media" | "interactions" | "history" | "download";

export function YourActivityView({
  onPatchSettings,
  lastDataExportAt,
}: {
  onPatchSettings: (patch: Record<string, unknown>) => Promise<void>;
  lastDataExportAt?: string;
}) {
  const { t, locale } = useApp();
  const g = t.settings.generic;
  const m = t.settings.menu;

  const [subView, setSubView] = useState<ActivitySubView>(null);
  const [interactionTab, setInteractionTab] = useState<"likes" | "comments">("likes");
  const [data, setData] = useState<ActivityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloadNotice, setDownloadNotice] = useState(false);

  const loadActivity = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users/activity", { cache: "no-store" });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadActivity();
  }, [loadActivity]);

  const handleUnlike = async (postId: string) => {
    setData((prev) =>
      prev ? { ...prev, likes: prev.likes.filter((l) => l.postId !== postId) } : prev
    );
    await fetch(`/api/users/activity?type=like&postId=${encodeURIComponent(postId)}`, {
      method: "DELETE",
    });
  };

  const handleDeleteComment = async (commentId: string) => {
    setData((prev) =>
      prev ? { ...prev, comments: prev.comments.filter((c) => c.id !== commentId) } : prev
    );
    await fetch(`/api/users/activity?type=comment&commentId=${encodeURIComponent(commentId)}`, {
      method: "DELETE",
    });
  };

  const handleClearSearch = async (id?: string) => {
    setData((prev) =>
      prev
        ? {
            ...prev,
            searches: id ? prev.searches.filter((s) => s.id !== id) : [],
          }
        : prev
    );
    const qs = id ? `type=search&id=${encodeURIComponent(id)}` : "type=search";
    await fetch(`/api/users/activity?${qs}`, { method: "DELETE" });
  };

  const handleDeletePost = async (postId: string) => {
    setData((prev) =>
      prev ? { ...prev, posts: prev.posts.filter((p) => p.id !== postId) } : prev
    );
    await fetch(`/api/posts/${encodeURIComponent(postId)}`, { method: "DELETE" });
  };

  const handleDownloadJson = async () => {
    if (!data) return;
    const exportedAt = new Date().toISOString();
    const blob = new Blob([JSON.stringify({ exportedAt, ...data }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `instagram-${data.account?.username || "account"}-activity.json`;
    a.click();
    URL.revokeObjectURL(url);
    await onPatchSettings({ lastDataExportAt: exportedAt });
    setDownloadNotice(true);
    setTimeout(() => setDownloadNotice(false), 3000);
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString(locale, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return iso.slice(0, 10);
    }
  };

  const renderBackHeader = (title: string) => (
    <div className="flex items-center gap-3 mb-6">
      <button
        type="button"
        onClick={() => setSubView(null)}
        aria-label={t.more.back}
        className="p-1 -ml-1.5 rounded-full hover:bg-[var(--ig-hover-bg)] text-[var(--ig-primary-text)] cursor-pointer"
      >
        <SettingsBackChevronIcon size={22} />
      </button>
      <h2 className="text-[20px] font-bold leading-[24px]">{title}</h2>
    </div>
  );

  // Main Hub
  if (subView === null) {
    const rows: Array<{
      id: Exclude<ActivitySubView, null>;
      title: string;
      desc: string;
      badge?: string;
      icon: React.ReactNode;
    }> = [
      {
        id: "media",
        title: g.activityPhotosAndVideos,
        desc: g.activityPhotosAndVideosDesc,
        badge: data ? String(data.posts.length) : undefined,
        icon: <CreatePostGridIcon size={22} />,
      },
      {
        id: "interactions",
        title: g.activityInteractions,
        desc: g.activityInteractionsDesc,
        badge: data ? String(data.likes.length + data.comments.length) : undefined,
        icon: <HeartIcon size={22} />,
      },
      {
        id: "history",
        title: g.activityAccountHistory,
        desc: g.activityAccountHistoryDesc,
        icon: <SettingsAccountToolsIcon size={22} />,
      },
      {
        id: "download",
        title: g.activityDownloadInfo,
        desc: g.activityDownloadInfoDesc,
        icon: <SettingsArchiveIcon size={22} />,
      },
    ];

    return (
      <div className="w-full max-w-[610px] space-y-6">
        <h2 className="hidden lg:block text-[21px] font-bold leading-[25px]">{m.yourActivity}</h2>
        <div className="text-center px-4 py-3 space-y-2">
          <h3 className="text-[20px] font-bold leading-[25px]">{g.activityHeadline}</h3>
          <p className="text-[14px] leading-[19px] text-[var(--ig-secondary-text)]">
            {g.activitySubhead}
          </p>
        </div>

        <div className="rounded-[20px] border border-[var(--ig-separator)] overflow-hidden divide-y divide-[var(--ig-separator)]/40">
          {rows.map((row) => (
            <button
              key={row.id}
              type="button"
              onClick={() => setSubView(row.id)}
              className="flex items-center justify-between gap-4 w-full px-5 py-4 text-left hover:bg-[var(--ig-hover-bg)] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-4 min-w-0">
                <span className="shrink-0 text-[var(--ig-primary-text)]">{row.icon}</span>
                <div className="min-w-0">
                  <div className="text-[15px] font-medium text-[var(--ig-primary-text)]">
                    {row.title}
                  </div>
                  <div className="text-[13px] leading-[17px] text-[var(--ig-secondary-text)] mt-0.5">
                    {row.desc}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {row.badge && (
                  <span className="text-[13px] text-[var(--ig-secondary-text)]">{row.badge}</span>
                )}
                <SettingsRightChevronIcon size={16} className="text-[var(--ig-secondary-text)]" />
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Sub-view 1: Photos and Videos
  if (subView === "media") {
    return (
      <div className="w-full max-w-[610px]">
        {renderBackHeader(g.activityPhotosAndVideos)}
        {loading ? (
          <div className="grid grid-cols-3 gap-1">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="aspect-square ig-skeleton" />
            ))}
          </div>
        ) : !data || data.posts.length === 0 ? (
          <div className="py-16 text-center text-[14px] text-[var(--ig-secondary-text)]">
            {g.activityNoItems}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1.5">
            {data.posts.map((p) => (
              <div
                key={p.id}
                className="group relative aspect-square bg-[var(--ig-secondary-bg)] overflow-hidden rounded-[4px]"
              >
                <Link href={`/p/${p.id}`} className="block w-full h-full">
                  {p.mediaType === "VIDEO" && !p.thumbnailUrl.endsWith(".jpg") && !p.thumbnailUrl.endsWith(".png") && !p.thumbnailUrl.endsWith(".webp") ? (
                    <video src={p.thumbnailUrl} muted className="w-full h-full object-cover" />
                  ) : (
                    <img
                      src={p.thumbnailUrl}
                      alt={p.caption || ""}
                      className="w-full h-full object-cover"
                    />
                  )}
                </Link>
                <button
                  type="button"
                  onClick={() => handleDeletePost(p.id)}
                  className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded bg-black/70 text-white text-[11px] font-medium opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                >
                  {t.feed.delete}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Sub-view 2: Interactions (Likes + Comments)
  if (subView === "interactions") {
    return (
      <div className="w-full max-w-[610px]">
        {renderBackHeader(g.activityInteractions)}
        <div className="grid grid-cols-2 border-b border-[var(--ig-separator)] mb-5">
          {(["likes", "comments"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setInteractionTab(tab)}
              className={`h-[42px] text-[14px] font-semibold border-b-2 transition-colors cursor-pointer ${
                interactionTab === tab
                  ? "border-[var(--ig-primary-text)] text-[var(--ig-primary-text)]"
                  : "border-transparent text-[var(--ig-secondary-text)]"
              }`}
            >
              {tab === "likes"
                ? `${g.activityLikesTab} (${data?.likes.length ?? 0})`
                : `${g.activityCommentsTab} (${data?.comments.length ?? 0})`}
            </button>
          ))}
        </div>

        {interactionTab === "likes" ? (
          !data || data.likes.length === 0 ? (
            <div className="py-16 text-center text-[14px] text-[var(--ig-secondary-text)]">
              {g.activityNoItems}
            </div>
          ) : (
            <div className="space-y-2">
              {data.likes.map((like) => (
                <div
                  key={like.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-[14px] border border-[var(--ig-separator)]"
                >
                  <Link href={`/p/${like.postId}`} className="flex items-center gap-3 min-w-0 flex-1">
                    <img
                      src={like.thumbnailUrl}
                      alt=""
                      className="w-12 h-12 rounded-[8px] object-cover shrink-0 bg-[var(--ig-secondary-bg)]"
                    />
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold truncate">@{like.authorUsername}</div>
                      <div className="text-[12px] text-[var(--ig-secondary-text)] truncate">
                        {like.caption || formatDate(like.createdAt)}
                      </div>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleUnlike(like.postId)}
                    className="px-3.5 h-[32px] rounded-[8px] bg-[var(--ig-secondary-button)] hover:bg-[var(--ig-secondary-button-hover)] text-[13px] font-semibold shrink-0 cursor-pointer"
                  >
                    {g.activityUnlike}
                  </button>
                </div>
              ))}
            </div>
          )
        ) : !data || data.comments.length === 0 ? (
          <div className="py-16 text-center text-[14px] text-[var(--ig-secondary-text)]">
            {g.activityNoItems}
          </div>
        ) : (
          <div className="space-y-2">
            {data.comments.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 p-3 rounded-[14px] border border-[var(--ig-separator)]"
              >
                <Link href={`/p/${c.postId}`} className="flex items-center gap-3 min-w-0 flex-1">
                  <img
                    src={c.thumbnailUrl}
                    alt=""
                    className="w-12 h-12 rounded-[8px] object-cover shrink-0 bg-[var(--ig-secondary-bg)]"
                  />
                  <div className="min-w-0">
                    <div className="text-[14px] text-[var(--ig-primary-text)] truncate">{c.content}</div>
                    <div className="text-[12px] text-[var(--ig-secondary-text)]">
                      @{c.postAuthorUsername} · {formatDate(c.createdAt)}
                    </div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => handleDeleteComment(c.id)}
                  className="px-3.5 h-[32px] rounded-[8px] bg-[var(--ig-secondary-button)] hover:bg-[var(--ig-secondary-button-hover)] text-[13px] font-semibold text-[var(--ig-destructive)] shrink-0 cursor-pointer"
                >
                  {t.feed.delete}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Sub-view 3: Account History
  if (subView === "history") {
    return (
      <div className="w-full max-w-[610px] space-y-5">
        {renderBackHeader(g.activityAccountHistory)}

        {data?.account && (
          <div className="rounded-[20px] border border-[var(--ig-separator)] divide-y divide-[var(--ig-separator)]/40">
            <div className="flex items-center justify-between px-5 py-4 text-[14px]">
              <span className="text-[var(--ig-secondary-text)]">{g.activityJoinedOn}</span>
              <span className="font-semibold">{formatDate(data.account.createdAt)}</span>
            </div>
            <div className="flex items-center justify-between px-5 py-4 text-[14px]">
              <span className="text-[var(--ig-secondary-text)]">{t.auth.username}</span>
              <span className="font-semibold">@{data.account.username}</span>
            </div>
            <div className="flex items-center justify-between px-5 py-4 text-[14px]">
              <span className="text-[var(--ig-secondary-text)]">{t.settings.menu.accountPrivacy}</span>
              <span className="font-semibold">
                {data.account.isPrivate ? t.settings.privacyPage.privateAccount : t.settings.generic.everyone}
              </span>
            </div>
          </div>
        )}

        <div className="rounded-[20px] border border-[var(--ig-separator)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-[15px] font-semibold">{g.activityRecentSearches}</div>
            {data && data.searches.length > 0 && (
              <button
                type="button"
                onClick={() => handleClearSearch()}
                className="text-[13px] font-semibold text-[var(--ig-link-text)] cursor-pointer"
              >
                {t.explore.clearAll}
              </button>
            )}
          </div>
          {!data || data.searches.length === 0 ? (
            <div className="py-4 text-[13px] text-[var(--ig-secondary-text)]">
              {t.explore.noRecentSearches}
            </div>
          ) : (
            <div className="space-y-1">
              {data.searches.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between py-2 px-2 rounded-[10px] hover:bg-[var(--ig-hover-bg)]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <SearchIcon size={15} className="text-[var(--ig-secondary-text)] shrink-0" />
                    <span className="text-[14px] truncate">{s.query}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleClearSearch(s.id)}
                    className="text-xs text-[var(--ig-secondary-text)] hover:text-[var(--ig-primary-text)] px-2 cursor-pointer"
                    aria-label={t.feed.delete}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Sub-view 4: Download Your Information
  return (
    <div className="w-full max-w-[610px] space-y-5">
      {renderBackHeader(g.activityDownloadInfo)}
      <div className="rounded-[20px] border border-[var(--ig-separator)] p-6 space-y-4">
        <p className="text-[14px] leading-[20px] text-[var(--ig-secondary-text)]">
          {g.activityDownloadInfoDesc}
        </p>
        {lastDataExportAt && (
          <p className="text-[12px] text-[var(--ig-secondary-text)]">
            {formatDate(lastDataExportAt)}
          </p>
        )}
        <button
          type="button"
          onClick={handleDownloadJson}
          className="px-6 h-[42px] rounded-[10px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white text-[14px] font-semibold cursor-pointer"
        >
          {g.activityDownloadBtn}
        </button>
        {downloadNotice && (
          <p className="text-[13px] text-emerald-500 font-medium">{g.activityDownloadedNotice}</p>
        )}
      </div>
    </div>
  );
}
