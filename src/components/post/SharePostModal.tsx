"use client";

import React, { useState, useEffect, useRef } from "react";
import { useApp } from "@/context/AppContext";
import { useModalEffect } from "@/hooks/useModalEffect";
import { fmt } from "@/i18n";
import { UserAvatar } from "@/components/common/UserAvatar";
import {
  CloseIcon,
  SearchIcon,
  VerifiedBadgeIcon,
  LinkChainIcon,
  FacebookCircleIcon,
  MessengerCircleIcon,
  WhatsAppIcon,
  EmailIcon,
  ThreadsIcon,
  XSocialIcon,
  ChevronRightIcon,
} from "@/components/icons/InstagramIcons";
import type { PostDTO, UserSummary } from "@/types/instagram";

interface SharePostModalProps {
  post: PostDTO | null;
  onClose: () => void;
}

export function SharePostModal({ post, onClose }: SharePostModalProps) {
  const { user, t } = useApp();
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const actionsRowRef = useRef<HTMLDivElement>(null);

  const updateScrollState = () => {
    const el = actionsRowRef.current;
    if (!el) return;
    setCanScrollRight(el.scrollWidth - el.scrollLeft - el.clientWidth > 6);
  };

  useEffect(() => {
    if (!post || selectedIds.length > 0) return;
    const id = requestAnimationFrame(updateScrollState);
    window.addEventListener("resize", updateScrollState);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [post, selectedIds.length]);

  useEffect(() => {
    if (!post) return;
    setSelectedIds([]);
    setNote("");
    setCopiedLink(false);
    const url = query.trim()
      ? `/api/search?q=${encodeURIComponent(query.trim())}`
      : "/api/auth/switch";
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        const list: UserSummary[] = data.users || data.accounts || [];
        setUsers(list.filter((u) => u.id !== user?.id));
      })
      .catch(() => { });
  }, [post, query, user?.id]);

  useModalEffect(Boolean(post), onClose);

  if (!post) return null;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSendSelected = async () => {
    if (selectedIds.length === 0 || sending) return;
    setSending(true);
    try {
      for (const targetId of selectedIds) {
        const convRes = await fetch("/api/conversations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ targetUserId: targetId }),
        });
        if (!convRes.ok) continue;
        const { conversationId } = await convRes.json();

        await fetch(`/api/conversations/${conversationId}/messages`, {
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
      }
      onClose();
    } finally {
      setSending(false);
    }
  };

  const postUrl =
    typeof window !== "undefined" ? `${window.location.origin}/p/${post.id}` : `/p/${post.id}`;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(postUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const externalTargets = [
    {
      key: "copy",
      label: copiedLink ? t.feed.linkCopied : t.feed.copyLink,
      icon: <LinkChainIcon size={22} />,
      onClick: handleCopyLink,
    },
    {
      key: "facebook",
      label: "Facebook",
      icon: <FacebookCircleIcon size={22} />,
      onClick: () =>
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl)}`,
          "_blank"
        ),
    },
    {
      key: "messenger",
      label: "Messenger",
      icon: <MessengerCircleIcon size={22} />,
      onClick: () =>
        window.open(
          `https://www.messenger.com/`,
          "_blank"
        ),
    },
    {
      key: "whatsapp",
      label: "WhatsApp",
      icon: <WhatsAppIcon size={22} />,
      onClick: () =>
        window.open(
          `https://wa.me/?text=${encodeURIComponent(postUrl)}`,
          "_blank"
        ),
    },
    {
      key: "email",
      label: t.shareModal.email,
      icon: <EmailIcon size={22} />,
      onClick: () => {
        window.location.href = `mailto:?subject=Instagram&body=${encodeURIComponent(postUrl)}`;
      },
    },
    {
      key: "threads",
      label: "Threads",
      icon: <ThreadsIcon size={20} />,
      onClick: () =>
        window.open(
          `https://www.threads.net/intent/post?text=${encodeURIComponent(postUrl)}`,
          "_blank"
        ),
    },
    {
      key: "x",
      label: "X",
      icon: <XSocialIcon size={18} />,
      onClick: () =>
        window.open(
          `https://twitter.com/intent/tweet?url=${encodeURIComponent(postUrl)}`,
          "_blank"
        ),
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[60] bg-[var(--ig-overlay)] flex items-end md:items-center justify-center p-0 md:p-4"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-[548px] max-h-[85vh] md:max-h-[780px] rounded-t-[24px] md:rounded-[24px] bg-[var(--ig-elevated-bg)] border-t md:border border-[var(--ig-subtle-border)] overflow-hidden flex flex-col ios-safe-pb md:pb-0"
        style={{ boxShadow: "var(--ig-shadow)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-[var(--ig-secondary-text)]/40" />
        </div>

        <div className="relative h-[56px] px-5 flex items-center justify-center shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.feed.cancel}
            className="absolute left-5 p-1 text-[var(--ig-primary-text)] hover:opacity-70"
          >
            <CloseIcon size={20} />
          </button>
          <h3 className="font-bold text-[16px] text-[var(--ig-primary-text)]">
            {t.shareModal.title}
          </h3>
        </div>

        <div className="px-4 pb-3 shrink-0">
          <div className="flex items-center gap-2.5 h-[40px] px-3.5 rounded-[12px] bg-[var(--ig-secondary-bg)]">
            <SearchIcon size={16} className="text-[var(--ig-secondary-text)] shrink-0" />
            <input
              type="text"
              name="share-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.explore.searchPlaceholder}
              className="flex-1 bg-transparent text-[15px] text-[var(--ig-primary-text)] placeholder:text-[var(--ig-secondary-text)] outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-[var(--ig-secondary-text)] hover:text-[var(--ig-primary-text)]"
              >
                <CloseIcon size={12} />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-3 min-h-[260px]">
          {users.length === 0 ? (
            <div className="py-16 text-center text-[14px] text-[var(--ig-secondary-text)]">
              {t.explore.noResults}
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-x-4 gap-y-5">
              {users.map((u) => {
                const isSelected = selectedIds.includes(u.id);
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => toggleSelect(u.id)}
                    className="flex flex-col items-center text-center group"
                  >
                    <div className="relative mb-2">
                      <div
                        className={`rounded-full p-[2px] transition-transform group-hover:scale-[1.03] ${isSelected ? "ring-2 ring-[var(--ig-primary-button)]" : ""
                          }`}
                      >
                        <UserAvatar src={u.avatarUrl} alt={u.username} size={72} />
                      </div>
                      {isSelected && (
                        <span className="absolute bottom-0 right-0 w-[22px] h-[22px] rounded-full bg-[var(--ig-primary-button)] text-white border-2 border-[var(--ig-elevated-bg)] flex items-center justify-center text-[12px] font-bold">
                          ✓
                        </span>
                      )}
                    </div>
                    <div className="w-full text-[13px] leading-[17px] text-[var(--ig-primary-text)] line-clamp-2 break-words">
                      <span>{u.fullName || u.username}</span>
                      {u.isVerified && (
                        <VerifiedBadgeIcon
                          size={12}
                          className="inline-block ml-1 align-[-1px]"
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {selectedIds.length > 0 ? (
          <div className="px-5 py-4 border-t border-[var(--ig-elevated-separator)] space-y-3 shrink-0">
            <input
              type="text"
              name="share-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.shareModal.writeMessage}
              className="w-full bg-transparent text-[14px] text-[var(--ig-primary-text)] placeholder:text-[var(--ig-secondary-text)] outline-none py-1"
            />
            <button
              type="button"
              disabled={sending}
              onClick={handleSendSelected}
              className="w-full h-[40px] rounded-[10px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] disabled:opacity-50 text-white text-[15px] font-semibold transition-colors"
            >
              {t.shareModal.send}
            </button>
          </div>
        ) : (
          <div className="relative px-4 pt-3 pb-5 border-t border-[var(--ig-elevated-separator)]/70 shrink-0">
            <div
              ref={actionsRowRef}
              onScroll={updateScrollState}
              onWheel={(e) => {
                if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                  e.currentTarget.scrollLeft += e.deltaY;
                }
              }}
              className="flex items-start justify-between sm:justify-start gap-4 overflow-x-auto no-scrollbar"
            >
              {externalTargets.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={item.onClick}
                  className="flex flex-col items-center gap-2 shrink-0 w-[60px] group"
                >
                  <span className="w-[52px] h-[52px] rounded-full bg-[var(--ig-secondary-bg)] group-hover:bg-[var(--ig-highlight-hover)] text-[var(--ig-primary-text)] flex items-center justify-center transition-colors">
                    {item.icon}
                  </span>
                  <span className="text-[12px] leading-[15px] text-[var(--ig-primary-text)] text-center truncate w-full">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
            {canScrollRight && (
              <button
                type="button"
                onClick={() =>
                  actionsRowRef.current?.scrollBy({ left: 180, behavior: "smooth" })
                }
                aria-label="Scroll right"
                className="hidden sm:flex absolute right-3 top-[28px] w-7 h-7 rounded-full bg-white text-black shadow-md items-center justify-center hover:scale-105 transition-transform"
              >
                <ChevronRightIcon size={16} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
