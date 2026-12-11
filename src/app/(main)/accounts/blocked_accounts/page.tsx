"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { UserAvatar } from "@/components/common/UserAvatar";
import { SearchIcon, VerifiedBadgeIcon } from "@/components/icons/InstagramIcons";
import { SettingsBackChevronIcon } from "@/components/icons/SettingsIcons";

interface BlockedItem {
  id: string;
  username: string;
  fullName: string;
  avatarUrl: string;
  isVerified: boolean;
}

export default function BlockedAccountsPage() {
  const router = useRouter();
  const { user, authLoading, t } = useApp();
  const [blocked, setBlocked] = useState<BlockedItem[]>([]);
  const [candidates, setCandidates] = useState<BlockedItem[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const loadBlocked = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/users/blocked?q=${encodeURIComponent(q)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = await res.json();
        setBlocked(data.blocked || []);
        setCandidates(data.candidates || []);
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
      const timer = setTimeout(() => loadBlocked(query), 150);
      return () => clearTimeout(timer);
    }
  }, [user, authLoading, query, loadBlocked, router]);

  const handleUnblock = async (targetId: string) => {
    setBlocked((prev) => prev.filter((u) => u.id !== targetId));
    await fetch(`/api/users/blocked?userId=${encodeURIComponent(targetId)}`, {
      method: "DELETE",
    });
  };

  const handleBlock = async (candidate: BlockedItem) => {
    setBlocked((prev) => [candidate, ...prev]);
    setCandidates((prev) => prev.filter((u) => u.id !== candidate.id));
    await fetch("/api/users/blocked", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: candidate.id }),
    });
  };

  if (!user) return null;
  const b = t.settings.blockedPage;

  return (
    <div className="w-full max-w-[610px]">
      <div className="hidden lg:flex items-center gap-3 mb-4">
        <Link
          href="/accounts/edit"
          aria-label={t.more.back}
          className="p-1 -ml-1.5 rounded-full hover:bg-[var(--ig-hover-bg)] text-[var(--ig-primary-text)] transition-colors"
        >
          <SettingsBackChevronIcon size={22} />
        </Link>
        <h2 className="text-[21px] font-bold leading-[25px] text-[var(--ig-primary-text)]">
          {b.title}
        </h2>
      </div>

      <p className="text-[14px] leading-[20px] text-[var(--ig-secondary-text)] mb-6">
        {b.subtitle}
      </p>

      {/* Search to find and block accounts */}
      <div className="flex items-center gap-2.5 h-[40px] px-3.5 rounded-[10px] bg-[var(--ig-settings-card-bg)] mb-6">
        <SearchIcon size={16} className="text-[var(--ig-secondary-text)] shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={b.searchPlaceholder}
          aria-label={b.searchPlaceholder}
          className="w-full bg-transparent text-[14px] text-[var(--ig-primary-text)] placeholder:text-[var(--ig-secondary-text)] outline-none"
        />
      </div>

      {query.trim() && candidates.length > 0 && (
        <div className="mb-8 space-y-2">
          <div className="text-[12px] font-semibold text-[var(--ig-secondary-text)] uppercase">
            {b.searchResults}
          </div>
          {candidates.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between py-2 px-2 rounded-[10px] hover:bg-[var(--ig-hover-bg)]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <UserAvatar src={u.avatarUrl} alt={u.username} size={44} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-[14px] font-semibold truncate">
                    <span className="truncate">{u.username}</span>
                    {u.isVerified && <VerifiedBadgeIcon size={12} />}
                  </div>
                  <div className="text-[13px] text-[var(--ig-secondary-text)] truncate">
                    {u.fullName}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleBlock(u)}
                className="px-4 h-[32px] rounded-[8px] bg-[var(--ig-secondary-button)] hover:bg-[var(--ig-secondary-button-hover)] text-[13px] font-semibold text-[var(--ig-primary-text)] cursor-pointer"
              >
                {b.block}
              </button>
            </div>
          ))}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-14 rounded-xl ig-skeleton" />
          ))}
        </div>
      ) : blocked.length === 0 ? (
        <div className="py-20 text-center text-[14px] text-[var(--ig-secondary-text)]">
          {b.empty}
        </div>
      ) : (
        <div className="space-y-2">
          {blocked.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between py-2.5 px-2 rounded-[10px] hover:bg-[var(--ig-hover-bg)]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <UserAvatar src={u.avatarUrl} alt={u.username} size={44} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-[14px] font-semibold truncate">
                    <span className="truncate">{u.username}</span>
                    {u.isVerified && <VerifiedBadgeIcon size={12} />}
                  </div>
                  <div className="text-[13px] text-[var(--ig-secondary-text)] truncate">
                    {u.fullName}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleUnblock(u.id)}
                className="px-4 h-[32px] rounded-[8px] bg-[var(--ig-secondary-button)] hover:bg-[var(--ig-secondary-button-hover)] text-[13px] font-semibold text-[var(--ig-primary-text)] cursor-pointer"
              >
                {b.unblock}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
