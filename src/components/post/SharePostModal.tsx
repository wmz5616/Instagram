"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { fmt } from "@/i18n";
import { UserAvatar } from "@/components/common/UserAvatar";
import { CloseIcon, VerifiedBadgeIcon } from "@/components/icons/InstagramIcons";
import type { PostDTO, UserSummary } from "@/types/instagram";

interface SharePostModalProps {
  post: PostDTO | null;
  onClose: () => void;
}

export function SharePostModal({ post, onClose }: SharePostModalProps) {
  const { user, t } = useApp();
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [sentIds, setSentIds] = useState<Record<string, boolean>>({});
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!post) return;
    setSentIds({});
    setNote("");
    const url = query.trim()
      ? `/api/search?q=${encodeURIComponent(query.trim())}`
      : "/api/auth/switch";
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        const list: UserSummary[] = data.users || data.accounts || [];
        setUsers(list.filter((u) => u.id !== user?.id));
      })
      .catch(() => {});
  }, [post, query, user?.id]);

  if (!post) return null;

  const sendToUser = async (target: UserSummary) => {
    const convRes = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId: target.id }),
    });
    if (!convRes.ok) return;
    const { conversationId } = await convRes.json();

    const msgRes = await fetch(`/api/conversations/${conversationId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sharedPostId: post.id,
        content:
          note.trim() ||
          fmt(t.shareModal.sharedPostFallback, { username: post.author.username }),
        messageType: "POST_SHARE",
      }),
    });

    if (msgRes.ok) {
      setSentIds((prev) => ({ ...prev, [target.id]: true }));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[var(--ig-overlay)] flex items-end md:items-center justify-center p-0 md:p-4"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-[440px] rounded-t-2xl md:rounded-2xl bg-[var(--ig-menu-bg)] overflow-hidden border-t md:border border-[var(--ig-subtle-border)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-[var(--ig-secondary-text)]/40" />
        </div>
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--ig-elevated-separator)]">
          <span className="w-6" />
          <h3 className="font-semibold text-[16px]">{t.shareModal.title}</h3>
          <button type="button" onClick={onClose} className="p-1">
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="px-4 py-2.5 border-b border-[var(--ig-elevated-separator)] flex items-center gap-2">
          <span className="text-sm font-semibold">{t.shareModal.to}</span>
          <input
            type="text"
            name="share-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.shareModal.searchPlaceholder}
            className="flex-1 bg-transparent text-sm outline-none"
          />
        </div>

        <div className="max-h-[300px] overflow-y-auto py-2">
          {users.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between px-4 py-2 hover:bg-[var(--ig-hover-bg)]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <UserAvatar src={u.avatarUrl} alt={u.username} size={40} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-sm font-semibold truncate">
                    <span>{u.username}</span>
                    {u.isVerified && <VerifiedBadgeIcon size={12} />}
                  </div>
                  <div className="text-xs text-[var(--ig-secondary-text)] truncate">
                    {u.fullName}
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={sentIds[u.id]}
                onClick={() => sendToUser(u)}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold ${
                  sentIds[u.id]
                    ? "bg-[var(--ig-secondary-bg)] text-[var(--ig-secondary-text)]"
                    : "bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white"
                }`}
              >
                {sentIds[u.id] ? t.shareModal.sent : t.shareModal.send}
              </button>
            </div>
          ))}
        </div>

        <div className="px-4 py-3 border-t border-[var(--ig-elevated-separator)]">
          <input
            type="text"
            name="share-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t.shareModal.writeMessage}
            className="w-full bg-[var(--ig-secondary-bg)] rounded-lg px-3 py-2 text-sm outline-none"
          />
        </div>
      </div>
    </div>
  );
}
