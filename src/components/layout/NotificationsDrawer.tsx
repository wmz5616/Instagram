"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { useModalEffect } from "@/hooks/useModalEffect";
import { fmt } from "@/i18n";
import { UserAvatar } from "@/components/common/UserAvatar";
import { CloseIcon, VerifiedBadgeIcon } from "@/components/icons/InstagramIcons";
import { formatRelativeTime } from "@/lib/format";
import type { NotificationDTO, UserSummary } from "@/types/instagram";

type NotifFilter = "all" | "following" | "likes" | "comments" | "follows" | "tags" | "verified";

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
  const [followRequests, setFollowRequests] = useState<
    Array<{ id: string; requester: UserSummary }>
  >([]);
  const [filter, setFilter] = useState<NotifFilter>("all");
  const [loading, setLoading] = useState(false);

  const isOpen = activeDrawer === "notifications";
  const currentUserId = user?.id ?? null;

  useModalEffect(isOpen, () => setActiveDrawer(null));

  useEffect(() => {
    if (!isOpen || !currentUserId) return;
    let cancelled = false;
    setFilter("all");
    setLoading(true);
    Promise.all([
      fetch("/api/notifications", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : { notifications: [] }
      ),
      fetch("/api/users/follow-requests", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : { requests: [] }
      ),
    ])
      .then(([data, reqData]) => {
        if (cancelled) return;
        setNotifications(data.notifications || []);
        setFollowRequests(reqData.requests || []);
        setUnreadNotifications(0);
        fetch("/api/notifications", { method: "POST" }).catch(() => { });
      })
      .catch(() => { })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, currentUserId, setUnreadNotifications]);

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

  const handleFollowRequest = async (id: string, action: "accept" | "reject") => {
    setFollowRequests((prev) => prev.filter((r) => r.id !== id));
    await fetch(`/api/users/follow-requests/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    }).catch(() => {});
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
    if (filter === "following") {
      return Boolean(n.actor.isFollowing);
    }
    if (filter === "likes") {
      return n.type === "LIKE" || n.type === "COMMENT_LIKE" || n.type === "STORY_LIKE";
    }
    if (filter === "comments") {
      return n.type === "COMMENT" || n.type === "REPLY";
    }
    if (filter === "follows") {
      return n.type === "FOLLOW";
    }
    if (filter === "tags") {
      return n.type === "MENTION";
    }
    if (filter === "verified") {
      return Boolean(n.actor.isVerified);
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
    { key: "following", label: t.notifications.filterFollowing },
    { key: "likes", label: t.notifications.filterLikes },
    { key: "comments", label: t.notifications.filterComments },
    { key: "follows", label: t.notifications.filterFollows },
    { key: "tags", label: t.notifications.filterTags },
    { key: "verified", label: t.notifications.filterVerified },
  ];

  const renderItem = (n: NotificationDTO) => (
    <div
      key={n.id}
      className={`flex items-center justify-between gap-3 px-6 py-2.5 hover:bg-[var(--ig-hover-bg)] ${!n.isRead ? "bg-[var(--ig-primary-button)]/5" : ""
        }`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <Link
          href={`/${encodeURIComponent(n.actor.username)}`}
          onClick={() => setActiveDrawer(null)}
          className="shrink-0"
        >
          <UserAvatar src={n.actor.avatarUrl} alt={n.actor.username} size={44} />
        </Link>
        <div className="text-[14px] leading-[18px] min-w-0 break-words">
          <Link
            href={`/${encodeURIComponent(n.actor.username)}`}
            onClick={() => setActiveDrawer(null)}
            className="font-semibold hover:opacity-70 inline-flex items-center gap-1 mr-1 align-baseline"
          >
            <span>{n.actor.username}</span>
            {n.actor.isVerified && <VerifiedBadgeIcon size={12} />}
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
          className={`h-[32px] px-4 rounded-[8px] text-[14px] font-semibold shrink-0 transition-colors ${n.actor.isFollowing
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
        className="fixed inset-0 z-30"
        onClick={() => setActiveDrawer(null)}
      />
      <div className="fixed top-0 bottom-0 left-0 md:left-[72px] w-full max-w-[460px] z-40 bg-[var(--ig-primary-bg)] border-r border-[var(--ig-separator)] flex flex-col">
        <button
          type="button"
          onClick={() => setActiveDrawer(null)}
          aria-label={t.feed.cancel}
          className="absolute top-4 right-4 p-1.5 text-[var(--ig-primary-text)] hover:opacity-70"
        >
          <CloseIcon size={18} />
        </button>

        <div className="px-6 pt-8 pb-4">
          <h2 className="text-[25px] leading-[30px] font-bold tracking-tight">
            {t.notifications.title}
          </h2>
        </div>

        {user && (
          <div
            onWheel={(e) => {
              if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                e.currentTarget.scrollLeft += e.deltaY;
              }
            }}
            className="px-6 pb-4 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0"
          >
            {filterPills.map((pill) => {
              const active = filter === pill.key;
              return (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => setFilter(pill.key)}
                  className={`h-[34px] px-4 rounded-[20px] text-[15px] leading-[18px] font-medium shrink-0 transition-colors ${active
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

        <div className="flex-1 overflow-y-auto pb-8">
          {!user ? (
            <div className="flex flex-col items-center justify-center h-[280px] gap-3 px-6 text-center">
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
            <div className="px-6 space-y-4 py-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full ig-skeleton shrink-0" />
                  <div className="flex-1 h-4 rounded ig-skeleton" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 && followRequests.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[300px] px-6 text-center">
              <p className="font-semibold text-[15px] mb-1">{t.notifications.emptyTitle}</p>
              <p className="text-sm text-[var(--ig-secondary-text)]">
                {t.notifications.emptyDesc}
              </p>
            </div>
          ) : (
            <>
              {followRequests.length > 0 && (
                <div className="pb-3 mb-2 border-b border-[var(--ig-separator)]/60">
                  <div className="px-6 py-2 text-[17px] font-bold">
                    {t.auth.followRequests} ({followRequests.length})
                  </div>
                  {followRequests.map((req) => (
                    <div
                      key={req.id}
                      className="flex items-center justify-between gap-3 px-6 py-2.5 hover:bg-[var(--ig-hover-bg)] transition-colors"
                    >
                      <Link
                        href={`/${encodeURIComponent(req.requester.username)}`}
                        onClick={() => setActiveDrawer(null)}
                        className="flex items-center gap-3 min-w-0"
                      >
                        <UserAvatar
                          src={req.requester.avatarUrl}
                          alt={req.requester.username}
                          size={44}
                        />
                        <div className="min-w-0">
                          <div className="text-[14px] font-semibold truncate">
                            {req.requester.username}
                          </div>
                          <div className="text-[13px] text-[var(--ig-secondary-text)] truncate">
                            {req.requester.fullName}
                          </div>
                        </div>
                      </Link>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleFollowRequest(req.id, "accept")}
                          className="px-3 py-1.5 rounded-[8px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white text-[13px] font-semibold"
                        >
                          {t.auth.confirmRequest}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFollowRequest(req.id, "reject")}
                          className="px-3 py-1.5 rounded-[8px] bg-[var(--ig-secondary-bg)] hover:bg-[var(--ig-highlight-hover)] text-[var(--ig-primary-text)] text-[13px] font-semibold"
                        >
                          {t.auth.rejectRequest}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {today.length > 0 && (
                <div className="pb-3 mb-2">
                  <div className="px-6 py-2 text-[17px] font-bold">{t.notifications.today}</div>
                  {today.map(renderItem)}
                </div>
              )}
              {earlier.length > 0 && (
                <div>
                  <div className="px-6 py-2 text-[17px] font-bold">{t.notifications.earlier}</div>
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
