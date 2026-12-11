"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { fmt } from "@/i18n";
import { UserAvatar } from "@/components/common/UserAvatar";
import { CloseIcon } from "@/components/icons/InstagramIcons";
import { formatRelativeTime } from "@/lib/format";
import type { NotificationDTO } from "@/types/instagram";

type NotifFilter = "all" | "likes" | "comments" | "follows";

/**
 * Official 2026 Notifications Drawer:
 * - left: 0, width: 460px, height: 100vh, bg #0C1014, border-right 1px #262626, border-radius 0, no drop shadow
 * - Top-right X close button, 25px bold title, horizontal interactive filter pills
 */
export function NotificationsDrawer() {
  const {
    activeDrawer,
    setActiveDrawer,
    setUnreadNotifications,
    openPostModal,
    user,
    t,
    locale,
  } = useApp();

  const [notifications, setNotifications] = useState<NotificationDTO[]>([]);
  const [filter, setFilter] = useState<NotifFilter>("all");
  const [loading, setLoading] = useState(false);

  const isOpen = activeDrawer === "notifications";

  useEffect(() => {
    if (!isOpen || !user) return;
    setFilter("all");
    setLoading(true);
    fetch("/api/notifications", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        setNotifications(data.notifications || []);
        setUnreadNotifications(0);
        fetch("/api/notifications", { method: "POST" }).catch(() => {});
      })
      .finally(() => setLoading(false));
  }, [isOpen, user, setUnreadNotifications]);

  const getNotifText = (n: NotificationDTO): string => {
    switch (n.type) {
      case "LIKE":
        return t.notifications.likedPost;
      case "COMMENT":
        return fmt(t.notifications.commented, { content: n.comment?.content || "" });
      case "REPLY":
        return fmt(t.notifications.replied, { content: n.comment?.content || "" });
      case "COMMENT_LIKE":
        return t.notifications.likedComment;
      case "FOLLOW":
        return t.notifications.followedYou;
      case "STORY_LIKE":
        return t.notifications.likedStory;
      default:
        return t.notifications.interacted;
    }
  };

  const toggleFollow = async (username: string) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.actor.username === username
          ? { ...n, actor: { ...n.actor, isFollowing: !n.actor.isFollowing } }
          : n
      )
    );
    await fetch(`/api/users/${encodeURIComponent(username)}/follow`, {
      method: "POST",
    });
  };

  if (!isOpen) return null;

  const filtered = notifications.filter((n) => {
    if (filter === "likes") {
      return n.type === "LIKE" || n.type === "COMMENT_LIKE" || n.type === "STORY_LIKE";
    }
    if (filter === "comments") {
      return n.type === "COMMENT" || n.type === "REPLY" || n.type === "MENTION";
    }
    if (filter === "follows") {
      return n.type === "FOLLOW";
    }
    return true;
  });

  const now = Date.now();
  const today = filtered.filter(
    (n) => now - new Date(n.createdAt).getTime() < 24 * 3600 * 1000
  );
  const earlier = filtered.filter(
    (n) => now - new Date(n.createdAt).getTime() >= 24 * 3600 * 1000
  );

  const filterPills: { key: NotifFilter; label: string }[] = [
    { key: "all", label: t.notifications.filterAll },
    { key: "comments", label: t.notifications.filterComments },
    { key: "follows", label: t.notifications.filterFollows },
    { key: "likes", label: t.notifications.filterLikes },
  ];

  const renderItem = (n: NotificationDTO) => (
    <div
      key={n.id}
      className={`flex items-center justify-between gap-3 px-10 py-2.5 hover:bg-[var(--ig-hover-bg)] ${
        !n.isRead ? "bg-[var(--ig-primary-button)]/5" : ""
      }`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <Link
          href={`/${encodeURIComponent(n.actor.username)}`}
          onClick={() => setActiveDrawer(null)}
        >
          <UserAvatar src={n.actor.avatarUrl} alt={n.actor.username} size={44} />
        </Link>
        <div className="text-[14px] leading-[18px] min-w-0 break-words">
          <Link
            href={`/${encodeURIComponent(n.actor.username)}`}
            onClick={() => setActiveDrawer(null)}
            className="font-semibold hover:opacity-70 mr-1"
          >
            {n.actor.username}
          </Link>
          <span>{getNotifText(n)}</span>
          <span className="text-[var(--ig-secondary-text)] ml-1.5">
            {formatRelativeTime(n.createdAt, locale)}
          </span>
        </div>
      </div>

      {n.type === "FOLLOW" ? (
        <button
          type="button"
          onClick={() => toggleFollow(n.actor.username)}
          className={`h-[32px] px-4 rounded-[8px] text-[14px] font-semibold shrink-0 transition-colors ${
            n.actor.isFollowing
              ? "bg-[var(--ig-secondary-bg)] hover:bg-[var(--ig-highlight-hover)] text-[var(--ig-primary-text)]"
              : "bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white"
          }`}
        >
          {n.actor.isFollowing ? t.feed.following : t.feed.follow}
        </button>
      ) : n.post?.thumbnailUrl ? (
        <button
          type="button"
          onClick={() => {
            setActiveDrawer(null);
            openPostModal(n.post!.id);
          }}
          className="w-[44px] h-[44px] rounded-[6px] overflow-hidden shrink-0 border border-[var(--ig-separator)]"
        >
          <img
            src={n.post.thumbnailUrl}
            alt="Post"
            className="w-full h-full object-cover"
          />
        </button>
      ) : null}
    </div>
  );

  return (
    <>
      <div
        className="fixed inset-0 z-40"
        onClick={() => setActiveDrawer(null)}
      />
      <div className="fixed top-0 bottom-0 left-0 w-full max-w-[460px] z-50 bg-[var(--ig-primary-bg)] border-r border-[var(--ig-separator)] flex flex-col">
        {/* Top-right X Close Button */}
        <button
          type="button"
          onClick={() => setActiveDrawer(null)}
          aria-label={t.feed.cancel}
          className="absolute top-4 right-4 p-1.5 text-[var(--ig-primary-text)] hover:opacity-70"
        >
          <CloseIcon size={18} />
        </button>

        {/* Title */}
        <div className="px-10 pt-9 pb-4">
          <h2 className="text-[25px] leading-[30px] font-bold tracking-tight">
            {t.notifications.title}
          </h2>
        </div>

        {/* Interactive Filter Pills */}
        {user && (
          <div className="px-10 pb-4 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
            {filterPills.map((pill) => {
              const active = filter === pill.key;
              return (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => setFilter(pill.key)}
                  className={`h-[33px] px-4 rounded-[20px] text-[14px] font-medium shrink-0 transition-colors ${
                    active
                      ? "bg-[var(--ig-secondary-bg)] text-[var(--ig-primary-text)] border border-transparent"
                      : "bg-transparent text-[var(--ig-primary-text)] border border-[var(--ig-stroke)] hover:bg-[var(--ig-hover-bg)]"
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
        )}

        {/* List */}
        <div className="flex-1 overflow-y-auto pb-8">
          {!user ? (
            <div className="flex flex-col items-center justify-center h-[280px] gap-3 px-10 text-center">
              <p className="text-sm text-[var(--ig-secondary-text)]">
                {t.notifications.loginPrompt}
              </p>
              <Link
                href="/login"
                onClick={() => setActiveDrawer(null)}
                className="px-5 py-2 rounded-lg bg-[var(--ig-primary-button)] text-white text-sm font-semibold"
              >
                {t.more.login}
              </Link>
            </div>
          ) : loading ? (
            <div className="px-10 space-y-4 py-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full ig-skeleton" />
                  <div className="flex-1 h-4 rounded ig-skeleton" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[300px] px-10 text-center">
              <p className="font-semibold text-[15px] mb-1">{t.notifications.emptyTitle}</p>
              <p className="text-sm text-[var(--ig-secondary-text)]">
                {t.notifications.emptyDesc}
              </p>
            </div>
          ) : (
            <>
              {today.length > 0 && (
                <div className="pb-3 mb-2">
                  <div className="px-10 py-2 text-[17px] font-bold">{t.notifications.today}</div>
                  {today.map(renderItem)}
                </div>
              )}
              {earlier.length > 0 && (
                <div>
                  <div className="px-10 py-2 text-[17px] font-bold">{t.notifications.earlier}</div>
                  {earlier.map(renderItem)}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
