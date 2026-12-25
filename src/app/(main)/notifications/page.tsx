"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { fmt } from "@/i18n";
import { UserAvatar } from "@/components/common/UserAvatar";
import { VerifiedBadgeIcon } from "@/components/icons/InstagramIcons";
import { SettingsBackChevronIcon } from "@/components/icons/SettingsIcons";
import { formatRelativeTime } from "@/lib/format";
import type { NotificationDTO, UserSummary } from "@/types/instagram";

interface SuggestionUser extends UserSummary {
  mutualUsernames?: string[];
}

/**
 * Official 2026 Mobile Notifications Page (/notifications)
 * - 44px top header: `<` back chevron + centered `通知` (borderless)
 * - Sections: 今天 / 早些时候 + 为你推荐 (with 44x44 avatars + blue `#4A5DF9` Follow pills)
 */
export default function NotificationsPage() {
  const router = useRouter();
  const { user, authLoading, setUnreadNotifications, openPostModal, t, locale } = useApp();
  const [notifications, setNotifications] = useState<NotificationDTO[]>([]);
  const [suggestions, setSuggestions] = useState<SuggestionUser[]>([]);
  const [followRequests, setFollowRequests] = useState<
    Array<{ id: string; requester: UserSummary }>
  >([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [notifRes, sugRes, reqRes] = await Promise.all([
        fetch("/api/notifications", { cache: "no-store" }),
        fetch("/api/users/suggestions", { cache: "no-store" }),
        fetch("/api/users/follow-requests", { cache: "no-store" }),
      ]);
      if (notifRes.ok) {
        const data = await notifRes.json();
        setNotifications(data.notifications || []);
        fetch("/api/notifications", { method: "POST" }).catch(() => { });
        setUnreadNotifications(0);
      }
      if (sugRes.ok) {
        const sData = await sugRes.json();
        setSuggestions(sData.suggestions || []);
      }
      if (reqRes.ok) {
        const rData = await reqRes.json();
        setFollowRequests(rData.requests || []);
      }
    } finally {
      setLoading(false);
    }
  }, [setUnreadNotifications]);

  const handleFollowRequest = async (id: string, action: "accept" | "reject") => {
    setFollowRequests((prev) => prev.filter((r) => r.id !== id));
    await fetch(`/api/users/follow-requests/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    }).catch(() => {});
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      loadData();
    }
  }, [user, authLoading, loadData, router]);

  const toggleFollow = async (username: string) => {
    setSuggestions((prev) =>
      prev.map((s) =>
        s.username === username ? { ...s, isFollowing: !s.isFollowing } : s
      )
    );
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

  const describeNotification = (n: NotificationDTO) => {
    switch (n.type) {
      case "LIKE":
        return t.notifications.likedPost;
      case "COMMENT":
        return fmt(t.notifications.commented, {
          content: n.comment?.content || "",
        });
      case "REPLY":
        return fmt(t.notifications.replied, {
          content: n.comment?.content || "",
        });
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

  const getSuggestionSubtitle = (s: SuggestionUser) => {
    const mutuals = s.mutualUsernames || [];
    if (mutuals.length === 1) {
      return fmt(t.rightSidebar.followedByOne, { name: mutuals[0] });
    }
    if (mutuals.length > 1) {
      return fmt(t.rightSidebar.followedByMany, {
        name: mutuals[0],
        count: mutuals.length - 1,
      });
    }
    return t.rightSidebar.suggestedSubtitle;
  };

  if (!user) return null;

  const now = Date.now();
  const todayItems = notifications.filter(
    (n) => now - new Date(n.createdAt).getTime() < 24 * 3600 * 1000
  );
  const earlierItems = notifications.filter(
    (n) => now - new Date(n.createdAt).getTime() >= 24 * 3600 * 1000
  );

  const renderNotifRow = (n: NotificationDTO) => (
    <div
      key={n.id}
      className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[var(--ig-hover-bg)]"
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <Link href={`/${encodeURIComponent(n.actor.username)}`} className="shrink-0">
          <UserAvatar src={n.actor.avatarUrl} alt={n.actor.username} size={44} />
        </Link>
        <div className="text-[14px] leading-[18px] min-w-0">
          <Link
            href={`/${encodeURIComponent(n.actor.username)}`}
            className="font-semibold hover:underline inline-flex items-center gap-1 mr-1 align-baseline"
          >
            <span>{n.actor.username}</span>
            {n.actor.isVerified && <VerifiedBadgeIcon size={12} />}
          </Link>
          <span>{describeNotification(n)}</span>
          <span className="text-[var(--ig-secondary-text)] ml-1.5 text-[13px]">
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
              ? "bg-[var(--ig-secondary-bg)] text-[var(--ig-primary-text)]"
              : "bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white"
          }`}
        >
          {n.actor.isFollowing ? t.feed.following : t.feed.follow}
        </button>
      ) : n.post?.thumbnailUrl ? (
        <button
          type="button"
          onClick={() => openPostModal(n.post!.id)}
          className="w-11 h-11 rounded-[6px] overflow-hidden shrink-0 bg-[var(--ig-secondary-bg)]"
        >
          <img
            src={n.post.thumbnailUrl}
            alt=""
            className="w-full h-full object-cover"
          />
        </button>
      ) : null}
    </div>
  );

  return (
    <div className="w-full max-w-[600px] mx-auto pb-8">
      {/* Official 44px Top Header: < | centered 通知 */}
      <header className="sticky top-0 z-20 min-h-[44px] ios-safe-pt px-4 bg-[var(--ig-primary-bg)] flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label={t.more.back}
          className="w-8 h-8 -ml-1.5 flex items-center justify-center text-[var(--ig-primary-text)] active:opacity-60"
        >
          <SettingsBackChevronIcon size={24} />
        </button>
        <h1 className="text-[17px] font-semibold text-[var(--ig-primary-text)]">
          {t.notifications.title}
        </h1>
        <span className="w-8" />
      </header>

      {loading ? (
        <div className="px-4 py-4 space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full ig-skeleton shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="w-36 h-3 rounded ig-skeleton" />
                <div className="w-48 h-3 rounded ig-skeleton" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="pt-2 space-y-5">
          {followRequests.length > 0 && (
            <section>
              <h2 className="px-4 py-2 text-[17px] font-bold">
                {t.auth.followRequests} ({followRequests.length})
              </h2>
              <div className="divide-y divide-[var(--ig-separator)]/40">
                {followRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5"
                  >
                    <Link
                      href={`/${encodeURIComponent(req.requester.username)}`}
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
                        className="px-3.5 py-1.5 rounded-[8px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white text-[13px] font-semibold"
                      >
                        {t.auth.confirmRequest}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFollowRequest(req.id, "reject")}
                        className="px-3.5 py-1.5 rounded-[8px] bg-[var(--ig-secondary-bg)] hover:bg-[var(--ig-highlight-hover)] text-[var(--ig-primary-text)] text-[13px] font-semibold"
                      >
                        {t.auth.rejectRequest}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
          {todayItems.length > 0 && (
            <section>
              <h2 className="px-4 py-2 text-[17px] font-bold">
                {t.notifications.today}
              </h2>
              <div>{todayItems.map(renderNotifRow)}</div>
            </section>
          )}

          {earlierItems.length > 0 && (
            <section>
              <h2 className="px-4 py-2 text-[17px] font-bold">
                {t.notifications.earlier}
              </h2>
              <div>{earlierItems.map(renderNotifRow)}</div>
            </section>
          )}

          {todayItems.length === 0 && earlierItems.length === 0 && (
            <div className="flex flex-col items-center justify-center py-10 px-6 text-center">
              <p className="font-semibold text-[15px] mb-1">{t.notifications.emptyTitle}</p>
              <p className="text-[14px] text-[var(--ig-secondary-text)]">
                {t.notifications.emptyDesc}
              </p>
            </div>
          )}

          {/* Official "为你推荐" Section */}
          {suggestions.length > 0 && (
            <section>
              <h2 className="px-4 py-2 text-[17px] font-bold">
                {t.rightSidebar.suggestedForYou}
              </h2>
              <div className="space-y-1">
                {suggestions.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5"
                  >
                    <Link
                      href={`/${encodeURIComponent(s.username)}`}
                      className="flex items-center gap-3 min-w-0 flex-1"
                    >
                      <UserAvatar src={s.avatarUrl} alt={s.username} size={44} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 text-[15px] font-semibold leading-[20px] truncate">
                          <span className="truncate">{s.username}</span>
                          {s.isVerified && <VerifiedBadgeIcon size={13} className="shrink-0" />}
                        </div>
                        <div className="text-[14px] text-[var(--ig-secondary-text)] leading-[20px] truncate">
                          {s.fullName}
                        </div>
                        <div className="text-[12px] text-[var(--ig-secondary-text)] leading-[18px] truncate">
                          {getSuggestionSubtitle(s)}
                        </div>
                      </div>
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggleFollow(s.username)}
                      className={`h-[32px] px-5 rounded-[8px] text-[14px] font-semibold shrink-0 transition-colors ${s.isFollowing
                          ? "bg-[var(--ig-secondary-bg)] text-[var(--ig-primary-text)]"
                          : "bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white"
                        }`}
                    >
                      {s.isFollowing ? t.feed.following : t.feed.follow}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
