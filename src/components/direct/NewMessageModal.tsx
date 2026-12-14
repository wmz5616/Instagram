"use client";

import React, { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { useModalEffect } from "@/hooks/useModalEffect";
import { UserAvatar } from "@/components/common/UserAvatar";
import {
  BackArrowIcon,
  CloseIcon,
  VerifiedBadgeIcon,
} from "@/components/icons/InstagramIcons";
import { SettingsCheckIcon } from "@/components/icons/SettingsIcons";
import type { UserSummary } from "@/types/instagram";

interface NewMessageModalProps {
  open: boolean;
  onClose: () => void;
  onStartChat: (targetUserIds: string[]) => Promise<void>;
}

export function NewMessageModal({
  open,
  onClose,
  onStartChat,
}: NewMessageModalProps) {
  const { user, t } = useApp();
  const [query, setQuery] = useState("");
  const [candidates, setCandidates] = useState<UserSummary[]>([]);
  const [selected, setSelected] = useState<UserSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setSelected([]);
      return;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      const endpoint = query.trim()
        ? `/api/search?q=${encodeURIComponent(query.trim())}`
        : `/api/users/close-friends?q=`;
      fetch(endpoint, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          const list: UserSummary[] = (data?.users || []).filter(
            (u: UserSummary) => u.id !== user?.id
          );
          setCandidates(list);
        })
        .finally(() => setLoading(false));
    }, 120);
    return () => clearTimeout(timer);
  }, [open, query, user?.id]);

  useModalEffect(open, onClose);

  if (!open || !user) return null;

  const isSelected = (id: string) => selected.some((u) => u.id === id);

  const toggleSelect = (u: UserSummary) => {
    setSelected((prev) =>
      prev.some((x) => x.id === u.id) ? prev.filter((x) => x.id !== u.id) : [...prev, u]
    );
  };

  const handleConfirmChat = async () => {
    if (selected.length === 0 || creating) return;
    setCreating(true);
    try {
      await onStartChat(selected.map((u) => u.id));
      onClose();
    } finally {
      setCreating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-[var(--ig-overlay)] flex items-center justify-center p-0 md:p-4"
      onClick={onClose}
    >
      <div
        className="w-full h-[100dvh] md:h-[580px] md:max-w-[548px] rounded-none md:rounded-[16px] bg-[var(--ig-primary-bg)] md:bg-[var(--ig-menu-bg)] border-0 md:border border-[var(--ig-subtle-border)] flex flex-col overflow-hidden ios-safe-pt ios-safe-pb md:pt-0 md:pb-0"
        style={{ boxShadow: "var(--ig-shadow)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Official 44px Header: <- (mobile) | 新消息 | 聊天 / X */}
        <div className="h-[46px] px-4 border-b border-[var(--ig-separator)] flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.more.back}
            className="md:hidden w-10 h-8 -ml-1 flex items-center justify-start text-[var(--ig-primary-text)] active:opacity-60"
          >
            <BackArrowIcon size={24} />
          </button>
          <span className="hidden md:inline-block w-10" />

          <h3 className="font-bold text-[17px] leading-[22px] text-[var(--ig-primary-text)]">
            {t.direct.newMessage}
          </h3>

          <button
            type="button"
            disabled={selected.length === 0 || creating}
            onClick={handleConfirmChat}
            className={`md:hidden w-12 text-right text-[15px] font-semibold ${
              selected.length > 0 && !creating
                ? "text-[var(--ig-link-text)]"
                : "text-[var(--ig-primary-button-disabled)]"
            }`}
          >
            {t.direct.chatBtn}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.feed.cancel}
            className="hidden md:flex w-10 h-8 items-center justify-end text-[var(--ig-primary-text)] hover:opacity-70"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        {/* Official `发给：` Row with Multi-Select Chips & Search Input */}
        <div className="px-4 py-2.5 border-b border-[var(--ig-separator)] flex items-center flex-wrap gap-2 shrink-0">
          <span className="text-[15px] font-semibold text-[var(--ig-primary-text)] shrink-0">
            {t.direct.to}
          </span>
          {selected.map((u) => (
            <span
              key={u.id}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--ig-primary-button)]/15 text-[var(--ig-link-text)] text-[13px] font-semibold"
            >
              <span>{u.username}</span>
              <button
                type="button"
                onClick={() => toggleSelect(u)}
                aria-label={t.feed.delete}
                className="text-xs hover:opacity-70"
              >
                ✕
              </button>
            </span>
          ))}
          <input
            type="text"
            name="dm-new-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.direct.searchPlaceholder}
            autoFocus
            className="flex-1 min-w-[120px] bg-transparent text-[15px] text-[var(--ig-primary-text)] placeholder:text-[var(--ig-secondary-text)] outline-none py-0.5"
          />
        </div>

        {/* Official Recipient List: Full Name Bold (Line 1) + Username Gray (Line 2) + Radio Circle */}
        <div className="flex-1 overflow-y-auto py-2">
          {!query.trim() && (
            <div className="px-4 pt-2 pb-1.5 text-[14px] font-semibold text-[var(--ig-primary-text)]">
              {t.direct.suggested}
            </div>
          )}

          {loading ? (
            <div className="px-4 space-y-3 py-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full ig-skeleton shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3.5 w-32 rounded ig-skeleton" />
                    <div className="h-3 w-24 rounded ig-skeleton" />
                  </div>
                </div>
              ))}
            </div>
          ) : candidates.length === 0 ? (
            <div className="py-12 text-center text-[14px] text-[var(--ig-secondary-text)]">
              {t.explore.noResults}
            </div>
          ) : (
            candidates.map((u) => {
              const checked = isSelected(u.id);
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => toggleSelect(u)}
                  className="w-full flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[var(--ig-hover-bg)] text-left transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar src={u.avatarUrl} alt={u.username} size={44} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 text-[15px] leading-[20px] font-semibold text-[var(--ig-primary-text)] truncate">
                        <span className="truncate">{u.fullName || u.username}</span>
                        {u.isVerified && <VerifiedBadgeIcon size={13} className="shrink-0" />}
                      </div>
                      <div className="text-[14px] leading-[20px] text-[var(--ig-secondary-text)] truncate">
                        {u.username}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`w-[24px] h-[24px] rounded-full shrink-0 flex items-center justify-center transition-colors ${
                      checked
                        ? "bg-[var(--ig-primary-button)] text-white border border-transparent"
                        : "border border-[var(--ig-secondary-text)]/55"
                    }`}
                  >
                    {checked && <SettingsCheckIcon size={13} />}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Desktop & Mobile Bottom Primary `聊天` CTA */}
        <div className="p-4 border-t border-[var(--ig-separator)] shrink-0">
          <button
            type="button"
            disabled={selected.length === 0 || creating}
            onClick={handleConfirmChat}
            className="w-full h-[42px] rounded-[10px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] disabled:bg-[var(--ig-primary-button-disabled)] disabled:cursor-not-allowed text-white text-[15px] font-semibold transition-colors"
          >
            {t.direct.chatBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
