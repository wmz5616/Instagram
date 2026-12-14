"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import {
  MessengerIcon,
  ExpandWindowIcon,
  CloseIcon,
  NewMessageIcon,
  ChevronLeftIcon,
  VerifiedBadgeIcon,
  HeartIcon,
  EmojiIcon,
  StickerIcon,
  ImageUploadIcon,
} from "@/components/icons/InstagramIcons";
import { UserAvatar } from "@/components/common/UserAvatar";
import { NewMessageModal } from "@/components/direct/NewMessageModal";
import { ChatPickerPopover, type ChatPickerTab } from "@/components/direct/ChatPickerPopover";
import { StickerArtwork } from "@/components/direct/StickerArtwork";
import { formatRelativeTime } from "@/lib/format";
import type { ConversationDTO, MessageDTO } from "@/types/instagram";

export function FloatingMessagesPill() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, unreadMessages, setUnreadMessages, subscribeRealtimeMessage, t, locale } = useApp();

  const [conversations, setConversations] = useState<ConversationDTO[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageDTO[]>([]);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTab, setPickerTab] = useState<ChatPickerTab>("emoji");
  const [sendError, setSendError] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement>(null);
  const miniInputRef = useRef<HTMLInputElement>(null);
  const miniFileRef = useRef<HTMLInputElement>(null);
  const miniPickerRef = useRef<HTMLDivElement>(null);
  const isComposingRef = useRef(false);

  useEffect(() => {
    if (!pickerOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (miniPickerRef.current && !miniPickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPickerOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [pickerOpen]);

  const isHidden = pathname.startsWith("/direct") || !user;

  const fetchConversations = async () => {
    try {
      const r = await fetch("/api/conversations", { cache: "no-store" });
      if (!r.ok) return;
      const data = await r.json();
      const list = (data.conversations || []) as ConversationDTO[];
      setConversations(list);
      const totalUnread = list.reduce((sum, c) => sum + c.unreadCount, 0);
      setUnreadMessages(totalUnread);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (isHidden) {
      setExpanded(false);
      setActiveConvId(null);
      return;
    }
    fetchConversations();
  }, [isHidden, user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!expanded || !activeConvId || !user) return;
    setLoadingMsgs(true);
    fetch(`/api/conversations/${activeConvId}/messages`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { messages: [] }))
      .then((data) => {
        setMessages(data.messages || []);
        setConversations((prev) =>
          prev.map((c) => (c.id === activeConvId ? { ...c, unreadCount: 0 } : c))
        );
      })
      .catch(() => { })
      .finally(() => {
        setLoadingMsgs(false);
        setTimeout(() => endRef.current?.scrollIntoView({ behavior: "auto" }), 40);
      });
  }, [expanded, activeConvId, user]);

  useEffect(() => {
    if (isHidden) return;
    return subscribeRealtimeMessage(({ conversationId, message }) => {
      if (expanded && conversationId === activeConvId) {
        setMessages((prev) =>
          prev.some((m) => m.id === message.id) ? prev : [...prev, message]
        );
        setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 40);
      }
      fetchConversations();
    });
  }, [isHidden, expanded, activeConvId, subscribeRealtimeMessage]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isHidden) return null;

  const recentPeers = conversations
    .map((c) => c.otherUsers[0])
    .filter(Boolean)
    .slice(0, 3);

  const activeConv = conversations.find((c) => c.id === activeConvId) ?? null;
  const activePeer = activeConv?.otherUsers[0] ?? null;

  const sendMiniMessage = async (payload: {
    content?: string;
    stickerId?: string;
    mediaUrl?: string;
    messageType: "TEXT" | "IMAGE" | "STICKER" | "HEART";
  }) => {
    if (!activeConvId || sending) return;
    setSending(true);
    setSendError(null);
    try {
      const res = await fetch(`/api/conversations/${activeConvId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setMessages((prev) =>
          prev.some((m) => m.id === data.message.id) ? prev : [...prev, data.message]
        );
        if (payload.messageType === "TEXT") setDraft("");
        if (payload.messageType === "STICKER") setPickerOpen(false);
        fetchConversations();
        setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 40);
      } else {
        const errData = await res.json().catch(() => null);
        setSendError(errData?.error || t.direct.sendFailed);
      }
    } catch {
      setSendError(t.direct.sendFailed);
    } finally {
      setSending(false);
    }
  };

  const handleMiniImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !activeConvId) return;
    setSending(true);
    setSendError(null);
    try {
      const form = new FormData();
      form.append("folder", "messages");
      form.append("file", file);
      const up = await fetch("/api/upload", { method: "POST", body: form });
      if (!up.ok) {
        setSendError(t.createModal.uploadFailed);
        return;
      }
      const data = await up.json();
      const url: string | undefined = data.file?.url || data.url;
      if (!url) {
        setSendError(t.createModal.uploadFailed);
        return;
      }
      const res = await fetch(`/api/conversations/${activeConvId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaUrl: url, messageType: "IMAGE" }),
      });
      if (res.ok) {
        const sent = await res.json();
        setMessages((prev) =>
          prev.some((m) => m.id === sent.message.id) ? prev : [...prev, sent.message]
        );
        fetchConversations();
        setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 40);
      } else {
        setSendError(t.direct.sendFailed);
      }
    } catch {
      setSendError(t.direct.sendFailed);
    } finally {
      setSending(false);
    }
  };

  const handleStartNewChat = async (targetUserIds: string[]) => {
    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        targetUserIds.length === 1
          ? { targetUserId: targetUserIds[0] }
          : { targetUserIds }
      ),
    });
    if (res.ok) {
      const { conversationId } = await res.json();
      await fetchConversations();
      setActiveConvId(conversationId);
      setExpanded(true);
    }
  };

  return (
    <>
      {!expanded ? (
        <button
          type="button"
          onClick={() => {
            setExpanded(true);
            fetchConversations();
          }}
          className="hidden md:flex fixed right-8 bottom-8 z-30 min-w-[251px] h-[56px] px-4 rounded-[44px] bg-[var(--ig-elevated-bg)] hover:bg-[var(--ig-highlight-hover)] border border-[var(--ig-subtle-border)] items-center justify-between gap-4 transition-colors cursor-pointer"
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
            <span className="text-[17px] leading-[20px] font-bold tracking-tight">
              {t.nav.messages}
            </span>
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
        </button>
      ) : (
        <div
          className="hidden md:flex flex-col fixed right-8 bottom-6 z-40 w-[356px] h-[520px] rounded-[16px] bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)] overflow-hidden"
          style={{ boxShadow: "0 8px 36px rgba(0, 0, 0, 0.42)" }}
        >
          {activeConv && activePeer ? (
            <>
              <div className="h-[56px] px-3.5 border-b border-[var(--ig-elevated-separator)] flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => setActiveConvId(null)}
                    aria-label={t.more.back}
                    className="p-1 text-[var(--ig-primary-text)] hover:opacity-70 shrink-0"
                  >
                    <ChevronLeftIcon size={20} />
                  </button>
                  <Link
                    href={`/${encodeURIComponent(activePeer.username)}`}
                    className="flex items-center gap-2.5 min-w-0"
                  >
                    <UserAvatar src={activePeer.avatarUrl} alt={activePeer.username} size={32} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 text-[14px] font-semibold truncate">
                        <span className="truncate">
                          {activeConv.title || activePeer.fullName || activePeer.username}
                        </span>
                        {!activeConv.isGroup && activePeer.isVerified && (
                          <VerifiedBadgeIcon size={12} className="shrink-0" />
                        )}
                      </div>
                      <div className="text-[11px] text-[var(--ig-secondary-text)] truncate">
                        {activePeer.username}
                      </div>
                    </div>
                  </Link>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setExpanded(false);
                      router.push(`/direct/inbox?conv=${activeConv.id}`);
                    }}
                    aria-label="Open full inbox"
                    className="p-1.5 text-[var(--ig-primary-text)] hover:opacity-70"
                  >
                    <ExpandWindowIcon size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExpanded(false);
                      setActiveConvId(null);
                    }}
                    aria-label={t.feed.cancel}
                    className="p-1.5 text-[var(--ig-primary-text)] hover:opacity-70"
                  >
                    <CloseIcon size={18} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5">
                {loadingMsgs ? (
                  <div className="py-10 text-center text-xs text-[var(--ig-secondary-text)]">
                    {t.direct.loadingMessages}
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMine = m.senderId === user.id;
                    return (
                      <div
                        key={m.id}
                        className={`flex items-end gap-2 ${isMine ? "justify-end" : "justify-start"
                          }`}
                      >
                        {!isMine && (
                          <UserAvatar
                            src={m.sender.avatarUrl}
                            alt={m.sender.username}
                            size={24}
                          />
                        )}
                        {m.messageType === "HEART" ? (
                          <div className="text-3xl leading-none py-0.5 ig-sticker-pop">❤️</div>
                        ) : m.messageType === "STICKER" && m.content ? (
                          <div className="py-0.5 ig-sticker-pop">
                            <StickerArtwork stickerId={m.content} size={86} />
                          </div>
                        ) : m.messageType === "IMAGE" && m.mediaUrl ? (
                          <img
                            src={m.mediaUrl}
                            alt="Attachment"
                            className="max-w-[190px] max-h-[220px] rounded-2xl object-cover border border-[var(--ig-separator)]"
                          />
                        ) : (
                          <div
                            className={`max-w-[75%] px-3.5 py-2 rounded-[18px] text-[13px] leading-[18px] break-words ${isMine
                                ? "bg-[var(--ig-message-self)] text-white"
                                : "bg-[var(--ig-message-other)] text-[var(--ig-primary-text)]"
                              }`}
                          >
                            {m.content || (m.messageType === "POST_SHARE" ? t.direct.sharedPost : "")}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
                <div ref={endRef} />
              </div>

              <div ref={miniPickerRef} className="p-3 border-t border-[var(--ig-elevated-separator)] shrink-0 relative">
                {sendError && (
                  <div className="mb-1.5 text-[11px] text-[var(--ig-destructive)] px-1 truncate">
                    {sendError}
                  </div>
                )}

                <ChatPickerPopover
                  open={pickerOpen}
                  tab={pickerTab}
                  onTabChange={setPickerTab}
                  onSelectEmoji={(em) => {
                    setDraft((prev) => prev + em);
                    miniInputRef.current?.focus();
                  }}
                  onSelectSticker={(stickerId) =>
                    sendMiniMessage({ stickerId, messageType: "STICKER" })
                  }
                  onClose={() => setPickerOpen(false)}
                  compact
                />

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (isComposingRef.current) return;
                    if (draft.trim()) {
                      sendMiniMessage({ content: draft.trim(), messageType: "TEXT" });
                    }
                  }}
                >
                  <div className="flex items-center gap-2 h-[38px] px-3 rounded-full border border-[var(--ig-elevated-separator)] bg-[var(--ig-primary-bg)]">
                    <button
                      type="button"
                      onClick={() => {
                        if (pickerOpen && pickerTab === "emoji") setPickerOpen(false);
                        else {
                          setPickerTab("emoji");
                          setPickerOpen(true);
                        }
                      }}
                      className="text-[var(--ig-primary-text)] hover:opacity-70 shrink-0"
                      aria-label={t.direct.emojiTab}
                    >
                      <EmojiIcon size={18} />
                    </button>
                    <input
                      ref={miniInputRef}
                      type="text"
                      value={draft}
                      onCompositionStart={() => {
                        isComposingRef.current = true;
                      }}
                      onCompositionEnd={() => {
                        isComposingRef.current = false;
                      }}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder={t.direct.messagePlaceholder}
                      className="flex-1 min-w-0 bg-transparent text-[13px] outline-none placeholder:text-[var(--ig-secondary-text)]"
                    />
                    {draft.trim() ? (
                      <button
                        type="submit"
                        disabled={sending}
                        className="text-[13px] font-semibold text-[var(--ig-link-text)] hover:text-[var(--ig-link-hover)] shrink-0"
                      >
                        {t.direct.send}
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          ref={miniFileRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          onChange={handleMiniImageUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => sendMiniMessage({ messageType: "HEART" })}
                          className="text-[var(--ig-primary-text)] hover:opacity-70"
                          aria-label={t.direct.sendHeart}
                        >
                          <HeartIcon size={17} />
                        </button>
                        <button
                          type="button"
                          onClick={() => miniFileRef.current?.click()}
                          className="text-[var(--ig-primary-text)] hover:opacity-70"
                          aria-label={t.direct.sendPhoto}
                        >
                          <ImageUploadIcon size={17} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (pickerOpen && pickerTab === "sticker") setPickerOpen(false);
                            else {
                              setPickerTab("sticker");
                              setPickerOpen(true);
                            }
                          }}
                          className="text-[var(--ig-primary-text)] hover:opacity-70"
                          aria-label={t.direct.stickerTab}
                        >
                          <StickerIcon size={17} />
                        </button>
                      </div>
                    )}
                  </div>
                </form>
              </div>
            </>
          ) : (
            <div className="relative flex-1 flex flex-col min-h-0">
              <div className="h-[56px] px-4 border-b border-[var(--ig-elevated-separator)] flex items-center justify-between shrink-0">
                <h3 className="text-[16px] font-bold text-[var(--ig-primary-text)]">
                  {t.nav.messages}
                </h3>
                <div className="flex items-center gap-1.5">
                  <Link
                    href="/direct/inbox"
                    onClick={() => setExpanded(false)}
                    aria-label="Open full messages"
                    className="p-1.5 text-[var(--ig-primary-text)] hover:opacity-70"
                  >
                    <ExpandWindowIcon size={18} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setExpanded(false)}
                    aria-label={t.feed.cancel}
                    className="p-1.5 text-[var(--ig-primary-text)] hover:opacity-70"
                  >
                    <CloseIcon size={18} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto py-2">
                {conversations.length === 0 ? (
                  <div className="py-16 px-6 text-center text-[13px] text-[var(--ig-secondary-text)]">
                    {t.direct.emptyList}
                  </div>
                ) : (
                  conversations.map((conv) => {
                    const peer = conv.otherUsers[0];
                    if (!peer) return null;
                    const isMyLast = conv.lastMessage?.senderId === user.id;
                    const rawPreview =
                      conv.lastMessage?.messageType === "IMAGE"
                        ? t.direct.sentPhoto
                        : conv.lastMessage?.messageType === "STICKER"
                          ? t.direct.sentSticker
                          : conv.lastMessage?.messageType === "POST_SHARE"
                            ? t.direct.sharedPost
                            : conv.lastMessage?.content || t.direct.startChat;
                    const preview =
                      isMyLast && conv.lastMessage
                        ? `${t.direct.youPrefix}${rawPreview}`
                        : rawPreview;
                    const sep = locale === "zh-CN" || locale === "zh-TW" || locale === "ja" ? "、" : ", ";
                    const title =
                      conv.title ||
                      (conv.isGroup && conv.otherUsers.length > 1
                        ? conv.otherUsers.map((u) => u.fullName || u.username).join(sep)
                        : peer.fullName || peer.username);

                    return (
                      <button
                        key={conv.id}
                        type="button"
                        onClick={() => setActiveConvId(conv.id)}
                        className="w-full px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-[var(--ig-hover-bg)] text-left transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <UserAvatar src={peer.avatarUrl} alt={peer.username} size={50} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1 text-[14px] leading-[18px] font-semibold truncate">
                              <span className="truncate">{title}</span>
                              {!conv.isGroup && peer.isVerified && (
                                <VerifiedBadgeIcon size={13} className="shrink-0" />
                              )}
                            </div>
                            <div className="flex items-center gap-1 text-[13px] text-[var(--ig-secondary-text)] truncate mt-0.5">
                              <span className="truncate">{preview}</span>
                              <span className="shrink-0">
                                · {formatRelativeTime(conv.updatedAt, locale)}
                              </span>
                            </div>
                          </div>
                        </div>
                        {conv.unreadCount > 0 && (
                          <span className="w-2 h-2 rounded-full bg-[var(--ig-primary-button)] shrink-0" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>

              <button
                type="button"
                onClick={() => setNewChatOpen(true)}
                aria-label={t.direct.newMessage}
                className="absolute right-4 bottom-4 w-[48px] h-[48px] rounded-full bg-[var(--ig-secondary-bg)] hover:bg-[var(--ig-highlight-hover)] border border-[var(--ig-subtle-border)] text-[var(--ig-primary-text)] flex items-center justify-center shadow-lg transition-colors"
              >
                <NewMessageIcon size={20} />
              </button>
            </div>
          )}
        </div>
      )}

      <NewMessageModal
        open={newChatOpen}
        onClose={() => setNewChatOpen(false)}
        onStartChat={handleStartNewChat}
      />
    </>
  );
}
