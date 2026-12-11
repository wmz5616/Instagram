"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { fmt } from "@/i18n";
import { UserAvatar } from "@/components/common/UserAvatar";
import { VerifiedBadgeIcon } from "@/components/icons/InstagramIcons";
import type { UserSummary } from "@/types/instagram";

interface SuggestionUser extends UserSummary {
  mutualUsernames?: string[];
  mutualAvatars?: string[];
}

export function RightSidebar() {
  const { user, feedVersion, switchAccount, t } = useApp();
  const [suggestions, setSuggestions] = useState<SuggestionUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [switchModalOpen, setSwitchModalOpen] = useState(false);
  const [accounts, setAccounts] = useState<UserSummary[]>([]);

  useEffect(() => {
    setLoading(true);
    fetch("/api/users/suggestions", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => setSuggestions(data.suggestions || []))
      .finally(() => setLoading(false));
  }, [user?.id, feedVersion]);

  const toggleFollow = async (username: string) => {
    if (!user) return;
    setSuggestions((prev) =>
      prev.map((s) =>
        s.username === username ? { ...s, isFollowing: !s.isFollowing } : s
      )
    );
    await fetch(`/api/users/${encodeURIComponent(username)}/follow`, {
      method: "POST",
    });
  };

  const openSwitchModal = async () => {
    setSwitchModalOpen(true);
    const res = await fetch("/api/auth/switch");
    if (res.ok) {
      const data = await res.json();
      setAccounts(data.accounts || []);
    }
  };

  const getSuggestionSubtitle = (s: SuggestionUser): string => {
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

  return (
    <aside className="hidden xl:block w-[383px] pl-16 shrink-0 pt-9">
      {user ? (
        <div className="flex items-center justify-between mb-6">
          <Link
            href={`/${encodeURIComponent(user.username)}`}
            className="flex items-center gap-3 min-w-0"
          >
            <UserAvatar src={user.avatarUrl} alt={user.username} size={44} />
            <div className="min-w-0">
              <div className="flex items-center gap-1 font-semibold text-[15px] leading-[18px] truncate">
                <span className="truncate">{user.username}</span>
                {user.isVerified && <VerifiedBadgeIcon size={14} />}
              </div>
              <div className="text-[15px] text-[var(--ig-secondary-text)] leading-[18px] truncate">
                {user.fullName}
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={openSwitchModal}
            className="text-[13px] font-medium text-[var(--ig-link-text)] hover:text-[var(--ig-link-hover)] shrink-0"
          >
            {t.rightSidebar.switch}
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between mb-6 p-3.5 rounded-xl bg-[var(--ig-secondary-bg)]">
          <div className="text-xs text-[var(--ig-secondary-text)]">
            {t.rightSidebar.signInPrompt}
          </div>
          <Link
            href="/login"
            className="text-xs font-semibold text-[var(--ig-link-text)] shrink-0 ml-2"
          >
            {t.rightSidebar.login}
          </Link>
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <span className="text-[15px] leading-[18px] font-semibold text-[var(--ig-secondary-text)]">
          {t.rightSidebar.suggestedForYou}
        </span>
        <Link
          href="/explore"
          className="text-[13px] leading-[16px] font-semibold text-[var(--ig-primary-text)] hover:opacity-65"
        >
          {t.rightSidebar.seeAll}
        </Link>
      </div>

      <div className="space-y-4 mb-8">
        {loading
          ? [1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full ig-skeleton" />
                <div className="space-y-1.5 flex-1">
                  <div className="w-24 h-3 rounded ig-skeleton" />
                  <div className="w-36 h-2.5 rounded ig-skeleton" />
                </div>
              </div>
            ))
          : suggestions.slice(0, 5).map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-2">
                <Link
                  href={`/${encodeURIComponent(s.username)}`}
                  className="flex items-center gap-3 min-w-0"
                >
                  <UserAvatar src={s.avatarUrl} alt={s.username} size={44} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 text-[15px] font-semibold leading-[18px] truncate">
                      <span className="truncate">{s.username}</span>
                      {s.isVerified && <VerifiedBadgeIcon size={14} />}
                    </div>
                    <div className="flex items-center gap-1.5 text-[13px] leading-[16px] text-[var(--ig-secondary-text)] truncate mt-0.5">
                      {s.mutualAvatars && s.mutualAvatars.length > 0 && (
                        <span className="flex items-center -space-x-1 shrink-0">
                          {s.mutualAvatars.slice(0, 2).map((av, idx) => (
                            <img
                              key={idx}
                              src={av}
                              alt=""
                              className="w-3.5 h-3.5 rounded-full object-cover ring-1 ring-[var(--ig-primary-bg)]"
                            />
                          ))}
                        </span>
                      )}
                      <span className="truncate">{getSuggestionSubtitle(s)}</span>
                    </div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleFollow(s.username)}
                  className={`text-[15px] leading-[18px] font-semibold shrink-0 ${
                    s.isFollowing
                      ? "text-[var(--ig-secondary-text)] hover:text-[var(--ig-primary-text)]"
                      : "text-[var(--ig-link-text)] hover:text-[var(--ig-link-hover)]"
                  }`}
                >
                  {s.isFollowing ? t.feed.following : t.feed.follow}
                </button>
              </div>
            ))}
      </div>

      {/* Official Home Footer: clean text links with "语言" navigating to /language/preferences */}
      <footer className="text-[12px] text-[var(--ig-tertiary-text)] leading-[18px] space-y-4">
        <div className="flex flex-wrap items-center gap-x-1 gap-y-0.5">
          {t.rightSidebar.footerLinks.map((item) => (
            <React.Fragment key={item}>
              <span className="hover:underline cursor-pointer">{item}</span>
              <span>·</span>
            </React.Fragment>
          ))}
          <Link href="/language/preferences" className="hover:underline">
            {t.more.language}
          </Link>
          <span>·</span>
          <Link href="/accounts/meta_verified" className="hover:underline">
            Meta Verified
          </Link>
        </div>
        <div className="uppercase tracking-wide text-[11px]">
          © 2026 INSTAGRAM FROM META
        </div>
      </footer>

      {switchModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[var(--ig-overlay)] flex items-center justify-center p-4"
          onClick={() => setSwitchModalOpen(false)}
        >
          <div
            className="w-full max-w-[380px] rounded-2xl bg-[var(--ig-menu-bg)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="py-3.5 text-center font-semibold border-b border-[var(--ig-elevated-separator)]">
              {t.more.switchAccounts}
            </div>
            <div className="max-h-[340px] overflow-y-auto py-1">
              {accounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={async () => {
                    await switchAccount(acc.username);
                    setSwitchModalOpen(false);
                  }}
                  className="flex items-center justify-between w-full px-5 py-3 hover:bg-[var(--ig-hover-bg)] text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar src={acc.avatarUrl} alt={acc.username} size={40} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 font-semibold text-sm truncate">
                        <span>{acc.username}</span>
                        {acc.isVerified && <VerifiedBadgeIcon size={12} />}
                      </div>
                      <div className="text-xs text-[var(--ig-secondary-text)] truncate">
                        {acc.fullName}
                      </div>
                    </div>
                  </div>
                  {user?.id === acc.id && (
                    <span className="text-xs font-semibold text-[var(--ig-link-text)]">
                      {t.more.active}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
