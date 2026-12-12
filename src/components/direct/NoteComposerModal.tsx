"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { UserAvatar } from "@/components/common/UserAvatar";
import {
  CloseIcon,
  ChevronDownIcon,
  VerifiedBadgeIcon,
} from "@/components/icons/InstagramIcons";
import {
  SettingsCloseFriendsIcon,
  SettingsEditProfileIcon,
  SettingsCheckIcon,
} from "@/components/icons/SettingsIcons";
import { formatRelativeTime } from "@/lib/format";
import type { UserNoteDTO } from "@/types/instagram";

const NOTE_EMOJIS = ["✨", "🎵", "☕", "❤️", "🎀", "🔥", "🌙", "💕", "🎧", "🌸"];

interface NoteComposerModalProps {
  open: boolean;
  existingNote: UserNoteDTO | null;
  viewingPeerNote: UserNoteDTO | null;
  onClose: () => void;
  onNoteUpdated: (note: UserNoteDTO | null) => void;
  onReplyToPeerNote?: (peerUserId: string, replyText: string, noteText?: string) => Promise<void>;
}

export function NoteComposerModal({
  open,
  existingNote,
  viewingPeerNote,
  onClose,
  onNoteUpdated,
  onReplyToPeerNote,
}: NoteComposerModalProps) {
  const { user, t, locale } = useApp();
  const [mode, setMode] = useState<"compose" | "actions">("compose");
  const [text, setText] = useState("");
  const [audience, setAudience] = useState<"mutual_followers" | "close_friends">("mutual_followers");
  const [audienceOpen, setAudienceOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replySending, setReplySending] = useState(false);

  useEffect(() => {
    if (!open) return;
    setAudienceOpen(false);
    setReplyText("");
    if (viewingPeerNote) {
      return;
    }
    if (existingNote) {
      setMode("actions");
      setText(existingNote.text);
      setAudience(existingNote.audience);
    } else {
      setMode("compose");
      setText("");
      setAudience("mutual_followers");
    }
  }, [open, existingNote, viewingPeerNote]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !user) return null;

  const handleShareNote = async () => {
    const trimmed = text.trim();
    if (!trimmed || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed, audience }),
      });
      if (res.ok) {
        const data = await res.json();
        onNoteUpdated(data.note || null);
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNote = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/notes", { method: "DELETE" });
      if (res.ok) {
        onNoteUpdated(null);
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReplyPeer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!viewingPeerNote || !replyText.trim() || !onReplyToPeerNote || replySending) return;
    setReplySending(true);
    try {
      await onReplyToPeerNote(viewingPeerNote.user.id, replyText.trim(), viewingPeerNote.text);
      setReplyText("");
      onClose();
    } finally {
      setReplySending(false);
    }
  };

  if (viewingPeerNote) {
    const isCloseFriendNote = viewingPeerNote.audience === "close_friends";
    return (
      <div
        className="fixed inset-0 z-50 bg-[var(--ig-overlay)] flex items-end md:items-center justify-center p-0 md:p-4"
        onClick={onClose}
      >
        <div
          className="w-full md:max-w-[400px] rounded-t-[20px] md:rounded-[16px] bg-[var(--ig-menu-bg)] border-t md:border border-[var(--ig-subtle-border)] p-6 flex flex-col items-center space-y-5"
          style={{ boxShadow: "var(--ig-shadow)" }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="w-full flex items-center justify-between">
            <span className="w-6" />
            <div className="flex flex-col items-center min-w-0">
              <Link
                href={`/${encodeURIComponent(viewingPeerNote.user.username)}`}
                onClick={onClose}
                className="flex items-center gap-1 text-[15px] font-semibold hover:opacity-75 truncate"
              >
                <span className="truncate">{viewingPeerNote.user.username}</span>
                {viewingPeerNote.user.isVerified && <VerifiedBadgeIcon size={13} className="shrink-0" />}
              </Link>
              <span className="text-[12px] text-[var(--ig-secondary-text)]">
                {formatRelativeTime(viewingPeerNote.createdAt, locale)}
                {isCloseFriendNote ? ` · ${t.settings.menu.closeFriends}` : ""}
              </span>
            </div>
            <button type="button" onClick={onClose} aria-label={t.feed.cancel} className="p-1 hover:opacity-70">
              <CloseIcon size={18} />
            </button>
          </div>

          <div className="relative pt-12 flex flex-col items-center">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 min-w-[90px] max-w-[240px] px-4 py-2.5 rounded-[18px] bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)] shadow-md text-[14px] leading-[19px] text-center break-words">
              {viewingPeerNote.text}
              <span className="absolute -bottom-1.5 left-5 w-3 h-3 rounded-full bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)]" />
              <span className="absolute -bottom-3 left-7 w-1.5 h-1.5 rounded-full bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)]" />
            </div>
            <div
              className={`rounded-full p-[3px] ${
                isCloseFriendNote ? "ring-2 ring-emerald-500" : ""
              }`}
            >
              <UserAvatar
                src={viewingPeerNote.user.avatarUrl}
                alt={viewingPeerNote.user.username}
                size={88}
              />
            </div>
          </div>

          {onReplyToPeerNote && (
            <form onSubmit={handleReplyPeer} className="w-full flex items-center gap-2">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={t.direct.replyToNote}
                className="flex-1 h-[42px] px-4 rounded-full border border-[var(--ig-separator)] bg-transparent text-[14px] outline-none focus:border-[var(--ig-primary-text)]"
              />
              <button
                type="submit"
                disabled={!replyText.trim() || replySending}
                className="px-4 h-[42px] rounded-full bg-[var(--ig-primary-button)] disabled:opacity-40 text-white text-[14px] font-semibold"
              >
                {t.direct.send}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  if (mode === "actions" && existingNote) {
    return (
      <div
        className="fixed inset-0 z-50 bg-[var(--ig-overlay)] flex items-end md:items-center justify-center p-0 md:p-4"
        onClick={onClose}
      >
        <div
          className="w-full md:max-w-[380px] rounded-t-[20px] md:rounded-[16px] bg-[var(--ig-menu-bg)] border-t md:border border-[var(--ig-subtle-border)] overflow-hidden"
          style={{ boxShadow: "var(--ig-shadow)" }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6 flex flex-col items-center space-y-4">
            <div className="relative pt-12 flex flex-col items-center">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 min-w-[90px] max-w-[230px] px-4 py-2.5 rounded-[18px] bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)] shadow-md text-[14px] leading-[19px] text-center break-words">
                {existingNote.text}
                <span className="absolute -bottom-1.5 left-5 w-3 h-3 rounded-full bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)]" />
                <span className="absolute -bottom-3 left-7 w-1.5 h-1.5 rounded-full bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)]" />
              </div>
              <div
                className={`rounded-full p-[3px] ${
                  existingNote.audience === "close_friends" ? "ring-2 ring-emerald-500" : ""
                }`}
              >
                <UserAvatar src={user.avatarUrl} alt={user.username} size={88} />
              </div>
            </div>
            <div className="text-[12px] text-[var(--ig-secondary-text)] text-center">
              {t.direct.sharedWith}{" "}
              <span className="font-semibold text-[var(--ig-primary-text)]">
                {existingNote.audience === "close_friends"
                  ? t.settings.menu.closeFriends
                  : t.direct.mutualFollowers}
              </span>
              {" · "}
              <span>{formatRelativeTime(existingNote.createdAt, locale)}</span>
            </div>
          </div>

          <div className="border-t border-[var(--ig-elevated-separator)] divide-y divide-[var(--ig-elevated-separator)]">
            <button
              type="button"
              onClick={() => {
                setText("");
                setMode("compose");
              }}
              className="w-full h-[48px] text-[15px] font-semibold text-[var(--ig-link-text)] hover:bg-[var(--ig-hover-bg)]"
            >
              {t.direct.leaveNewNote}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleDeleteNote}
              className="w-full h-[48px] text-[15px] font-semibold text-[var(--ig-destructive)] hover:bg-[var(--ig-hover-bg)]"
            >
              {t.direct.deleteNote}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full h-[48px] text-[15px] text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)]"
            >
              {t.feed.cancel}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[var(--ig-overlay)] flex items-center justify-center p-0 md:p-4"
      onClick={onClose}
    >
      <div
        className="w-full h-[100dvh] md:h-[520px] md:max-w-[440px] rounded-none md:rounded-[16px] bg-[var(--ig-primary-bg)] md:bg-[var(--ig-menu-bg)] border-0 md:border border-[var(--ig-subtle-border)] flex flex-col overflow-hidden"
        style={{ boxShadow: "var(--ig-shadow)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-[46px] px-4 border-b border-[var(--ig-separator)] flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.feed.cancel}
            className="w-10 h-8 -ml-1 flex items-center justify-start text-[var(--ig-primary-text)] active:opacity-60"
          >
            <CloseIcon size={20} />
          </button>
          <h2 className="text-[17px] leading-[22px] font-bold text-[var(--ig-primary-text)]">
            {t.direct.newNote}
          </h2>
          <button
            type="button"
            disabled={!text.trim() || saving}
            onClick={handleShareNote}
            className={`w-12 text-right text-[15px] font-semibold transition-colors ${
              text.trim() && !saving
                ? "text-[var(--ig-link-text)] hover:text-[var(--ig-link-hover)] cursor-pointer"
                : "text-[var(--ig-primary-button-disabled)] cursor-not-allowed"
            }`}
          >
            {t.createModal.share}
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-6 pb-12">
          <div className="relative pt-16 flex flex-col items-center">
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 w-[236px] rounded-[20px] bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)] px-4 py-2.5 z-10"
              style={{ boxShadow: "0 4px 16px rgba(12, 16, 20, 0.12)" }}
            >
              <textarea
                autoFocus
                rows={2}
                maxLength={60}
                value={text}
                onChange={(e) => setText(e.target.value.replace(/\r?\n/g, " "))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && text.trim()) {
                    e.preventDefault();
                    handleShareNote();
                  }
                }}
                placeholder={t.direct.notePlaceholder}
                aria-label={t.direct.newNote}
                className="w-full bg-transparent text-center text-[15px] leading-[20px] text-[var(--ig-primary-text)] placeholder:text-[var(--ig-secondary-text)] outline-none resize-none overflow-hidden"
              />
              <span className="absolute -bottom-1.5 left-6 w-3 h-3 rounded-full bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)]" />
              <span className="absolute -bottom-3 left-8 w-1.5 h-1.5 rounded-full bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)]" />
            </div>

            <div
              className={`rounded-full p-[3px] ${
                audience === "close_friends" ? "ring-2 ring-emerald-500" : ""
              }`}
            >
              <UserAvatar src={user.avatarUrl} alt={user.username} size={104} />
            </div>
          </div>

          <div className="mt-4 text-[12px] text-[var(--ig-secondary-text)]">
            {text.length}/60
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-1.5 max-w-[300px]">
            {NOTE_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setText((prev) => (prev + em).slice(0, 60))}
                className="w-8 h-8 rounded-full hover:bg-[var(--ig-hover-bg)] text-[17px] flex items-center justify-center"
              >
                {em}
              </button>
            ))}
          </div>

          <div className="relative mt-10">
            <button
              type="button"
              onClick={() => setAudienceOpen((o) => !o)}
              className="flex items-center gap-1.5 text-[14px] text-[var(--ig-primary-text)] px-3 py-2 rounded-[10px] hover:bg-[var(--ig-hover-bg)] transition-colors"
            >
              {audience === "close_friends" ? (
                <SettingsCloseFriendsIcon size={17} className="text-emerald-500 shrink-0" />
              ) : (
                <SettingsEditProfileIcon size={17} className="text-[var(--ig-primary-text)] shrink-0" />
              )}
              <span className="text-[var(--ig-secondary-text)]">{t.direct.sharedWith}</span>
              <span className="font-semibold">
                {audience === "close_friends"
                  ? t.settings.menu.closeFriends
                  : t.direct.mutualFollowers}
              </span>
              <ChevronDownIcon size={12} className="shrink-0" />
            </button>

            {audienceOpen && (
              <div
                className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-[250px] rounded-[14px] bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)] p-1.5 z-20"
                style={{ boxShadow: "var(--ig-shadow)" }}
              >
                {(
                  [
                    { id: "mutual_followers", label: t.direct.mutualFollowers },
                    { id: "close_friends", label: t.settings.menu.closeFriends },
                  ] as const
                ).map((opt) => {
                  const selected = audience === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setAudience(opt.id);
                        setAudienceOpen(false);
                      }}
                      className="flex items-center justify-between w-full px-3 py-2.5 rounded-[10px] hover:bg-[var(--ig-hover-bg)] text-[14px] text-left"
                    >
                      <span className="font-medium">{opt.label}</span>
                      <span
                        className={`w-[20px] h-[20px] rounded-full flex items-center justify-center ${
                          selected
                            ? "bg-[var(--ig-primary-text)] text-[var(--ig-primary-bg)]"
                            : "border border-[var(--ig-secondary-text)]/55"
                        }`}
                      >
                        {selected && <SettingsCheckIcon size={11} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
