"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { UserAvatar } from "@/components/common/UserAvatar";
import { AccountSwitcherModal } from "@/components/common/AccountSwitcherModal";
import {
  NewMessageIcon,
  DirectEmptyPlaneIcon,
  HeartIcon,
  ImageUploadIcon,
  EmojiIcon,
  SearchIcon,
  ChevronDownIcon,
  VerifiedBadgeIcon,
  CloseIcon,
  BackArrowIcon,
} from "@/components/icons/InstagramIcons";
import { formatRelativeTime } from "@/lib/format";
import type { ConversationDTO, MessageDTO, UserSummary } from "@/types/instagram";

const DM_EMOJIS = ["❤️", "😂", "🔥", "😍", "🙌", "👍", "✨", "🎉", "🙏", "😎"];

function InboxContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    user,
    authLoading,
    setUnreadMessages,
    openPostModal,
    subscribeRealtimeMessage,
    t,
    locale,
  } = useApp();

  const [conversations, setConversations] = useState<ConversationDTO[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(
    searchParams.get("conv")
  );
  const [messages, setMessages] = useState<MessageDTO[]>([]);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [inputText, setInputText] = useState("");
  const [filterText, setFilterText] = useState("");
  const [sending, setSending] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);

  const [newChatOpen, setNewChatOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchUsers, setSearchUsers] = useState<UserSummary[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const loadConversations = async () => {
    const res = await fetch("/api/conversations", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      const list: ConversationDTO[] = data.conversations || [];
      setConversations(list);
      const totalUnread = list.reduce((sum, c) => sum + c.unreadCount, 0);
      setUnreadMessages(totalUnread);
    }
    setLoadingConvs(false);
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      loadConversations();
    }
  }, [user, authLoading]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const paramConv = searchParams.get("conv");
    if (paramConv) setActiveConvId(paramConv);
  }, [searchParams]);

  useEffect(() => {
    if (!activeConvId || !user) return;
    setLoadingMsgs(true);
    fetch(`/api/conversations/${activeConvId}/messages`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        setMessages(data.messages || []);
        setConversations((prev) =>
          prev.map((c) => (c.id === activeConvId ? { ...c, unreadCount: 0 } : c))
        );
      })
      .finally(() => {
        setLoadingMsgs(false);
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "auto" }), 50);
      });
  }, [activeConvId, user]);

  useEffect(() => {
    return subscribeRealtimeMessage(({ conversationId, message }) => {
      if (conversationId === activeConvId) {
        setMessages((prev) =>
          prev.some((m) => m.id === message.id) ? prev : [...prev, message]
        );
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
      }
      loadConversations();
    });
  }, [activeConvId, subscribeRealtimeMessage]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!newChatOpen) return;
    const url = searchQuery.trim()
      ? `/api/search?q=${encodeURIComponent(searchQuery.trim())}`
      : "/api/auth/switch";
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        const list: UserSummary[] = data.users || data.accounts || [];
        setSearchUsers(list.filter((u) => u.id !== user?.id));
      })
      .catch(() => {});
  }, [newChatOpen, searchQuery, user?.id]);

  const filteredConversations = filterText.trim()
    ? conversations.filter((c) => {
        const p = c.otherUsers[0];
        const q = filterText.toLowerCase();
        return (
          p?.username.toLowerCase().includes(q) ||
          p?.fullName.toLowerCase().includes(q)
        );
      })
    : conversations;

  const activeConv = conversations.find((c) => c.id === activeConvId) || null;
  const activePeer = activeConv?.otherUsers[0] || null;

  const sendMessage = async (payload: {
    content?: string;
    mediaUrl?: string;
    messageType?: string;
  }) => {
    if (!activeConvId || sending) return;
    setSending(true);
    try {
      const res = await fetch(`/api/conversations/${activeConvId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => [...prev, data.message]);
        setInputText("");
        setEmojiOpen(false);
        loadConversations();
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
      }
    } finally {
      setSending(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeConvId) return;
    const fd = new FormData();
    fd.append("folder", "messages");
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (res.ok) {
      const data = await res.json();
      await sendMessage({ mediaUrl: data.file.url, messageType: "IMAGE" });
    }
    e.target.value = "";
  };

  const toggleMessageLike = async (msgId: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, isLiked: !m.isLiked } : m))
    );
    await fetch(`/api/messages/${msgId}/like`, { method: "POST" });
  };

  const startConversationWith = async (targetUserId: string) => {
    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId }),
    });
    if (res.ok) {
      const { conversationId } = await res.json();
      setNewChatOpen(false);
      setSearchQuery("");
      await loadConversations();
      setActiveConvId(conversationId);
    }
  };

  if (!user) return null;

  return (
    <div className="h-[100dvh] md:h-screen flex bg-[var(--ig-primary-bg)] overflow-hidden">
      <div
        className={`w-full md:w-[400px] md:border-r border-[var(--ig-separator)] flex flex-col shrink-0 ${
          activeConvId ? "hidden md:flex" : "flex"
        }`}
      >
        {/* Official 44px Mobile DM Header: <- back | centered username v | compose */}
        <div className="md:hidden h-[44px] px-4 flex items-center justify-between shrink-0">
          <Link
            href="/"
            aria-label={t.more.back}
            className="w-8 h-8 flex items-center justify-center text-[var(--ig-primary-text)] active:opacity-60"
          >
            <BackArrowIcon size={24} />
          </Link>
          <button
            type="button"
            onClick={() => setSwitcherOpen(true)}
            className="flex items-center gap-1 font-bold text-[20px] truncate max-w-[60%] active:opacity-65"
          >
            <span className="truncate">{user.username}</span>
            <ChevronDownIcon size={13} className="shrink-0" />
          </button>
          <button
            type="button"
            onClick={() => setNewChatOpen(true)}
            className="w-8 h-8 flex items-center justify-center active:opacity-60"
            title={t.direct.newMessage}
          >
            <NewMessageIcon size={24} />
          </button>
        </div>

        {/* Desktop DM Header */}
        <div className="hidden md:flex pt-8 pb-3 px-6 items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => setSwitcherOpen(true)}
            className="flex items-center gap-1.5 font-bold text-[20px] hover:opacity-75"
          >
            <span>{user.username}</span>
            <ChevronDownIcon size={16} />
          </button>
          <button
            type="button"
            onClick={() => setNewChatOpen(true)}
            className="p-1.5 hover:opacity-60"
            title={t.direct.newMessage}
          >
            <NewMessageIcon size={24} />
          </button>
        </div>

        <div className="px-4 md:px-5 pt-2 md:pt-0 pb-4">
          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-[var(--ig-secondary-text)] pointer-events-none">
              <SearchIcon size={16} />
            </span>
            <input
              type="text"
              name="dm-search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder={t.direct.searchPlaceholder}
              className="w-full h-[40px] pl-10 pr-4 rounded-full bg-[var(--ig-secondary-bg)] text-[14px] text-[var(--ig-primary-text)] placeholder:text-[var(--ig-secondary-text)] outline-none"
            />
          </div>
        </div>

        <div className="px-5 pt-4 pb-3 flex items-start gap-4 overflow-x-auto no-scrollbar shrink-0">
          <div className="flex flex-col items-center w-[96px] shrink-0 relative pt-7">
            {/* Official 2026 Thought Bubble with cascading tail dots */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[96px] bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)] text-[var(--ig-secondary-text)] text-[12px] leading-[14px] px-2.5 py-2 rounded-[14px] shadow-md text-center z-10 line-clamp-2">
              {t.direct.shareNote}
              <span className="absolute -bottom-1 left-4 w-2.5 h-2.5 rounded-full bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)]" />
              <span className="absolute -bottom-2.5 left-6 w-1.5 h-1.5 rounded-full bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)]" />
            </div>
            <UserAvatar src={user.avatarUrl} alt={user.username} size={74} />
            <span className="text-[12px] text-[var(--ig-secondary-text)] mt-1.5 truncate w-full text-center">
              {t.direct.yourNote}
            </span>
          </div>
        </div>

        <div className="px-6 py-2.5 flex items-center justify-between">
          <span className="font-bold text-[16px]">{t.direct.messages}</span>
          <span className="text-[14px] font-semibold text-[var(--ig-secondary-text)]">
            {t.direct.requests}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loadingConvs ? (
            <div className="px-6 space-y-4 py-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-full ig-skeleton" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-28 rounded ig-skeleton" />
                    <div className="h-3 w-44 rounded ig-skeleton" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-[var(--ig-secondary-text)]">
              {t.direct.emptyList}
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const peer = conv.otherUsers[0];
              if (!peer) return null;
              const isActive = conv.id === activeConvId;
              const preview =
                conv.lastMessage?.messageType === "IMAGE"
                  ? t.direct.sentPhoto
                  : conv.lastMessage?.messageType === "POST_SHARE"
                  ? t.direct.sharedPost
                  : conv.lastMessage?.content || t.direct.startChat;

              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => setActiveConvId(conv.id)}
                  className={`w-full h-[72px] flex items-center justify-between gap-3 px-6 text-left transition-colors ${
                    isActive ? "bg-[var(--ig-secondary-bg)]" : "hover:bg-[var(--ig-hover-bg)]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar src={peer.avatarUrl} alt={peer.username} size={56} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 text-[14px] font-medium truncate">
                        <span className={conv.unreadCount > 0 ? "font-bold" : ""}>
                          {peer.fullName || peer.username}
                        </span>
                        {peer.isVerified && <VerifiedBadgeIcon size={12} />}
                      </div>
                      <div
                        className={`flex items-center gap-1 text-[13px] mt-0.5 min-w-0 ${
                          conv.unreadCount > 0
                            ? "font-semibold text-[var(--ig-primary-text)]"
                            : "text-[var(--ig-secondary-text)]"
                        }`}
                      >
                        <span className="truncate">{preview}</span>
                        <span className="shrink-0">
                          · {formatRelativeTime(conv.updatedAt, locale)}
                        </span>
                      </div>
                    </div>
                  </div>
                  {conv.unreadCount > 0 && (
                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--ig-primary-button)] shrink-0" />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      <div
        className={`flex-1 flex flex-col min-w-0 ${
          activeConvId ? "flex" : "hidden md:flex"
        }`}
      >
        {!activeConv || !activePeer ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
            <DirectEmptyPlaneIcon size={96} className="mb-4 text-[var(--ig-primary-text)]" />
            <h2 className="text-[20px] font-bold mb-1">{t.direct.yourMessages}</h2>
            <p className="text-sm text-[var(--ig-secondary-text)] mb-5">
              {t.direct.emptyDesc}
            </p>
            <button
              type="button"
              onClick={() => setNewChatOpen(true)}
              className="h-[32px] px-4 rounded-[8px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white text-[14px] font-semibold"
            >
              {t.direct.sendMessage}
            </button>
          </div>
        ) : (
          <>
            <div className="h-[56px] md:h-[75px] px-4 md:px-5 border-b border-[var(--ig-separator)] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveConvId(null)}
                  aria-label={t.more.back}
                  className="md:hidden p-1 -ml-1 text-[var(--ig-primary-text)] active:opacity-60 shrink-0"
                >
                  <BackArrowIcon size={22} />
                </button>
                <Link
                  href={`/${encodeURIComponent(activePeer.username)}`}
                  className="flex items-center gap-3"
                >
                  <UserAvatar
                    src={activePeer.avatarUrl}
                    alt={activePeer.username}
                    size={44}
                  />
                  <div>
                    <div className="flex items-center gap-1 font-semibold text-[16px]">
                      <span>{activePeer.fullName || activePeer.username}</span>
                      {activePeer.isVerified && <VerifiedBadgeIcon size={14} />}
                    </div>
                    <div className="text-xs text-[var(--ig-secondary-text)]">
                      @{activePeer.username}
                    </div>
                  </div>
                </Link>
              </div>
              <Link
                href={`/${encodeURIComponent(activePeer.username)}`}
                className="px-3.5 py-1.5 rounded-lg bg-[var(--ig-secondary-bg)] hover:bg-[var(--ig-highlight-hover)] text-xs font-semibold"
              >
                {t.direct.viewProfile}
              </Link>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-6 space-y-3">
              <div className="flex flex-col items-center text-center pb-8 pt-2">
                <UserAvatar
                  src={activePeer.avatarUrl}
                  alt={activePeer.username}
                  size={84}
                />
                <div className="font-semibold text-[18px] mt-3">
                  {activePeer.fullName}
                </div>
                <div className="text-sm text-[var(--ig-secondary-text)] mb-3">
                  {activePeer.username} · Instagram
                </div>
                <Link
                  href={`/${encodeURIComponent(activePeer.username)}`}
                  className="px-4 py-1.5 rounded-lg bg-[var(--ig-secondary-bg)] hover:bg-[var(--ig-highlight-hover)] text-sm font-semibold"
                >
                  {t.direct.viewProfile}
                </Link>
              </div>

              {loadingMsgs ? (
                <div className="text-center text-xs text-[var(--ig-secondary-text)]">
                  {t.direct.loadingMessages}
                </div>
              ) : (
                messages.map((m) => {
                  const isMine = m.senderId === user.id;
                  return (
                    <div
                      key={m.id}
                      className={`flex items-end gap-2 ${
                        isMine ? "justify-end" : "justify-start"
                      }`}
                    >
                      {!isMine && (
                        <UserAvatar
                          src={m.sender.avatarUrl}
                          alt={m.sender.username}
                          size={28}
                        />
                      )}

                      <div
                        onDoubleClick={() => toggleMessageLike(m.id)}
                        title={t.direct.doubleClickLike}
                        className="relative max-w-[68%] cursor-pointer select-text"
                      >
                        {m.messageType === "HEART" ? (
                          <div className="text-4xl leading-none py-1">❤️</div>
                        ) : m.messageType === "IMAGE" && m.mediaUrl ? (
                          <img
                            src={m.mediaUrl}
                            alt="Attachment"
                            className="max-w-[260px] rounded-2xl border border-[var(--ig-separator)]"
                          />
                        ) : m.messageType === "POST_SHARE" && m.sharedPost ? (
                          <button
                            type="button"
                            onClick={() => openPostModal(m.sharedPost!.id)}
                            className="w-[240px] rounded-2xl overflow-hidden border border-[var(--ig-separator)] bg-[var(--ig-elevated-bg)] text-left block"
                          >
                            <div className="flex items-center gap-2 px-3 py-2">
                              <UserAvatar
                                src={m.sharedPost.authorAvatar}
                                alt={m.sharedPost.authorUsername}
                                size={22}
                              />
                              <span className="text-xs font-semibold truncate">
                                {m.sharedPost.authorUsername}
                              </span>
                            </div>
                            <img
                              src={m.sharedPost.thumbnailUrl}
                              alt="Shared post"
                              className="w-full aspect-[3/4] object-cover"
                            />
                            {m.content && (
                              <div className="px-3 py-2 text-xs text-[var(--ig-secondary-text)] truncate">
                                {m.content}
                              </div>
                            )}
                          </button>
                        ) : (
                          <div
                            className={`px-4 py-2.5 rounded-[22px] text-[14px] leading-[19px] break-words ${
                              isMine
                                ? "bg-[var(--ig-message-self)] text-white"
                                : "bg-[var(--ig-message-other)] text-[var(--ig-primary-text)]"
                            }`}
                          >
                            {m.messageType === "STORY_REPLY" && (
                              <div className="text-[11px] opacity-80 mb-1">
                                {t.direct.repliedToStory}
                              </div>
                            )}
                            {m.content}
                          </div>
                        )}

                        {m.isLiked && (
                          <span className="absolute -bottom-2 right-2 bg-[var(--ig-primary-bg)] border border-[var(--ig-separator)] rounded-full px-1 text-[11px] shadow-sm">
                            ❤️
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="px-5 py-4 relative">
              {emojiOpen && (
                <div
                  className="absolute bottom-[70px] left-6 flex items-center gap-1 p-2 rounded-xl bg-[var(--ig-menu-bg)] border border-[var(--ig-elevated-separator)] z-20"
                  style={{ boxShadow: "var(--ig-shadow)" }}
                >
                  {DM_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setInputText((prev) => prev + em)}
                      className="w-8 h-8 rounded hover:bg-[var(--ig-hover-bg)] text-lg"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (inputText.trim()) {
                    sendMessage({ content: inputText.trim(), messageType: "TEXT" });
                  }
                }}
                className="flex items-center gap-3 min-h-[44px] rounded-full border border-[var(--ig-separator)] px-4"
              >
                <button
                  type="button"
                  onClick={() => setEmojiOpen((o) => !o)}
                  className="hover:opacity-60"
                >
                  <EmojiIcon size={22} />
                </button>

                <input
                  type="text"
                  name="dm-input"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={t.direct.messagePlaceholder}
                  className="flex-1 bg-transparent text-sm outline-none py-2"
                />

                {inputText.trim().length > 0 ? (
                  <button
                    type="submit"
                    disabled={sending}
                    className="text-sm font-semibold text-[var(--ig-link-text)] hover:text-[var(--ig-link-hover)]"
                  >
                    {t.direct.send}
                  </button>
                ) : (
                  <div className="flex items-center gap-3">
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      className="hover:opacity-60"
                      title={t.direct.sendPhoto}
                    >
                      <ImageUploadIcon size={22} />
                    </button>
                    <button
                      type="button"
                      onClick={() => sendMessage({ messageType: "HEART" })}
                      className="hover:opacity-60"
                      title={t.direct.sendHeart}
                    >
                      <HeartIcon size={22} />
                    </button>
                  </div>
                )}
              </form>
            </div>
          </>
        )}
      </div>

      {newChatOpen && (
        <div
          className="fixed inset-0 z-50 bg-[var(--ig-overlay)] flex items-center justify-center p-4"
          onClick={() => setNewChatOpen(false)}
        >
          <div
            className="w-full max-w-[440px] rounded-2xl bg-[var(--ig-menu-bg)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--ig-elevated-separator)]">
              <span className="w-6" />
              <h3 className="font-semibold text-[16px]">{t.direct.newMessage}</h3>
              <button type="button" onClick={() => setNewChatOpen(false)}>
                <CloseIcon size={18} />
              </button>
            </div>

            <div className="px-4 py-2.5 border-b border-[var(--ig-elevated-separator)] flex items-center gap-2">
              <span className="text-sm font-semibold">{t.direct.to}</span>
              <input
                type="text"
                name="dm-new-search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.direct.searchPlaceholder}
                autoFocus
                className="flex-1 bg-transparent text-sm outline-none"
              />
            </div>

            <div className="max-h-[320px] overflow-y-auto py-2">
              {searchUsers.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => startConversationWith(u.id)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[var(--ig-hover-bg)] text-left"
                >
                  <UserAvatar src={u.avatarUrl} alt={u.username} size={42} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 font-semibold text-sm truncate">
                      <span>{u.username}</span>
                      {u.isVerified && <VerifiedBadgeIcon size={12} />}
                    </div>
                    <div className="text-xs text-[var(--ig-secondary-text)] truncate">
                      {u.fullName}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      <AccountSwitcherModal
        open={switcherOpen}
        onClose={() => setSwitcherOpen(false)}
      />
    </div>
  );
}

export default function DirectInboxPage() {
  return (
    <Suspense fallback={<div className="h-screen bg-[var(--ig-primary-bg)]" />}>
      <InboxContent />
    </Suspense>
  );
}
