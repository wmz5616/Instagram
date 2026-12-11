"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { MessengerIcon } from "@/components/icons/InstagramIcons";
import { UserAvatar } from "@/components/common/UserAvatar";
import type { ConversationDTO } from "@/types/instagram";

export function FloatingMessagesPill() {
  const pathname = usePathname();
  const { user, unreadMessages, t } = useApp();
  const [recentPeers, setRecentPeers] = useState<{ id: string; username: string; avatarUrl: string }[]>([]);

  const isHidden = pathname.startsWith("/direct") || !user;

  useEffect(() => {
    if (isHidden) return;
    fetch("/api/conversations", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.conversations) return;
        const peers = (data.conversations as ConversationDTO[])
          .map((c) => c.otherUsers[0])
          .filter(Boolean)
          .slice(0, 3);
        setRecentPeers(peers);
      })
      .catch(() => {});
  }, [isHidden, user?.id]);

  if (isHidden) return null;

  return (
    <Link
      href="/direct/inbox"
      className="hidden md:flex fixed right-8 bottom-8 z-30 min-w-[251px] h-[56px] px-4 rounded-[44px] bg-[var(--ig-elevated-bg)] hover:bg-[var(--ig-highlight-hover)] border border-[var(--ig-subtle-border)] items-center justify-between gap-4 transition-colors"
      style={{ boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)" }}
    >
      <div className="flex items-center gap-3">
        <span className="relative">
          <MessengerIcon size={24} />
          {unreadMessages > 0 && (
            <span className="absolute -top-1.5 -right-2 min-w-[17px] h-[17px] px-1 rounded-full bg-[var(--ig-badge-red)] text-white text-[10px] font-bold flex items-center justify-center leading-none">
              {unreadMessages > 9 ? "9+" : unreadMessages}
            </span>
          )}
        </span>
        <span className="text-[17px] leading-[20px] font-bold tracking-tight">{t.nav.messages}</span>
      </div>

      {recentPeers.length > 0 && (
        <div className="flex items-center -space-x-2">
          {recentPeers.map((peer) => (
            <div
              key={peer.id}
              className="rounded-full ring-2 ring-[var(--ig-elevated-bg)]"
            >
              <UserAvatar src={peer.avatarUrl} alt={peer.username} size={24} />
            </div>
          ))}
        </div>
      )}
    </Link>
  );
}
