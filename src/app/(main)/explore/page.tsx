"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { fmt } from "@/i18n";
import { UserAvatar } from "@/components/common/UserAvatar";
import { LanguageSelect } from "@/components/common/LanguageSelect";
import {
  HeartIcon,
  CommentIcon,
  CarouselIcon,
  ReelsIcon,
  CloseIcon,
  SearchIcon,
  ChevronLeftIcon,
  VerifiedBadgeIcon,
} from "@/components/icons/InstagramIcons";
import { formatCount } from "@/lib/format";
import type { PostDTO } from "@/types/instagram";

interface SearchUser {
  id: string;
  username: string;
  fullName: string;
  avatarUrl: string;
  isVerified: boolean;
  isFollowing?: boolean;
}

interface SearchHashtag {
  id: string;
  name: string;
  postCount: number;
}

interface HistoryEntry {
  id: string;
  query: string;
  type: string;
  user: SearchUser | null;
}

function ExploreContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { openPostModal, feedVersion, user, t, locale } = useApp();

  const activeTag = searchParams.get("tag");
  const [posts, setPosts] = useState<PostDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchFocused, setSearchFocused] = useState(false);
  const [query, setQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchUsers, setSearchUsers] = useState<SearchUser[]>([]);
  const [searchTags, setSearchTags] = useState<SearchHashtag[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    setLoading(true);
    const url = activeTag
      ? `/api/explore?tag=${encodeURIComponent(activeTag)}`
      : "/api/explore";
    fetch(url, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        setPosts(data.posts || []);
      })
      .finally(() => setLoading(false));
  }, [activeTag, feedVersion]);

  useEffect(() => {
    if (!searchFocused || !user) return;
    fetch("/api/search/history")
      .then((r) => r.json())
      .then((data) => setHistory(data.history || []))
      .catch(() => {});
  }, [searchFocused, user]);

  useEffect(() => {
    if (!searchFocused) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setSearchUsers([]);
      setSearchTags([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchUsers(data.users || []);
          setSearchTags(data.hashtags || []);
        }
      } finally {
        setSearchLoading(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query, searchFocused]);

  const recordHistory = (q: string, type: "user" | "hashtag", targetId?: string) => {
    if (!user) return;
    fetch("/api/search/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: q, type, targetId }),
    }).catch(() => {});
  };

  const removeHistoryItem = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setHistory((prev) => prev.filter((h) => h.id !== id));
    await fetch(`/api/search/history?id=${encodeURIComponent(id)}`, { method: "DELETE" });
  };

  const clearAllHistory = async () => {
    setHistory([]);
    await fetch("/api/search/history", { method: "DELETE" });
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto px-0 md:px-6 pt-3 md:pt-6 pb-8 md:pb-20">
      {/* Centered 789x40 (44px mobile) Pill Search Bar */}
      <div className="w-full max-w-[789px] mx-auto px-4 md:px-0 mb-3 md:mb-6 flex items-center gap-3">
        {searchFocused && (
          <button
            type="button"
            onClick={() => {
              setSearchFocused(false);
              setQuery("");
            }}
            className="p-1.5 rounded-full hover:bg-[var(--ig-hover-bg)] shrink-0"
            aria-label={t.explore.backToExplore}
          >
            <ChevronLeftIcon size={22} />
          </button>
        )}

        <div className="relative flex-1 flex items-center">
          <span className="absolute left-4 text-[var(--ig-secondary-text)] pointer-events-none">
            <SearchIcon size={17} />
          </span>
          <input
            type="text"
            name="explore-search"
            value={query}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.explore.searchPlaceholder}
            className="w-full h-[44px] md:h-[40px] pl-11 pr-10 rounded-[25px] bg-[var(--ig-secondary-bg)] text-[15px] text-[var(--ig-primary-text)] placeholder:text-[var(--ig-secondary-text)] outline-none"
          />
          {(query || searchFocused) && (
            <button
              type="button"
              onClick={() => {
                if (query) setQuery("");
                else setSearchFocused(false);
              }}
              className="absolute right-3.5 w-4 h-4 rounded-full bg-[var(--ig-secondary-text)] text-[var(--ig-primary-bg)] flex items-center justify-center hover:opacity-80"
            >
              <CloseIcon size={10} />
            </button>
          )}
        </div>
      </div>

      {searchFocused ? (
        <div className="w-full max-w-[789px] mx-auto px-4 md:px-0 min-h-[68vh] flex flex-col justify-between">
          <div>
            {!query.trim() ? (
              <div>
                <div className="flex items-center justify-between py-2 mb-3">
                  <span className="text-[16px] font-bold">{t.explore.recent}</span>
                  {history.length > 0 && (
                    <button
                      type="button"
                      onClick={clearAllHistory}
                      className="text-[14px] font-semibold text-[var(--ig-link-text)] hover:text-[var(--ig-link-hover)]"
                    >
                      {t.explore.clearAll}
                    </button>
                  )}
                </div>

                {history.length === 0 ? (
                  <div className="py-20 text-center text-sm text-[var(--ig-secondary-text)]">
                    {t.explore.noRecentSearches}
                  </div>
                ) : (
                  <div className="space-y-1">
                    {history.map((item) => {
                      if (item.type === "hashtag") {
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setSearchFocused(false);
                              router.push(`/explore?tag=${encodeURIComponent(item.query)}`);
                            }}
                            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[var(--ig-hover-bg)] text-left"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-11 h-11 rounded-full border border-[var(--ig-separator)] flex items-center justify-center text-lg font-medium shrink-0">
                                #
                              </div>
                              <div className="min-w-0">
                                <div className="font-semibold text-sm truncate">#{item.query}</div>
                                <div className="text-xs text-[var(--ig-secondary-text)]">
                                  {t.explore.hashtag}
                                </div>
                              </div>
                            </div>
                            <span
                              onClick={(e) => removeHistoryItem(item.id, e)}
                              className="p-2 text-[var(--ig-secondary-text)] hover:text-[var(--ig-primary-text)]"
                            >
                              <CloseIcon size={14} />
                            </span>
                          </button>
                        );
                      }

                      const u = item.user;
                      return (
                        <Link
                          key={item.id}
                          href={`/${encodeURIComponent(u?.username || item.query)}`}
                          className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[var(--ig-hover-bg)]"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <UserAvatar
                              src={u?.avatarUrl || "/uploads/seed/avatars/jennie.jpg"}
                              alt={u?.username || item.query}
                              size={44}
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1 font-semibold text-sm truncate">
                                <span className="truncate">{u?.username || item.query}</span>
                                {u?.isVerified && <VerifiedBadgeIcon size={12} />}
                              </div>
                              {u?.fullName && (
                                <div className="text-sm text-[var(--ig-secondary-text)] truncate">
                                  {u.fullName}
                                </div>
                              )}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => removeHistoryItem(item.id, e)}
                            className="p-2 text-[var(--ig-secondary-text)] hover:text-[var(--ig-primary-text)]"
                          >
                            <CloseIcon size={14} />
                          </button>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : searchLoading ? (
              <div className="space-y-4 py-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full ig-skeleton" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 w-32 rounded ig-skeleton" />
                      <div className="h-3 w-24 rounded ig-skeleton" />
                    </div>
                  </div>
                ))}
              </div>
            ) : searchUsers.length === 0 && searchTags.length === 0 ? (
              <div className="py-20 text-center text-sm text-[var(--ig-secondary-text)]">
                {t.explore.noResults}
              </div>
            ) : (
              <div className="space-y-1">
                {searchTags.map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => {
                      recordHistory(tag.name, "hashtag");
                      setSearchFocused(false);
                      setQuery("");
                      router.push(`/explore?tag=${encodeURIComponent(tag.name)}`);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[var(--ig-hover-bg)] text-left"
                  >
                    <div className="w-11 h-11 rounded-full border border-[var(--ig-separator)] flex items-center justify-center text-lg font-medium shrink-0">
                      #
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate">#{tag.name}</div>
                      <div className="text-xs text-[var(--ig-secondary-text)]">
                        {fmt(t.explore.postCount, { count: formatCount(tag.postCount, locale) })}
                      </div>
                    </div>
                  </button>
                ))}

                {searchUsers.map((u) => (
                  <Link
                    key={u.id}
                    href={`/${encodeURIComponent(u.username)}`}
                    onClick={() => recordHistory(u.username, "user", u.id)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[var(--ig-hover-bg)]"
                  >
                    <UserAvatar src={u.avatarUrl} alt={u.username} size={44} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 font-semibold text-sm truncate">
                        <span className="truncate">{u.username}</span>
                        {u.isVerified && <VerifiedBadgeIcon size={12} />}
                      </div>
                      <div className="text-sm text-[var(--ig-secondary-text)] truncate">
                        {u.fullName}
                        {u.isFollowing ? ` · ${t.explore.followingTag}` : ""}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <footer className="pt-12 pb-4 text-center text-xs text-[var(--ig-tertiary-text)] flex flex-col items-center gap-2">
            <div className="flex flex-wrap justify-center gap-x-3 gap-y-1">
              {t.rightSidebar.footerLinks.map((item) => (
                <span key={item} className="hover:underline cursor-pointer">
                  {item}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-4">
              <LanguageSelect />
              <span>© 2026 Instagram from Meta</span>
            </div>
          </footer>
        </div>
      ) : (
        <div className="w-full max-w-[1410px] mx-auto">
          {activeTag && (
            <div className="flex items-center justify-between mb-4 px-1">
              <div>
                <h1 className="text-xl font-bold">#{activeTag}</h1>
                <p className="text-xs text-[var(--ig-secondary-text)]">
                  {fmt(t.explore.postCount, { count: formatCount(posts.length, locale) })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => router.push("/explore")}
                className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-lg bg-[var(--ig-secondary-bg)] hover:bg-[var(--ig-highlight-hover)]"
              >
                <CloseIcon size={12} />
                {t.explore.clearFilter}
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-3 lg:grid-cols-5 gap-[1px] rounded-[6px] overflow-hidden">
              {Array.from({ length: 15 }).map((_, i) => (
                <div key={i} className="aspect-[3/4] ig-skeleton" />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="py-20 text-center text-sm text-[var(--ig-secondary-text)]">
              {t.explore.noPosts}
            </div>
          ) : (
            <>
              {/* Mobile Official 3-Column Mosaic Grid (alternating 1:1 squares + 1:2 tall tiles, 1px gap, edge-to-edge) */}
              <div className="grid lg:hidden grid-cols-3 grid-flow-dense gap-[1px]">
                {posts.map((post, idx) => {
                  const media = post.media[0];
                  const thumb = media?.thumbnailUrl || media?.mediaUrl;
                  const block = Math.floor(idx / 5);
                  const pos = idx % 5;
                  // Even blocks: tall tile at pos 2 (right col); Odd blocks: tall tile at pos 0 (left col)
                  const isTall =
                    (block % 2 === 0 && pos === 2) ||
                    (block % 2 === 1 && pos === 0);

                  return (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() => openPostModal(post.id)}
                      className={`group relative overflow-hidden bg-[var(--ig-secondary-bg)] block w-full ${
                        isTall ? "row-span-2 h-full min-h-[258px]" : "aspect-square"
                      }`}
                    >
                      {media?.mediaType === "VIDEO" && !media.thumbnailUrl ? (
                        <video
                          src={media.mediaUrl}
                          muted
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img
                          src={thumb}
                          alt={post.caption || post.author.username}
                          className="w-full h-full object-cover"
                          style={{ filter: media?.filterCss || undefined }}
                        />
                      )}

                      {post.type === "REEL" ? (
                        <span className="absolute top-2 right-2 text-white drop-shadow">
                          <ReelsIcon size={18} active />
                        </span>
                      ) : post.media.length > 1 ? (
                        <span className="absolute top-2 right-2 text-white drop-shadow">
                          <CarouselIcon size={18} />
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {/* Desktop Official 5-Column 3:4 Portrait Grid */}
              <div className="hidden lg:grid lg:grid-cols-5 gap-[1px] rounded-[6px] overflow-hidden">
                {posts.map((post) => {
                  const media = post.media[0];
                  const thumb = media?.thumbnailUrl || media?.mediaUrl;

                  return (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() => openPostModal(post.id)}
                      className="group relative aspect-[3/4] overflow-hidden bg-[var(--ig-secondary-bg)] block w-full"
                    >
                      {media?.mediaType === "VIDEO" && !media.thumbnailUrl ? (
                        <video
                          src={media.mediaUrl}
                          muted
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img
                          src={thumb}
                          alt={post.caption || post.author.username}
                          className="w-full h-full object-cover"
                          style={{ filter: media?.filterCss || undefined }}
                        />
                      )}

                      {post.type === "REEL" ? (
                        <span className="absolute top-2.5 right-2.5 text-white drop-shadow">
                          <ReelsIcon size={22} active />
                        </span>
                      ) : post.media.length > 1 ? (
                        <span className="absolute top-2.5 right-2.5 text-white drop-shadow">
                          <CarouselIcon size={22} />
                        </span>
                      ) : null}

                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-6 text-white font-bold text-[15px]">
                        <span className="flex items-center gap-1.5">
                          <HeartIcon size={20} active />
                          {formatCount(post.likeCount, locale)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <CommentIcon size={20} />
                          {formatCount(post.commentCount, locale)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-[1410px] mx-auto px-6 py-6 grid grid-cols-3 lg:grid-cols-5 gap-[2px]">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] ig-skeleton" />
          ))}
        </div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}
