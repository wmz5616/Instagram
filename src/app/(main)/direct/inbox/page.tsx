"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { UserAvatar } from "@/components/common/UserAvatar";
import { AccountSwitcherModal } from "@/components/common/AccountSwitcherModal";
import { NoteComposerModal } from "@/components/direct/NoteComposerModal";
import { NewMessageModal } from "@/components/direct/NewMessageModal";
import { ChatPickerPopover, type ChatPickerTab } from "@/components/direct/ChatPickerPopover";
import { StickerArtwork } from "@/components/direct/StickerArtwork";
import {
  NewMessageIcon,
  DirectEmptyPlaneIcon,
  ImageUploadIcon,
  EmojiIcon,
  SearchIcon,
  ChevronDownIcon,
  VerifiedBadgeIcon,
  BackArrowIcon,
  EllipsisIcon,
  HeartIcon,
  StickerIcon,
  CloseIcon,
} from "@/components/icons/InstagramIcons";
import {
  SettingsHideStoryIcon,
  SettingsRightChevronIcon,
  SettingsMoreInfoIcon,
} from "@/components/icons/SettingsIcons";
import { formatRelativeTime } from "@/lib/format";
import type { ConversationDTO, MessageDTO, UserNoteDTO } from "@/types/instagram";

type ListFolderView = "inbox" | "requests" | "hidden_requests";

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

  const [folderView, setFolderView] = useState<ListFolderView>("inbox");
  const [conversations, setConversations] = useState<ConversationDTO[]>([]);
  const [requests, setRequests] = useState<ConversationDTO[]>([]);
  const [hiddenRequests, setHiddenRequests] = useState<ConversationDTO[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(
    searchParams.get("conv")
  );
  const [messages, setMessages] = useState<MessageDTO[]>([]);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [inputText, setInputText] = useState("");
  const [filterText, setFilterText] = useState("");
  const [sending, setSending] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTab, setPickerTab] = useState<ChatPickerTab>("emoji");
  const [infoOpen, setInfoOpen] = useState(false);
  const [selectedMsgId, setSelectedMsgId] = useState<string | null>(null);
  const [lightboxImageUrl, setLightboxImageUrl] = useState<string | null>(null);

  const [newChatOpen, setNewChatOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  // Notes state (100% MySQL backed via /api/notes)
  const [myNote, setMyNote] = useState<UserNoteDTO | null>(null);
  const [peerNotes, setPeerNotes] = useState<UserNoteDTO[]>([]);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [viewingPeerNote, setViewingPeerNote] = useState<UserNoteDTO | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const isComposingRef = useRef(false);
  const infoMenuRef = useRef<HTMLDivElement>(null);
  const pickerPopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!infoOpen && !pickerOpen && !lightboxImageUrl) return;
    const onPointerDown = (e: PointerEvent) => {
      if (infoOpen && infoMenuRef.current && !infoMenuRef.current.contains(e.target as Node)) {
        setInfoOpen(false);
      }
      if (pickerOpen && pickerPopoverRef.current && !pickerPopoverRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setInfoOpen(false);
        setPickerOpen(false);
        setLightboxImageUrl(null);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [infoOpen, pickerOpen, lightboxImageUrl]);

  const loadConversations = async () => {
    const res = await fetch("/api/conversations", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      const primaryList: ConversationDTO[] = data.conversations || [];
      const reqList: ConversationDTO[] = data.requests || [];
      const hiddenList: ConversationDTO[] = data.hiddenRequests || [];
      setConversations(primaryList);
      setRequests(reqList);
      setHiddenRequests(hiddenList);
      const totalUnread = primaryList.reduce((sum, c) => sum + c.unreadCount, 0);
      setUnreadMessages(totalUnread);
    }
    setLoadingConvs(false);
  };

  const loadNotes = async () => {
    const res = await fetch("/api/notes", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setMyNote(data.myNote || null);
      setPeerNotes(data.notes || []);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      setActiveConvId(searchParams.get("conv"));
      setFolderView("inbox");
      loadConversations();
      loadNotes();
    }
  }, [user, authLoading]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const paramConv = searchParams.get("conv");
    if (paramConv) setActiveConvId(paramConv);
  }, [searchParams]);

  useEffect(() => {
    if (!activeConvId || !user) return;
    setInfoOpen(false);
    setLoadingMsgs(true);
    fetch(`/api/conversations/${activeConvId}/messages`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { messages: [] }))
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

  const allConversations = [...conversations, ...requests, ...hiddenRequests];
  const activeConv = allConversations.find((c) => c.id === activeConvId) ?? null;
  const activePeer = activeConv?.otherUsers[0] ?? null;
  const isActiveRequest =
    activeConv?.folder === "request" || activeConv?.folder === "hidden_request";

  const currentList =
    folderView === "inbox"
      ? conversations
      : folderView === "requests"
      ? requests
      : hiddenRequests;

  const filteredList = currentList.filter((c) => {
    if (!filterText.trim()) return true;
    const q = filterText.toLowerCase();
    return (
      (c.title && c.title.toLowerCase().includes(q)) ||
      c.otherUsers.some(
        (u) =>
          u.username.toLowerCase().includes(q) ||
          u.fullName.toLowerCase().includes(q)
      )
    );
  });

  const getConversationTitle = (conv: ConversationDTO) => {
    if (conv.title) return conv.title;
    if (conv.otherUsers.length === 0) return "Instagram";
    if (conv.isGroup && conv.otherUsers.length > 1) {
      const sep = locale === "zh-CN" || locale === "zh-TW" || locale === "ja" ? "、" : ", ";
      return conv.otherUsers.map((u) => u.fullName || u.username).join(sep);
    }
    return conv.otherUsers[0].fullName || conv.otherUsers[0].username;
  };

  const flashSendError = (msg: string) => {
    setSendError(msg);
    setTimeout(() => {
      setSendError((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const insertEmojiAtCursor = (emoji: string) => {
    const input = chatInputRef.current;
    if (!input) {
      setInputText((prev) => prev + emoji);
      return;
    }
    const start = input.selectionStart ?? inputText.length;
    const end = input.selectionEnd ?? inputText.length;
    const next = inputText.slice(0, start) + emoji + inputText.slice(end);
    setInputText(next);
    requestAnimationFrame(() => {
      input.focus();
      const pos = start + emoji.length;
      input.setSelectionRange(pos, pos);
    });
  };

  const sendMessage = async (payload: {
    content?: string;
    stickerId?: string;
    mediaUrl?: string;
    messageType?: "TEXT" | "IMAGE" | "STICKER" | "HEART";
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
        if (payload.messageType === "TEXT" || !payload.messageType) {
          setInputText("");
        }
        if (payload.messageType === "STICKER") {
          setPickerOpen(false);
        }
        loadConversations();
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
      } else {
        const errData = await res.json().catch(() => null);
        flashSendError(errData?.error || t.direct.sendFailed);
      }
    } catch {
      flashSendError(t.direct.sendFailed);
    } finally {
      setSending(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !activeConvId) return;
    setUploadingPhoto(true);
    setSendError(null);
    try {
      const form = new FormData();
      form.append("folder", "messages");
      form.append("file", file);
      const up = await fetch("/api/upload", { method: "POST", body: form });
      if (!up.ok) {
        const errData = await up.json().catch(() => null);
        flashSendError(errData?.error || t.createModal.uploadFailed);
        return;
      }
      const data = await up.json();
      const uploadedUrl: string | undefined = data.file?.url || data.url;
      if (!uploadedUrl) {
        flashSendError(t.createModal.uploadFailed);
        return;
      }
      await sendMessage({ mediaUrl: uploadedUrl, messageType: "IMAGE" });
    } catch {
      flashSendError(t.createModal.uploadFailed);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const toggleMessageLike = async (messageId: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, isLiked: !m.isLiked } : m))
    );
    await fetch(`/api/messages/${messageId}/like`, { method: "POST" });
  };

  const handleUnsendMessage = async (messageId: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== messageId));
    await fetch(`/api/messages/${messageId}`, { method: "DELETE" });
    loadConversations();
  };

  const startConversationWithUsers = async (targetUserIds: string[]) => {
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
      setFolderView("inbox");
      await loadConversations();
      setActiveConvId(conversationId);
    }
  };

  const handleReplyPeerNote = async (
    peerUserId: string,
    replyText: string,
    noteText?: string
  ) => {
    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId: peerUserId }),
    });
    if (!res.ok) return;
    const { conversationId } = await res.json();
    const content = noteText ? `「${noteText}」\n${replyText}` : replyText;
    await fetch(`/api/conversations/${conversationId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, messageType: "TEXT" }),
    });
    setFolderView("inbox");
    await loadConversations();
    setActiveConvId(conversationId);
  };

  const handleRequestAction = async (
    conversationId: string,
    action: "accept" | "delete" | "block" | "hide"
  ) => {
    const res = await fetch(`/api/conversations/${conversationId}/request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      setInfoOpen(false);
      await loadConversations();
      if (action === "accept") {
        setFolderView("inbox");
        setActiveConvId(conversationId);
      } else {
        setActiveConvId(null);
      }
    }
  };

  const handleBulkDeleteRequests = async (scope: "requests" | "hidden") => {
    const res = await fetch(`/api/conversations/requests?scope=${scope}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setActiveConvId(null);
      await loadConversations();
    }
  };

  if (!user) return null;

  const totalRequestCount = requests.length + hiddenRequests.length;

  const renderConversationRow = (conv: ConversationDTO) => {
    const peer = conv.otherUsers[0];
    if (!peer) return null;
    const isActive = conv.id === activeConvId;
    const isMyLast = conv.lastMessage?.senderId === user.id;
    const rawPreview =
      conv.lastMessage?.messageType === "IMAGE"
        ? t.direct.sentPhoto
        : conv.lastMessage?.messageType === "STICKER"
        ? t.direct.sentSticker
        : conv.lastMessage?.messageType === "POST_SHARE"
        ? t.direct.sharedPost
        : conv.lastMessage?.content || t.direct.startChat;
    const preview = isMyLast && conv.lastMessage ? `${t.direct.youPrefix}${rawPreview}` : rawPreview;
    const displayName = getConversationTitle(conv);

    return (
      <div key={conv.id} className="px-2">
        <button
          type="button"
          onClick={() => setActiveConvId(conv.id)}
          className={`group w-full h-[72px] flex items-center justify-between gap-3 px-4 rounded-[12px] text-left transition-colors ${
            isActive ? "bg-[var(--ig-secondary-bg)]" : "hover:bg-[var(--ig-hover-bg)]"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            {conv.isGroup && conv.otherUsers.length > 1 ? (
              <div className="relative w-14 h-14 shrink-0">
                <div className="absolute top-0 left-0">
                  <UserAvatar src={conv.otherUsers[0].avatarUrl} alt={conv.otherUsers[0].username} size={40} />
                </div>
                <div className="absolute bottom-0 right-0 rounded-full ring-2 ring-[var(--ig-primary-bg)]">
                  <UserAvatar src={conv.otherUsers[1].avatarUrl} alt={conv.otherUsers[1].username} size={40} />
                </div>
              </div>
            ) : (
              <UserAvatar src={peer.avatarUrl} alt={peer.username} size={56} />
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[15px] leading-[20px] font-medium truncate">
                <span className={`truncate ${conv.unreadCount > 0 ? "font-bold" : ""}`}>
                  {displayName}
                </span>
                {!conv.isGroup && peer.isVerified && <VerifiedBadgeIcon size={13} className="shrink-0" />}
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
          <div className="flex items-center gap-2 shrink-0">
            <span className="opacity-0 group-hover:opacity-100 text-[var(--ig-secondary-text)] transition-opacity">
              <EllipsisIcon size={18} />
            </span>
            {conv.unreadCount > 0 && (
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--ig-primary-button)] shrink-0" />
            )}
          </div>
        </button>
      </div>
    );
  };

  return (
    <div className="h-[100dvh] md:h-screen flex bg-[var(--ig-primary-bg)] overflow-hidden ios-safe-pt ios-safe-pb md:pt-0 md:pb-0">
      {/* LEFT PANEL: Primary Inbox OR Message Requests OR Hidden Requests */}
      <div
        className={`w-full md:w-[300px] lg:w-[360px] xl:w-[400px] md:border-r border-[var(--ig-separator)] flex flex-col shrink-0 ${
          activeConvId ? "hidden md:flex" : "flex"
        }`}
      >
        {folderView === "inbox" ? (
          <>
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
                className="flex items-center gap-1 font-bold text-[20px] leading-[28px] max-w-[65%] min-w-0 active:opacity-65"
              >
                <span className="truncate leading-[28px]">{user.username}</span>
                <ChevronDownIcon size={13} className="shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => setNewChatOpen(true)}
                className="w-8 h-8 flex items-center justify-center active:opacity-60"
                title={t.direct.newMessage}
                aria-label={t.direct.newMessage}
              >
                <NewMessageIcon size={24} />
              </button>
            </div>

            {/* Desktop DM Header */}
            <div className="hidden md:flex pt-8 pb-3 px-6 items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => setSwitcherOpen(true)}
                className="flex items-center gap-1.5 font-bold text-[20px] leading-[28px] hover:opacity-75"
              >
                <span>{user.username}</span>
                <ChevronDownIcon size={16} />
              </button>
              <button
                type="button"
                onClick={() => setNewChatOpen(true)}
                className="p-1.5 hover:opacity-60"
                title={t.direct.newMessage}
                aria-label={t.direct.newMessage}
              >
                <NewMessageIcon size={24} />
              </button>
            </div>

            {/* Search Input */}
            <div className="px-4 md:px-5 pt-2 md:pt-0 pb-3">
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

            {/* Official 2026 Interactive Notes Tray (Own Note + Followed Creators' Notes) */}
            <div
              onWheel={(e) => {
                if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                  e.currentTarget.scrollLeft += e.deltaY;
                }
              }}
              className="px-4 md:px-5 pt-3 pb-3 flex items-start gap-4 overflow-x-auto no-scrollbar shrink-0"
            >
              {/* Own Note Button */}
              <button
                type="button"
                onClick={() => {
                  setViewingPeerNote(null);
                  setNoteModalOpen(true);
                }}
                className="flex flex-col items-center w-[94px] shrink-0 relative pt-8 group cursor-pointer"
              >
                <div
                  className={`absolute top-0 left-1/2 -translate-x-1/2 w-[94px] bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)] text-[12px] leading-[15px] px-2.5 py-2 rounded-[14px] shadow-md text-center z-10 overflow-visible transition-transform group-hover:scale-[1.03] ${
                    myNote ? "text-[var(--ig-primary-text)] font-medium" : "text-[var(--ig-secondary-text)]"
                  }`}
                >
                  <span className="line-clamp-2 block">
                    {myNote ? myNote.text : t.direct.shareNote}
                  </span>
                  <span className="absolute -bottom-1 left-4 w-2.5 h-2.5 rounded-full bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)]" />
                  <span className="absolute -bottom-2.5 left-6 w-1.5 h-1.5 rounded-full bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)]" />
                </div>
                <div
                  className={`rounded-full p-[2px] ${
                    myNote?.audience === "close_friends" ? "ring-2 ring-emerald-500" : ""
                  }`}
                >
                  <UserAvatar src={user.avatarUrl} alt={user.username} size={74} />
                </div>
                <span className="text-[12px] text-[var(--ig-secondary-text)] mt-1.5 truncate w-full text-center">
                  {t.direct.yourNote}
                </span>
              </button>

              {/* Followed Users' Active 24h Notes */}
              {peerNotes.map((note) => (
                <button
                  key={note.user.id}
                  type="button"
                  onClick={() => {
                    setViewingPeerNote(note);
                    setNoteModalOpen(true);
                  }}
                  className="flex flex-col items-center w-[94px] shrink-0 relative pt-8 group cursor-pointer"
                >
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[94px] bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)] text-[var(--ig-primary-text)] text-[12px] leading-[15px] font-medium px-2.5 py-2 rounded-[14px] shadow-md text-center z-10 overflow-visible transition-transform group-hover:scale-[1.03]">
                    <span className="line-clamp-2 block">{note.text}</span>
                    <span className="absolute -bottom-1 left-4 w-2.5 h-2.5 rounded-full bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)]" />
                    <span className="absolute -bottom-2.5 left-6 w-1.5 h-1.5 rounded-full bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)]" />
                  </div>
                  <div
                    className={`rounded-full p-[2px] ${
                      note.audience === "close_friends" ? "ring-2 ring-emerald-500" : ""
                    }`}
                  >
                    <UserAvatar src={note.user.avatarUrl} alt={note.user.username} size={74} />
                  </div>
                  <span className="text-[12px] text-[var(--ig-primary-text)] mt-1.5 truncate w-full text-center">
                    {note.user.fullName || note.user.username}
                  </span>
                </button>
              ))}
            </div>

            {/* Section Row: 消息 | 陌生消息 (interactive!) */}
            <div className="px-4 md:px-6 py-2.5 flex items-center justify-between shrink-0">
              <span className="font-bold text-[16px]">{t.direct.messages}</span>
              <button
                type="button"
                onClick={() => {
                  setFolderView("requests");
                  setActiveConvId(null);
                }}
                className="text-[14px] font-semibold text-[var(--ig-secondary-text)] hover:text-[var(--ig-primary-text)] transition-colors cursor-pointer"
              >
                {t.direct.requests}
                {totalRequestCount > 0 ? ` (${totalRequestCount})` : ""}
              </button>
            </div>

            {/* Primary Conversations List */}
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
              ) : filteredList.length === 0 ? (
                <div className="px-6 py-12 text-center text-sm text-[var(--ig-secondary-text)]">
                  {t.direct.emptyList}
                </div>
              ) : (
                filteredList.map(renderConversationRow)
              )}
            </div>
          </>
        ) : folderView === "requests" ? (
          /* OFFICIAL MESSAGE REQUESTS VIEW (`<- 陌生消息`) */
          <>
            <div className="h-[52px] md:h-[68px] px-4 md:px-5 flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setFolderView("inbox");
                  setActiveConvId(null);
                }}
                aria-label={t.more.back}
                className="w-8 h-8 -ml-1 flex items-center justify-center text-[var(--ig-primary-text)] active:opacity-60"
              >
                <BackArrowIcon size={24} />
              </button>
              <h2 className="text-[20px] leading-[26px] font-bold text-[var(--ig-primary-text)]">
                {t.direct.requests}
              </h2>
            </div>

            {/* Official Hidden Requests Drill-Down Row */}
            <button
              type="button"
              onClick={() => {
                setFolderView("hidden_requests");
                setActiveConvId(null);
              }}
              className="flex items-center justify-between w-full px-4 md:px-6 py-3 hover:bg-[var(--ig-hover-bg)] transition-colors shrink-0"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-full bg-[var(--ig-secondary-bg)] flex items-center justify-center text-[var(--ig-primary-text)] shrink-0">
                  <SettingsHideStoryIcon size={22} />
                </div>
                <span className="text-[15px] font-normal text-[var(--ig-primary-text)]">
                  {t.direct.hiddenRequests}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[var(--ig-secondary-text)]">
                {hiddenRequests.length > 0 && (
                  <span className="text-[14px]">{hiddenRequests.length}</span>
                )}
                <SettingsRightChevronIcon size={16} />
              </div>
            </button>

            <div className="flex-1 overflow-y-auto">
              {requests.length === 0 ? (
                <div className="px-5 py-8 text-[14px] leading-[20px] text-[var(--ig-secondary-text)]">
                  {t.direct.requestsEmptyDesc}
                </div>
              ) : (
                requests.map(renderConversationRow)
              )}
            </div>

            {/* Official Fixed Bottom Red Delete All Bar */}
            <div className="h-[52px] border-t border-[var(--ig-separator)] flex items-center justify-center shrink-0">
              <button
                type="button"
                disabled={requests.length === 0}
                onClick={() => handleBulkDeleteRequests("requests")}
                className="text-[15px] font-medium text-[var(--ig-destructive)] disabled:opacity-45 hover:opacity-80 cursor-pointer disabled:cursor-default"
              >
                {t.direct.deleteAllCount.replace("{count}", String(requests.length))}
              </button>
            </div>
          </>
        ) : (
          /* OFFICIAL HIDDEN REQUESTS VIEW (`<- 隐藏的陌生消息`) */
          <>
            <div className="h-[52px] md:h-[68px] px-4 md:px-5 flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setFolderView("requests");
                  setActiveConvId(null);
                }}
                aria-label={t.more.back}
                className="w-8 h-8 -ml-1 flex items-center justify-center text-[var(--ig-primary-text)] active:opacity-60"
              >
                <BackArrowIcon size={24} />
              </button>
              <h2 className="text-[20px] leading-[26px] font-bold text-[var(--ig-primary-text)]">
                {t.direct.hiddenRequests}
              </h2>
            </div>

            <div className="px-5 pb-3 text-center text-[13px] leading-[18px] text-[var(--ig-secondary-text)] shrink-0">
              {t.direct.hiddenRequestsDesc}
            </div>

            <div className="flex-1 overflow-y-auto">
              {hiddenRequests.length === 0 ? (
                <div className="px-5 py-10 text-center text-[14px] text-[var(--ig-secondary-text)]">
                  {t.direct.requestsEmptyDesc}
                </div>
              ) : (
                hiddenRequests.map(renderConversationRow)
              )}
            </div>

            {/* Official Fixed Bottom Red Delete Count Bar */}
            <div className="h-[52px] border-t border-[var(--ig-separator)] flex items-center justify-center shrink-0">
              <button
                type="button"
                disabled={hiddenRequests.length === 0}
                onClick={() => handleBulkDeleteRequests("hidden")}
                className="text-[15px] font-medium text-[var(--ig-destructive)] disabled:opacity-45 hover:opacity-80 cursor-pointer disabled:cursor-default"
              >
                {t.direct.deleteCount.replace("{count}", String(hiddenRequests.length))}
              </button>
            </div>
          </>
        )}
      </div>

      {/* RIGHT PANEL: Chat Thread (or Empty State on Desktop) */}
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
              className="h-[34px] px-4 rounded-[8px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white text-[14px] font-semibold"
            >
              {t.direct.sendMessage}
            </button>
          </div>
        ) : (
          <>
            {/* Thread Header */}
            <div className="h-[56px] md:h-[75px] px-4 md:px-5 border-b border-[var(--ig-separator)] flex items-center justify-between shrink-0 relative">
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
                  className="flex items-center gap-3 min-w-0"
                >
                  {activeConv.isGroup && activeConv.otherUsers.length > 1 ? (
                    <div className="relative w-11 h-11 shrink-0">
                      <div className="absolute top-0 left-0">
                        <UserAvatar src={activeConv.otherUsers[0].avatarUrl} alt={activeConv.otherUsers[0].username} size={32} />
                      </div>
                      <div className="absolute bottom-0 right-0 rounded-full ring-2 ring-[var(--ig-primary-bg)]">
                        <UserAvatar src={activeConv.otherUsers[1].avatarUrl} alt={activeConv.otherUsers[1].username} size={32} />
                      </div>
                    </div>
                  ) : (
                    <UserAvatar
                      src={activePeer.avatarUrl}
                      alt={activePeer.username}
                      size={44}
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 font-semibold text-[16px] leading-[22px] truncate">
                      <span className="truncate">{getConversationTitle(activeConv)}</span>
                      {!activeConv.isGroup && activePeer.isVerified && (
                        <VerifiedBadgeIcon size={14} className="shrink-0" />
                      )}
                    </div>
                    {!activeConv.isGroup && (
                      <div className="text-xs text-[var(--ig-secondary-text)] truncate">
                        {activePeer.username}
                      </div>
                    )}
                  </div>
                </Link>
              </div>

              <div ref={infoMenuRef} className="flex items-center gap-2 shrink-0 relative">
                <button
                  type="button"
                  onClick={() => setInfoOpen((o) => !o)}
                  aria-label="Conversation info"
                  className="w-9 h-9 rounded-full hover:bg-[var(--ig-hover-bg)] flex items-center justify-center text-[var(--ig-primary-text)]"
                >
                  <SettingsMoreInfoIcon size={22} />
                </button>

                {/* Conversation Info Dropdown */}
                {infoOpen && (
                  <div
                    className="absolute right-0 top-[44px] w-[220px] rounded-[12px] bg-[var(--ig-menu-bg)] border border-[var(--ig-subtle-border)] py-1.5 z-30"
                    style={{ boxShadow: "var(--ig-shadow)" }}
                  >
                    <Link
                      href={`/${encodeURIComponent(activePeer.username)}`}
                      onClick={() => setInfoOpen(false)}
                      className="block px-4 py-2.5 text-[14px] hover:bg-[var(--ig-hover-bg)]"
                    >
                      {t.direct.viewProfile}
                    </Link>
                    {!isActiveRequest && (
                      <button
                        type="button"
                        onClick={() => handleRequestAction(activeConv.id, "hide")}
                        className="block w-full text-left px-4 py-2.5 text-[14px] hover:bg-[var(--ig-hover-bg)]"
                      >
                        {t.direct.moveToHidden}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRequestAction(activeConv.id, "delete")}
                      className="block w-full text-left px-4 py-2.5 text-[14px] font-semibold text-[var(--ig-destructive)] hover:bg-[var(--ig-hover-bg)]"
                    >
                      {t.direct.deleteChat}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto px-4 md:px-5 py-6 space-y-3">
              <div className="flex flex-col items-center text-center pb-8 pt-2">
                <UserAvatar
                  src={activePeer.avatarUrl}
                  alt={activePeer.username}
                  size={84}
                />
                <div className="font-semibold text-[18px] mt-3">
                  {getConversationTitle(activeConv)}
                </div>
                {!activeConv.isGroup && (
                  <div className="text-sm text-[var(--ig-secondary-text)] mb-3">
                    {activePeer.username} · Instagram
                  </div>
                )}
                <Link
                  href={`/${encodeURIComponent(activePeer.username)}`}
                  className="mt-2 px-4 py-1.5 rounded-lg bg-[var(--ig-secondary-bg)] hover:bg-[var(--ig-highlight-hover)] text-sm font-semibold"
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
                      className={`group flex items-end gap-2 ${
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

                      {isMine && (
                        <button
                          type="button"
                          onClick={() => handleUnsendMessage(m.id)}
                          className={`${
                            selectedMsgId === m.id
                              ? "opacity-100"
                              : "opacity-0 group-hover:opacity-100 focus:opacity-100"
                          } text-[11px] text-[var(--ig-secondary-text)] hover:text-[var(--ig-destructive)] px-1.5 py-1 transition-opacity`}
                        >
                          {t.direct.unsend}
                        </button>
                      )}

                      <div
                        onClick={() => {
                          if (isMine) {
                            setSelectedMsgId((prev) => (prev === m.id ? null : m.id));
                          }
                        }}
                        onDoubleClick={() => toggleMessageLike(m.id)}
                        title={t.direct.doubleClickLike}
                        className="relative max-w-[68%] cursor-pointer select-text"
                      >
                        {m.messageType === "HEART" ? (
                          <div className="text-4xl leading-none py-1 ig-sticker-pop">❤️</div>
                        ) : m.messageType === "STICKER" && m.content ? (
                          <div className="py-1 ig-sticker-pop">
                            <StickerArtwork stickerId={m.content} size={120} />
                          </div>
                        ) : m.messageType === "IMAGE" && m.mediaUrl ? (
                          <button
                            type="button"
                            onClick={(ev) => {
                              ev.stopPropagation();
                              setLightboxImageUrl(m.mediaUrl);
                            }}
                            className="block rounded-2xl overflow-hidden border border-[var(--ig-separator)] hover:opacity-95 transition-opacity"
                          >
                            <img
                              src={m.mediaUrl}
                              alt="Attachment"
                              className="max-w-[260px] max-h-[320px] object-cover block"
                            />
                          </button>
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

            {/* Bottom Bar: Official Request Decision Panel OR Normal Message Composer */}
            {isActiveRequest ? (
              <div className="border-t border-[var(--ig-separator)] bg-[var(--ig-primary-bg)] shrink-0">
                <div className="px-5 py-4 text-center space-y-1.5">
                  <div className="text-[15px] font-semibold text-[var(--ig-primary-text)]">
                    {t.direct.acceptRequestTitle
                      .replace("{name}", activePeer.fullName || activePeer.username)
                      .replace("{username}", activePeer.username)}
                  </div>
                  <p className="text-[12px] leading-[17px] text-[var(--ig-secondary-text)]">
                    {t.direct.acceptRequestDesc}
                  </p>
                </div>
                <div className="grid grid-cols-3 border-t border-[var(--ig-separator)] divide-x divide-[var(--ig-separator)] h-[48px]">
                  <button
                    type="button"
                    onClick={() => handleRequestAction(activeConv.id, "block")}
                    className="text-[15px] font-semibold text-[var(--ig-destructive)] hover:bg-[var(--ig-hover-bg)]"
                  >
                    {t.settings.blockedPage.block}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRequestAction(activeConv.id, "delete")}
                    className="text-[15px] font-semibold text-[var(--ig-destructive)] hover:bg-[var(--ig-hover-bg)]"
                  >
                    {t.feed.delete}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRequestAction(activeConv.id, "accept")}
                    className="text-[15px] font-semibold text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)]"
                  >
                    {t.direct.accept}
                  </button>
                </div>
              </div>
            ) : (
              <div ref={pickerPopoverRef} className="px-4 md:px-5 py-3.5 relative shrink-0">
                {(uploadingPhoto || sendError) && (
                  <div
                    className={`mb-2 px-3 py-1.5 rounded-xl text-[12px] font-medium flex items-center justify-between ${
                      sendError
                        ? "bg-[var(--ig-destructive)]/12 text-[var(--ig-destructive)]"
                        : "bg-[var(--ig-secondary-bg)] text-[var(--ig-secondary-text)]"
                    }`}
                  >
                    <span>{sendError || t.direct.uploadingPhoto}</span>
                    {sendError && (
                      <button
                        type="button"
                        onClick={() => setSendError(null)}
                        aria-label={t.feed.cancel}
                        className="ml-2 hover:opacity-70"
                      >
                        <CloseIcon size={12} />
                      </button>
                    )}
                  </div>
                )}

                <ChatPickerPopover
                  open={pickerOpen}
                  tab={pickerTab}
                  onTabChange={setPickerTab}
                  onSelectEmoji={insertEmojiAtCursor}
                  onSelectSticker={(stickerId) =>
                    sendMessage({ stickerId, messageType: "STICKER" })
                  }
                  onClose={() => setPickerOpen(false)}
                />

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (isComposingRef.current) return;
                    if (inputText.trim()) {
                      sendMessage({ content: inputText.trim(), messageType: "TEXT" });
                    }
                  }}
                  className="flex items-center gap-3 min-h-[44px] rounded-full border border-[var(--ig-separator)] px-4"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (pickerOpen && pickerTab === "emoji") {
                        setPickerOpen(false);
                      } else {
                        setPickerTab("emoji");
                        setPickerOpen(true);
                      }
                    }}
                    className={`hover:opacity-60 transition-opacity ${
                      pickerOpen && pickerTab === "emoji" ? "text-[var(--ig-primary-button)]" : ""
                    }`}
                    title={t.direct.emojiTab}
                    aria-label={t.direct.emojiTab}
                  >
                    <EmojiIcon size={22} />
                  </button>

                  <input
                    ref={chatInputRef}
                    type="text"
                    name="dm-input"
                    value={inputText}
                    onCompositionStart={() => {
                      isComposingRef.current = true;
                    }}
                    onCompositionEnd={() => {
                      isComposingRef.current = false;
                    }}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={t.direct.messagePlaceholder}
                    className="flex-1 bg-transparent text-sm outline-none py-2"
                  />

                  {inputText.trim().length > 0 ? (
                    <button
                      type="submit"
                      disabled={sending}
                      className="text-sm font-semibold text-[var(--ig-link-text)] hover:text-[var(--ig-link-hover)] disabled:opacity-45"
                    >
                      {t.direct.send}
                    </button>
                  ) : (
                    <div className="flex items-center gap-3.5">
                      <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => sendMessage({ messageType: "HEART" })}
                        disabled={sending}
                        className="hover:opacity-60 disabled:opacity-40"
                        title={t.direct.sendHeart}
                        aria-label={t.direct.sendHeart}
                      >
                        <HeartIcon size={22} />
                      </button>
                      <button
                        type="button"
                        onClick={() => imageInputRef.current?.click()}
                        disabled={uploadingPhoto || sending}
                        className="hover:opacity-60 disabled:opacity-40"
                        title={t.direct.sendPhoto}
                        aria-label={t.direct.sendPhoto}
                      >
                        <ImageUploadIcon size={22} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (pickerOpen && pickerTab === "sticker") {
                            setPickerOpen(false);
                          } else {
                            setPickerTab("sticker");
                            setPickerOpen(true);
                          }
                        }}
                        className={`hover:opacity-60 transition-opacity ${
                          pickerOpen && pickerTab === "sticker" ? "text-[var(--ig-primary-button)]" : ""
                        }`}
                        title={t.direct.stickerTab}
                        aria-label={t.direct.stickerTab}
                      >
                        <StickerIcon size={22} />
                      </button>
                    </div>
                  )}
                </form>
              </div>
            )}
          </>
        )}
      </div>

      {/* Official Full-Screen (Mobile) / Modal (Desktop) New Message Picker */}
      <NewMessageModal
        open={newChatOpen}
        onClose={() => setNewChatOpen(false)}
        onStartChat={startConversationWithUsers}
      />

      {/* Official New Note Composer / Active Note Actions / Peer Note Reply */}
      <NoteComposerModal
        open={noteModalOpen}
        existingNote={myNote}
        viewingPeerNote={viewingPeerNote}
        onClose={() => {
          setNoteModalOpen(false);
          setViewingPeerNote(null);
        }}
        onNoteUpdated={(note) => setMyNote(note)}
        onReplyToPeerNote={handleReplyPeerNote}
      />

      <AccountSwitcherModal
        open={switcherOpen}
        onClose={() => setSwitcherOpen(false)}
      />

      {/* Full-Screen Chat Image Lightbox */}
      {lightboxImageUrl && (
        <div
          className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxImageUrl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImageUrl(null)}
            aria-label={t.feed.cancel}
            className="fixed top-5 right-5 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <CloseIcon size={20} />
          </button>
          <img
            src={lightboxImageUrl}
            alt="Attachment preview"
            onClick={(e) => e.stopPropagation()}
            className="max-w-[92vw] max-h-[88vh] rounded-xl object-contain shadow-2xl"
          />
        </div>
      )}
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
