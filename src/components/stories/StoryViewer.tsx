"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { fmt } from "@/i18n";
import { UserAvatar } from "@/components/common/UserAvatar";
import {
  InstagramWordmark,
  CloseIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  ShareIcon,
  VerifiedBadgeIcon,
  AudioOnIcon,
  AudioOffIcon,
} from "@/components/icons/InstagramIcons";
import { formatRelativeTime } from "@/lib/format";
import type { StoryGroupDTO } from "@/types/instagram";

interface StoryViewerProps {
  groups: StoryGroupDTO[];
  initialGroupIndex: number;
  onClose: () => void;
  onStoryUpdated: () => void;
}

export function StoryViewer({
  groups,
  initialGroupIndex,
  onClose,
  onStoryUpdated,
}: StoryViewerProps) {
  const { user, t, locale } = useApp();
  const [groupIdx, setGroupIdx] = useState(initialGroupIndex);
  const [storyIdx, setStoryIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [replyText, setReplyText] = useState("");
  const [replySent, setReplySent] = useState(false);
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});
  const [deletingStory, setDeletingStory] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const currentGroup = groups[groupIdx];
  const currentStory = currentGroup?.stories[storyIdx];

  const isLiked = currentStory
    ? likedMap[currentStory.id] ?? currentStory.isLiked
    : false;

  const goNext = useCallback(() => {
    if (!currentGroup) return;
    if (storyIdx < currentGroup.stories.length - 1) {
      setStoryIdx((i) => i + 1);
      setProgress(0);
    } else if (groupIdx < groups.length - 1) {
      setGroupIdx((g) => g + 1);
      setStoryIdx(0);
      setProgress(0);
    } else {
      onClose();
    }
  }, [currentGroup, storyIdx, groupIdx, groups.length, onClose]);

  const goPrev = useCallback(() => {
    if (storyIdx > 0) {
      setStoryIdx((i) => i - 1);
      setProgress(0);
    } else if (groupIdx > 0) {
      const prevGroup = groups[groupIdx - 1];
      setGroupIdx((g) => g - 1);
      setStoryIdx(Math.max(0, prevGroup.stories.length - 1));
      setProgress(0);
    }
  }, [storyIdx, groupIdx, groups]);

  useEffect(() => {
    if (!currentStory || !user) return;
    fetch(`/api/stories/${currentStory.id}/view`, { method: "POST" })
      .then(() => onStoryUpdated())
      .catch(() => { });
  }, [currentStory?.id, user]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = muted;
    if (paused) {
      vid.pause();
    } else {
      vid.play().catch(() => { });
    }
  }, [paused, muted, currentStory?.id]);

  useEffect(() => {
    if (paused || !currentStory) return;
    const stepMs = 50;
    const increment = (stepMs / 5500) * 100;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + increment >= 100) {
          goNext();
          return 0;
        }
        return prev + increment;
      });
    }, stepMs);
    return () => clearInterval(timer);
  }, [paused, currentStory, goNext]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, goNext, goPrev]);

  const toggleLike = async () => {
    if (!currentStory || !user) return;
    const next = !isLiked;
    setLikedMap((prev) => ({ ...prev, [currentStory.id]: next }));
    await fetch(`/api/stories/${currentStory.id}/view`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toggleLike: true }),
    });
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !user || !currentGroup || !currentStory) return;
    if (currentGroup.user.id === user.id) return;

    const convRes = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId: currentGroup.user.id }),
    });
    if (convRes.ok) {
      const { conversationId } = await convRes.json();
      await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: replyText.trim(),
          storyId: currentStory.id,
          messageType: "STORY_REPLY",
        }),
      });
      setReplyText("");
      setReplySent(true);
      setTimeout(() => setReplySent(false), 2000);
    }
  };

  if (!currentGroup || !currentStory) return null;

  const prevGroup = groupIdx > 0 ? groups[groupIdx - 1] : null;
  const nextGroup = groupIdx < groups.length - 1 ? groups[groupIdx + 1] : null;

  return (
    <div className="fixed inset-0 z-[60] bg-[#1a1a1a] flex items-center justify-center select-none">
      <div className="hidden md:block fixed top-5 left-6 text-white z-20">
        <InstagramWordmark height={30} />
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label={t.feed.cancel}
        className="hidden md:block fixed top-5 right-6 text-white/90 hover:text-white p-2 z-20"
      >
        <CloseIcon size={26} />
      </button>

      <div className="flex items-center justify-center md:gap-8 w-full max-w-[1200px] px-0 md:px-4 h-full md:h-auto">
        <div className="hidden lg:flex w-[190px] justify-end">
          {prevGroup && (
            <button
              type="button"
              onClick={() => {
                setGroupIdx(groupIdx - 1);
                setStoryIdx(0);
                setProgress(0);
              }}
              className="relative w-[170px] h-[300px] rounded-xl overflow-hidden opacity-60 hover:opacity-80 transition-opacity"
            >
              {prevGroup.stories[0]?.mediaType === "VIDEO" ? (
                <video
                  src={prevGroup.stories[0]?.mediaUrl}
                  muted
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={prevGroup.stories[0]?.mediaUrl}
                  alt={prevGroup.user.username}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-black/45 flex flex-col items-center justify-center gap-2 text-white">
                <UserAvatar
                  src={prevGroup.user.avatarUrl}
                  alt={prevGroup.user.username}
                  size={48}
                  hasStory
                  hasUnreadStory={prevGroup.hasUnread}
                />
                <span className="text-xs font-semibold truncate max-w-[140px]">
                  {prevGroup.user.username}
                </span>
              </div>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={goPrev}
          disabled={groupIdx === 0 && storyIdx === 0}
          className="hidden sm:flex w-8 h-8 rounded-full bg-white/25 hover:bg-white/40 text-white items-center justify-center disabled:opacity-20 shrink-0"
        >
          <ChevronLeftIcon size={18} />
        </button>

        <div className="relative w-full md:max-w-[420px] h-[100dvh] md:h-[92vh] md:max-h-[780px] rounded-none md:rounded-xl overflow-hidden bg-black shadow-2xl flex flex-col">
          {currentStory.mediaType === "VIDEO" ? (
            <video
              ref={videoRef}
              src={currentStory.mediaUrl}
              autoPlay
              muted={muted}
              playsInline
              loop
              className="w-full h-full object-cover"
            />
          ) : (
            <img
              src={currentStory.mediaUrl}
              alt={currentStory.caption || currentGroup.user.username}
              className="w-full h-full object-cover"
            />
          )}

          <div
            className="absolute top-0 left-0 right-0 px-3.5 pb-3.5 bg-gradient-to-b from-black/70 via-black/30 to-transparent z-10"
            style={{ paddingTop: "calc(14px + env(safe-area-inset-top, 0px))" }}
          >
            <div className="flex gap-1 mb-3">
              {currentGroup.stories.map((st, idx) => (
                <div
                  key={st.id}
                  className="h-[2.5px] flex-1 rounded-full bg-white/35 overflow-hidden"
                >
                  <div
                    className="h-full bg-white transition-[width] duration-75"
                    style={{
                      width:
                        idx < storyIdx
                          ? "100%"
                          : idx === storyIdx
                            ? `${progress}%`
                            : "0%",
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-white">
              <Link
                href={`/${encodeURIComponent(currentGroup.user.username)}`}
                onClick={onClose}
                className="flex items-center gap-2.5 min-w-0"
              >
                <UserAvatar
                  src={currentGroup.user.avatarUrl}
                  alt={currentGroup.user.username}
                  size={32}
                />
                <span className="text-sm font-semibold truncate">
                  {currentGroup.user.username}
                </span>
                {currentGroup.user.isVerified && <VerifiedBadgeIcon size={13} />}
                <span className="text-xs text-white/75">
                  {formatRelativeTime(currentStory.createdAt, locale)}
                </span>
              </Link>

              <div className="flex items-center gap-2 shrink-0">
                {currentStory.mediaType === "VIDEO" && (
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? "Unmute" : "Mute"}
                    className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
                  >
                    {muted ? <AudioOffIcon size={15} /> : <AudioOnIcon size={15} />}
                  </button>
                )}
                {user?.id === currentGroup.user.id && (
                  <button
                    type="button"
                    disabled={deletingStory}
                    onClick={async () => {
                      if (!currentStory || deletingStory) return;
                      setDeletingStory(true);
                      try {
                        const res = await fetch(`/api/stories/${currentStory.id}`, {
                          method: "DELETE",
                        });
                        if (res.ok) {
                          onStoryUpdated();
                          goNext();
                        }
                      } finally {
                        setDeletingStory(false);
                      }
                    }}
                    className="text-xs font-semibold px-2.5 py-1 rounded bg-red-500/80 hover:bg-red-500 text-white disabled:opacity-50"
                  >
                    {t.auth.deleteStory}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="text-xs font-semibold px-2.5 py-1 rounded bg-white/15 hover:bg-white/25"
                >
                  {paused ? t.stories.play : t.stories.pause}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.feed.cancel}
                  className="md:hidden p-1 text-white/95 active:opacity-60"
                >
                  <CloseIcon size={20} />
                </button>
              </div>
            </div>
          </div>

          <div className="absolute inset-y-20 inset-x-0 flex z-10">
            <div className="w-1/3 h-full cursor-pointer" onClick={goPrev} />
            <div
              className="w-1/3 h-full cursor-pointer"
              onClick={() => setPaused((p) => !p)}
            />
            <div className="w-1/3 h-full cursor-pointer" onClick={goNext} />
          </div>

          <div
            className="absolute bottom-0 left-0 right-0 px-4 pt-4 bg-gradient-to-t from-black/80 via-black/35 to-transparent z-20"
            style={{ paddingBottom: "calc(16px + env(safe-area-inset-bottom, 0px))" }}
          >
            {currentStory.caption && (
              <p className="text-white text-sm text-center mb-3 drop-shadow">
                {currentStory.caption}
              </p>
            )}

            {replySent && (
              <div className="text-center text-xs text-emerald-300 font-medium mb-2">
                {fmt(t.stories.replySent, { username: currentGroup.user.username })}
              </div>
            )}

            {user && currentGroup.user.id !== user.id ? (
              <form onSubmit={handleReply} className="flex items-center gap-3">
                <input
                  type="text"
                  name="story-reply"
                  value={replyText}
                  onFocus={() => setPaused(true)}
                  onBlur={() => setPaused(false)}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={fmt(t.stories.replyPlaceholder, {
                    username: currentGroup.user.username,
                  })}
                  className="flex-1 h-[42px] rounded-full border border-white/60 bg-black/25 px-4 text-sm text-white placeholder:text-white/75 outline-none focus:border-white"
                />
                <button
                  type="button"
                  onClick={toggleLike}
                  className="text-white hover:scale-110 transition-transform"
                >
                  <HeartIcon size={24} active={isLiked} red={isLiked} />
                </button>
                <button
                  type="submit"
                  className="text-white hover:opacity-80 disabled:opacity-40"
                  disabled={!replyText.trim()}
                >
                  <ShareIcon size={22} />
                </button>
              </form>
            ) : (
              <div className="text-xs text-white/75 text-center">
                {fmt(t.stories.seenBy, { count: currentStory.viewCount })}
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={goNext}
          className="hidden sm:flex w-8 h-8 rounded-full bg-white/25 hover:bg-white/40 text-white items-center justify-center shrink-0"
        >
          <ChevronRightIcon size={18} />
        </button>

        <div className="hidden lg:flex w-[190px] justify-start">
          {nextGroup && (
            <button
              type="button"
              onClick={() => {
                setGroupIdx(groupIdx + 1);
                setStoryIdx(0);
                setProgress(0);
              }}
              className="relative w-[170px] h-[300px] rounded-xl overflow-hidden opacity-60 hover:opacity-80 transition-opacity"
            >
              {nextGroup.stories[0]?.mediaType === "VIDEO" ? (
                <video
                  src={nextGroup.stories[0]?.mediaUrl}
                  muted
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={nextGroup.stories[0]?.mediaUrl}
                  alt={nextGroup.user.username}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-black/45 flex flex-col items-center justify-center gap-2 text-white">
                <UserAvatar
                  src={nextGroup.user.avatarUrl}
                  alt={nextGroup.user.username}
                  size={48}
                  hasStory
                  hasUnreadStory={nextGroup.hasUnread}
                />
                <span className="text-xs font-semibold truncate max-w-[140px]">
                  {nextGroup.user.username}
                </span>
              </div>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
