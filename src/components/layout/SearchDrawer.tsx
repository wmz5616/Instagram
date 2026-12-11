"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { fmt } from "@/i18n";
import { UserAvatar } from "@/components/common/UserAvatar";
import {
  CloseIcon,
  SearchIcon,
  VerifiedBadgeIcon,
} from "@/components/icons/InstagramIcons";
import { formatCount } from "@/lib/format";

interface SearchUser {
  id: string;
  username: string;
  fullName: string;
  avatarUrl: string;
  isVerified: boolean;
  followerCount?: number;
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

export function SearchDrawer() {
  const { activeDrawer, setActiveDrawer, user, t, locale } = useApp();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<SearchUser[]>([]);
  const [hashtags, setHashtags] = useState<SearchHashtag[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const isOpen = activeDrawer === "search";

  useEffect(() => {
    if (!isOpen) return;
    if (user) {
      fetch("/api/search/history")
        .then((r) => r.json())
        .then((data) => setHistory(data.history || []))
        .catch(() => {});
    }
  }, [isOpen, user]);

  useEffect(() => {
    if (!isOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setUsers([]);
      setHashtags([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = await res.json();
          setUsers(data.users || []);
          setHashtags(data.hashtags || []);
        }
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [query, isOpen]);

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

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-30 md:left-[72px]"
        onClick={() => setActiveDrawer(null)}
      />
      <div
        className="fixed top-0 bottom-0 left-0 md:left-[72px] w-full max-w-[397px] z-40 bg-[var(--ig-primary-bg)] border-r border-[var(--ig-separator)] md:rounded-r-2xl flex flex-col"
        style={{ boxShadow: "4px 0 24px rgba(0, 0, 0, 0.25)" }}
      >
        <div className="px-6 pt-6 pb-5 border-b border-[var(--ig-separator)]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-[24px] font-semibold tracking-tight">{t.nav.search}</h2>
            <button
              type="button"
              onClick={() => setActiveDrawer(null)}
              className="md:hidden p-1 text-[var(--ig-secondary-text)]"
            >
              <CloseIcon size={20} />
            </button>
          </div>

          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-[var(--ig-secondary-text)] pointer-events-none">
              <SearchIcon size={16} />
            </span>
            <input
              type="text"
              name="drawer-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.explore.searchPlaceholder}
              autoFocus
              className="w-full h-[40px] pl-10 pr-9 rounded-lg bg-[var(--ig-secondary-bg)] text-[14px] text-[var(--ig-primary-text)] placeholder:text-[var(--ig-secondary-text)] outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 w-4 h-4 rounded-full bg-[var(--ig-tertiary-text)] text-[var(--ig-primary-bg)] flex items-center justify-center"
              >
                <CloseIcon size={10} />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-3">
          {!query.trim() ? (
            <div>
              <div className="flex items-center justify-between px-6 py-2 mb-1">
                <span className="text-[16px] font-semibold">{t.explore.recent}</span>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAllHistory}
                    className="text-[14px] font-semibold text-[var(--ig-link-text)] hover:text-[var(--ig-primary-text)]"
                  >
                    {t.explore.clearAll}
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <div className="flex items-center justify-center h-[280px] text-[14px] font-semibold text-[var(--ig-secondary-text)]">
                  {t.explore.noRecentSearches}
                </div>
              ) : (
                <div className="flex flex-col">
                  {history.map((item) => {
                    if (item.type === "hashtag") {
                      return (
                        <Link
                          key={item.id}
                          href={`/explore?tag=${encodeURIComponent(item.query)}`}
                          onClick={() => setActiveDrawer(null)}
                          className="flex items-center justify-between px-6 py-2 hover:bg-[var(--ig-hover-bg)]"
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
                          <button
                            type="button"
                            onClick={(e) => removeHistoryItem(item.id, e)}
                            className="p-2 text-[var(--ig-secondary-text)] hover:text-[var(--ig-primary-text)]"
                          >
                            <CloseIcon size={14} />
                          </button>
                        </Link>
                      );
                    }

                    const u = item.user;
                    return (
                      <Link
                        key={item.id}
                        href={`/${encodeURIComponent(u?.username || item.query)}`}
                        onClick={() => setActiveDrawer(null)}
                        className="flex items-center justify-between px-6 py-2 hover:bg-[var(--ig-hover-bg)]"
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
          ) : loading ? (
            <div className="px-6 py-4 space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full ig-skeleton" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-32 rounded ig-skeleton" />
                    <div className="h-3 w-24 rounded ig-skeleton" />
                  </div>
                </div>
              ))}
            </div>
          ) : users.length === 0 && hashtags.length === 0 ? (
            <div className="flex items-center justify-center h-[280px] text-[14px] text-[var(--ig-secondary-text)]">
              {t.explore.noResults}
            </div>
          ) : (
            <div className="flex flex-col">
              {hashtags.map((tag) => (
                <Link
                  key={tag.id}
                  href={`/explore?tag=${encodeURIComponent(tag.name)}`}
                  onClick={() => {
                    recordHistory(tag.name, "hashtag");
                    setActiveDrawer(null);
                  }}
                  className="flex items-center gap-3 px-6 py-2 hover:bg-[var(--ig-hover-bg)]"
                >
                  <div className="w-11 h-11 rounded-full border border-[var(--ig-separator)] flex items-center justify-center text-lg font-medium shrink-0">
                    #
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">#{tag.name}</div>
                    <div className="text-sm text-[var(--ig-secondary-text)]">
                      {fmt(t.explore.postCount, { count: formatCount(tag.postCount, locale) })}
                    </div>
                  </div>
                </Link>
              ))}

              {users.map((u) => (
                <Link
                  key={u.id}
                  href={`/${encodeURIComponent(u.username)}`}
                  onClick={() => {
                    recordHistory(u.username, "user", u.id);
                    setActiveDrawer(null);
                  }}
                  className="flex items-center gap-3 px-6 py-2 hover:bg-[var(--ig-hover-bg)]"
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
      </div>
    </>
  );
}
