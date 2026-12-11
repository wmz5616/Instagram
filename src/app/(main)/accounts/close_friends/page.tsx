"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { UserAvatar } from "@/components/common/UserAvatar";
import { SearchIcon, VerifiedBadgeIcon } from "@/components/icons/InstagramIcons";
import {
  SettingsBackChevronIcon,
  SettingsCheckIcon,
} from "@/components/icons/SettingsIcons";

interface CloseFriendCandidate {
  id: string;
  username: string;
  fullName: string;
  avatarUrl: string;
  isVerified: boolean;
  isCloseFriend: boolean;
}

export default function CloseFriendsPage() {
  const router = useRouter();
  const { user, authLoading, t } = useApp();
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<CloseFriendCandidate[]>([]);
  const [loading, setLoading] = useState(true);

  const loadList = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/users/close-friends?q=${encodeURIComponent(q)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      const timer = setTimeout(() => loadList(query), 150);
      return () => clearTimeout(timer);
    }
  }, [user, authLoading, query, loadList, router]);

  const toggleFriend = async (friendId: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === friendId ? { ...u, isCloseFriend: !u.isCloseFriend } : u
      )
    );
    await fetch("/api/users/close-friends", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ friendId }),
    });
  };

  if (!user) return null;
  const cf = t.settings.closeFriendsPage;

  return (
    <div className="w-full max-w-[610px]">
      <div className="hidden lg:flex items-center gap-3 mb-5">
        <Link
          href="/accounts/edit"
          aria-label={t.more.back}
          className="p-1 -ml-1.5 rounded-full hover:bg-[var(--ig-hover-bg)] text-[var(--ig-primary-text)] transition-colors"
        >
          <SettingsBackChevronIcon size={22} />
        </Link>
        <h2 className="text-[21px] font-bold leading-[25px] text-[var(--ig-primary-text)]">
          {cf.title}
        </h2>
      </div>

      <p className="text-[13px] leading-[18px] text-[var(--ig-secondary-text)] mb-5">
        {cf.subtitle}{" "}
        <span className="text-[var(--ig-link-text)] hover:underline cursor-pointer">
          {cf.howItWorks}
        </span>
      </p>

      {/* Official rounded-8 Search Box */}
      <div className="flex items-center gap-2.5 h-[40px] px-3.5 rounded-[8px] bg-[var(--ig-settings-card-bg)] mb-5">
        <SearchIcon size={16} className="text-[var(--ig-secondary-text)] shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.settings.searchPlaceholder}
          aria-label={t.settings.searchPlaceholder}
          className="w-full bg-transparent text-[14px] text-[var(--ig-primary-text)] placeholder:text-[var(--ig-secondary-text)] outline-none"
        />
      </div>

      {/* Real MySQL Users Checklist */}
      <div className="space-y-1">
        {loading ? (
          [1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center justify-between py-2.5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full ig-skeleton" />
                <div className="space-y-1.5">
                  <div className="w-28 h-3 rounded ig-skeleton" />
                  <div className="w-20 h-2.5 rounded ig-skeleton" />
                </div>
              </div>
              <div className="w-6 h-6 rounded-full ig-skeleton" />
            </div>
          ))
        ) : users.length === 0 ? (
          <div className="py-10 text-center text-sm text-[var(--ig-secondary-text)]">
            {t.settings.noSearchMatch}
          </div>
        ) : (
          users.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => toggleFriend(u.id)}
              className="flex items-center justify-between w-full py-2.5 px-1 rounded-[10px] hover:bg-[var(--ig-hover-bg)] transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <UserAvatar src={u.avatarUrl} alt={u.username} size={44} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-[14px] font-semibold text-[var(--ig-primary-text)] truncate">
                    <span className="truncate">{u.username}</span>
                    {u.isVerified && <VerifiedBadgeIcon size={12} />}
                  </div>
                  <div className="text-[13px] text-[var(--ig-secondary-text)] truncate">
                    {u.fullName}
                  </div>
                </div>
              </div>

              <span
                className={`w-[24px] h-[24px] rounded-full shrink-0 flex items-center justify-center transition-colors ${
                  u.isCloseFriend
                    ? "bg-[#4A5DF9] text-white border border-transparent"
                    : "border border-[var(--ig-secondary-text)]/55 bg-transparent"
                }`}
              >
                {u.isCloseFriend && <SettingsCheckIcon size={13} />}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
