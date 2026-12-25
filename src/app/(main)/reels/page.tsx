"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { UserAvatar } from "@/components/common/UserAvatar";
import { RichCaption } from "@/components/common/RichCaption";
import {
  HeartIcon,
  CommentIcon,
  ShareIcon,
  BookmarkIcon,
  EllipsisIcon,
  AudioOnIcon,
  AudioOffIcon,
  PlayIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  VerifiedBadgeIcon,
} from "@/components/icons/InstagramIcons";
import { formatCount } from "@/lib/format";
import type { PostDTO } from "@/types/instagram";

function ReelItem({
  reel,
  muted,
  onToggleMute,
}: {
  reel: PostDTO;
  muted: boolean;
  onToggleMute: () => void;
}) {
  const router = useRouter();
  const { user, isIOS, openPostModal, openShareModal, t, locale } = useApp();
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [paused, setPaused] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [isLiked, setIsLiked] = useState(reel.isLiked);
  const [likeCount, setLikeCount] = useState(reel.likeCount);
  const [isBookmarked, setIsBookmarked] = useState(reel.isBookmarked);
  const [isFollowing, setIsFollowing] = useState(Boolean(reel.author.isFollowing));
  const [showTranslated, setShowTranslated] = useState(false);

  const shareCount = Math.max(1, Math.round(likeCount * 0.06) + reel.commentCount);

  const media = reel.media[0];
  const isLandscape = Boolean(media && media.width > media.height);

  useEffect(() => {
    const el = containerRef.current;
    const vid = videoRef.current;
    if (!el || !vid) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio > 0.65) {
            vid.play().catch(() => { });
            setPaused(false);
          } else {
            vid.pause();
          }
        });
      },
      { threshold: [0.65] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => { });
      setPaused(false);
    } else {
      vid.pause();
      setPaused(true);
    }
  };

  const toggleLike = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    const next = !isLiked;
    setIsLiked(next);
    setLikeCount((c) => Math.max(0, c + (next ? 1 : -1)));
    const res = await fetch(`/api/posts/${reel.id}/like`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setIsLiked(data.isLiked);
      setLikeCount(data.likeCount);
    }
  };

  const toggleBookmark = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setIsBookmarked((b) => !b);
    await fetch(`/api/posts/${reel.id}/bookmark`, { method: "POST" });
  };

  const toggleFollow = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setIsFollowing((f) => !f);
    await fetch(`/api/users/${encodeURIComponent(reel.author.username)}/follow`, {
      method: "POST",
    });
  };

  return (
    <div
      ref={containerRef}
      className={`snap-start ${
        isIOS ? "h-[100dvh]" : "h-[calc(100dvh-49px)]"
      } md:h-screen flex items-center justify-center p-0 md:py-4 md:px-4`}
    >
      <div className="flex items-end justify-center md:gap-6 h-full md:max-h-[865px] w-full md:max-w-[1100px]">
        {/* Desktop Left Info Column */}
        <div className="hidden lg:flex flex-col justify-end w-[260px] pb-3 shrink-0 text-left">
          <div className="flex items-center gap-2.5 mb-2.5">
            <Link href={`/${encodeURIComponent(reel.author.username)}`}>
              <UserAvatar
                src={reel.author.avatarUrl}
                alt={reel.author.username}
                size={32}
              />
            </Link>
            <Link
              href={`/${encodeURIComponent(reel.author.username)}`}
              className="font-semibold text-[15px] leading-[20px] flex items-center gap-1 hover:opacity-80 truncate"
            >
              <span className="truncate">{reel.author.username}</span>
              {reel.author.isVerified && <VerifiedBadgeIcon size={14} />}
            </Link>
            {user && user.id !== reel.author.id && (
              <button
                type="button"
                onClick={toggleFollow}
                className="text-[14px] font-semibold text-[var(--ig-link-text)] hover:text-[var(--ig-link-hover)] shrink-0 ml-1"
              >
                {isFollowing ? t.feed.following : t.feed.follow}
              </button>
            )}
          </div>

          {reel.caption && (
            <div className="mb-2 space-y-1.5">
              <p
                className={`text-[15px] leading-[20px] ${
                  showTranslated ? "" : "line-clamp-3"
                } text-[var(--ig-primary-text)] break-words`}
              >
                <RichCaption text={reel.caption} />
              </p>
              {reel.caption.length > 60 && (
                <button
                  type="button"
                  onClick={() => setShowTranslated((s) => !s)}
                  className="text-[12px] font-semibold text-[var(--ig-secondary-text)] hover:text-[var(--ig-primary-text)]"
                >
                  {showTranslated ? t.postModal.hideReplies : t.feed.more}
                </button>
              )}
            </div>
          )}

          <div className="flex items-center gap-1.5 text-[13px] leading-[18px] text-[var(--ig-secondary-text)] truncate">
            <span>♫</span>
            <span className="truncate">
              {reel.audioName || `${reel.author.username} · ${t.reels.originalAudio}`}
            </span>
          </div>
        </div>

        {/* Video Canvas: Full-bleed edge-to-edge on mobile, 9:16 rounded-5px on desktop */}
        <div className="relative w-full h-full md:w-auto md:aspect-[9/16] md:max-w-[485px] rounded-none md:rounded-[5px] overflow-hidden bg-black md:shadow-[0_12px_48px_rgba(0,0,0,0.45)] select-none shrink-0">
          {/* Ambient blurred backdrop for horizontal Reels so no harsh black bars appear */}
          {media?.thumbnailUrl && isLandscape && (
            <img
              src={media.thumbnailUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-40 scale-110 pointer-events-none"
            />
          )}
          {/* Crisp poster behind video so there is NEVER a blank loading frame */}
          {media?.thumbnailUrl && (
            <img
              src={media.thumbnailUrl}
              alt={reel.caption || reel.author.username}
              className={`absolute inset-0 w-full h-full ${isLandscape ? "object-contain" : "object-cover"
                }`}
            />
          )}
          {media?.mediaType === "VIDEO" ? (
            <video
              ref={videoRef}
              src={media.mediaUrl}
              poster={media.thumbnailUrl || undefined}
              muted={muted}
              loop
              playsInline
              preload="metadata"
              onLoadedData={() => setVideoReady(true)}
              onPlaying={() => setVideoReady(true)}
              onTimeUpdate={(e) => {
                if (!videoReady && e.currentTarget.readyState >= 2) {
                  setVideoReady(true);
                }
              }}
              onClick={togglePlay}
              className={`relative z-[1] w-full h-full ${isLandscape ? "object-contain" : "object-cover"
                } cursor-pointer transition-opacity duration-200 ${videoReady ? "opacity-100" : "opacity-0"
                }`}
            />
          ) : (
            <img
              src={media?.mediaUrl}
              alt={reel.caption || reel.author.username}
              className="relative z-[1] w-full h-full object-cover"
            />
          )}

          {paused && media?.mediaType === "VIDEO" && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/15">
              <div className="w-16 h-16 rounded-full bg-black/55 text-white flex items-center justify-center">
                <PlayIcon size={28} />
              </div>
            </div>
          )}

          {media?.mediaType === "VIDEO" && (
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? "Unmute" : "Mute"}
              className="absolute top-[calc(16px+env(safe-area-inset-top,0px))] right-4 md:top-auto md:bottom-3.5 md:right-3.5 z-10 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/80"
            >
              {muted ? <AudioOffIcon size={14} /> : <AudioOnIcon size={14} />}
            </button>
          )}

          {/* Official Mobile / Tablet Bottom-Left Info Overlay */}
          <div
            className={`lg:hidden absolute bottom-0 left-0 right-0 pt-24 ${
              isIOS ? "pb-[calc(86px+env(safe-area-inset-bottom,0px))]" : "pb-4"
            } pl-4 pr-16 bg-gradient-to-t from-black/80 via-black/30 to-transparent text-white z-[5] pointer-events-none`}
          >
            <div className="flex items-center gap-2.5 mb-2 pointer-events-auto">
              <Link href={`/${encodeURIComponent(reel.author.username)}`}>
                <UserAvatar src={reel.author.avatarUrl} alt={reel.author.username} size={32} />
              </Link>
              <Link
                href={`/${encodeURIComponent(reel.author.username)}`}
                className="font-semibold text-[15px] flex items-center gap-1 truncate"
              >
                <span className="truncate">{reel.author.username}</span>
                {reel.author.isVerified && <VerifiedBadgeIcon size={12} />}
              </Link>
              {user && user.id !== reel.author.id && (
                <button
                  type="button"
                  onClick={toggleFollow}
                  className="h-[30px] px-3.5 rounded-[8px] border border-white/55 text-[14px] font-semibold text-white hover:bg-white/10 shrink-0 ml-1"
                >
                  {isFollowing ? t.feed.following : t.feed.follow}
                </button>
              )}
            </div>
            {reel.caption && (
              <div className="space-y-1 pointer-events-auto">
                <p
                  className={`text-[14px] leading-[20px] ${
                    showTranslated ? "" : "line-clamp-2"
                  } text-white/95 break-words`}
                >
                  <RichCaption text={reel.caption} />
                </p>
                {reel.caption.length > 50 && (
                  <button
                    type="button"
                    onClick={() => setShowTranslated((s) => !s)}
                    className="text-[12px] font-semibold text-white/80 active:opacity-60"
                  >
                    {showTranslated ? t.postModal.hideReplies : t.feed.more}
                  </button>
                )}
              </div>
            )}
            <div className="flex items-center gap-1.5 text-[12px] text-white/80 truncate mt-1.5">
              <span>♫</span>
              <span className="truncate">
                {reel.audioName || `${reel.author.username} · ${t.reels.originalAudio}`}
              </span>
            </div>
          </div>

          {/* Official Mobile Right Floating Action Column (inside video frame) */}
          <div
            className={`md:hidden absolute right-3 ${
              isIOS ? "bottom-[calc(88px+env(safe-area-inset-bottom,0px))]" : "bottom-5"
            } z-10 flex flex-col items-center gap-4 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]`}
          >
            <button
              type="button"
              onClick={toggleLike}
              className="flex flex-col items-center gap-1 active:scale-95"
            >
              <HeartIcon size={26} active={isLiked} red={isLiked} />
              <span className="text-[12px] font-semibold">
                {formatCount(likeCount, locale)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => openPostModal(reel.id)}
              className="flex flex-col items-center gap-1 active:scale-95"
            >
              <CommentIcon size={26} />
              <span className="text-[12px] font-semibold">
                {formatCount(reel.commentCount, locale)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => openShareModal(reel)}
              className="flex flex-col items-center gap-1 active:scale-95"
            >
              <ShareIcon size={26} />
              <span className="text-[12px] font-semibold">
                {formatCount(shareCount, locale)}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleBookmark}
              className="flex flex-col items-center gap-1 active:scale-95"
            >
              <BookmarkIcon size={24} active={isBookmarked} />
            </button>

            <button
              type="button"
              onClick={() => openPostModal(reel.id)}
              className="active:scale-95"
            >
              <EllipsisIcon size={22} />
            </button>

            <Link
              href={`/${encodeURIComponent(reel.author.username)}`}
              className="w-6 h-6 rounded-[4px] overflow-hidden border border-white/75 flex items-center justify-center bg-white/15"
            >
              {reel.author.avatarUrl ? (
                <img
                  src={reel.author.avatarUrl}
                  alt={reel.author.username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <UserAvatar src="" alt={reel.author.username} size={24} className="!rounded-[4px] !border-0" />
              )}
            </Link>
          </div>
        </div>

        {/* Desktop External Right Action Bar */}
        <div className="hidden md:flex lg:w-[260px] justify-start shrink-0">
          <div className="flex flex-col items-center gap-5 pb-3 text-[var(--ig-primary-text)] shrink-0">
            <button
              type="button"
              onClick={toggleLike}
              className="flex flex-col items-center gap-1 hover:opacity-70"
            >
              <HeartIcon size={26} active={isLiked} red={isLiked} />
              <span className="text-[13px] font-medium">
                {formatCount(likeCount, locale)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => openPostModal(reel.id)}
              className="flex flex-col items-center gap-1 hover:opacity-70"
            >
              <CommentIcon size={26} />
              <span className="text-[13px] font-medium">
                {formatCount(reel.commentCount, locale)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => openShareModal(reel)}
              className="flex flex-col items-center gap-1 hover:opacity-70"
            >
              <ShareIcon size={26} />
              <span className="text-[13px] font-medium">
                {formatCount(shareCount, locale)}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleBookmark}
              className="flex flex-col items-center gap-1 hover:opacity-70"
            >
              <BookmarkIcon size={26} active={isBookmarked} />
            </button>

            <button
              type="button"
              onClick={() => openPostModal(reel.id)}
              className="hover:opacity-70"
            >
              <EllipsisIcon size={26} />
            </button>

            <Link
              href={`/${encodeURIComponent(reel.author.username)}`}
              className="w-6 h-6 rounded-[4px] overflow-hidden border border-[var(--ig-primary-text)]/60 flex items-center justify-center bg-[var(--ig-secondary-bg)]"
            >
              {reel.author.avatarUrl ? (
                <img
                  src={reel.author.avatarUrl}
                  alt={reel.author.username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <UserAvatar src="" alt={reel.author.username} size={24} className="!rounded-[4px] !border-0" />
              )}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ReelsPage() {
  const { isIOS, feedVersion, t } = useApp();
  const [reels, setReels] = useState<PostDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [muted, setMuted] = useState(true);
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ig-reels-muted");
      if (saved === "0") setMuted(false);
      else if (saved === "1") setMuted(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleToggleMute = () => {
    setMuted((m) => {
      const next = !m;
      try {
        localStorage.setItem("ig-reels-muted", next ? "1" : "0");
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    setLoading(true);
    fetch("/api/reels", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => setReels(data.reels || []))
      .finally(() => setLoading(false));
  }, [feedVersion]);

  const scrollReel = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ top: dir * el.clientHeight, behavior: "smooth" });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        scrollReel(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        scrollReel(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (loading) {
    return (
      <div className="h-[100dvh] md:h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-[420px] h-[82vh] rounded-[8px] ig-skeleton" />
      </div>
    );
  }

  if (reels.length === 0) {
    return (
      <div className="h-screen flex flex-col items-center justify-center text-center px-6">
        <p className="text-lg font-semibold mb-1">{t.reels.emptyTitle}</p>
        <p className="text-sm text-[var(--ig-secondary-text)]">
          {t.reels.emptyDesc}
        </p>
      </div>
    );
  }

  return (
    <div className="relative">
      <div
        ref={scrollerRef}
        className={`${
          isIOS ? "h-[100dvh]" : "h-[calc(100dvh-49px)]"
        } md:h-screen overflow-y-scroll snap-y snap-mandatory no-scrollbar`}
      >
        {reels.map((reel) => (
          <ReelItem
            key={reel.id}
            reel={reel}
            muted={muted}
            onToggleMute={handleToggleMute}
          />
        ))}
      </div>

      <div className="hidden md:flex flex-col gap-4 fixed right-8 top-1/2 -translate-y-1/2 z-20">
        <button
          type="button"
          onClick={() => scrollReel(-1)}
          aria-label={t.reels.prevReel}
          className="w-[44px] h-[44px] rounded-full bg-[var(--ig-elevated-bg)] hover:bg-[var(--ig-highlight-hover)] border border-[var(--ig-subtle-border)] flex items-center justify-center shadow-lg transition-colors"
        >
          <ChevronUpIcon size={20} />
        </button>
        <button
          type="button"
          onClick={() => scrollReel(1)}
          aria-label={t.reels.nextReel}
          className="w-[44px] h-[44px] rounded-full bg-[var(--ig-elevated-bg)] hover:bg-[var(--ig-highlight-hover)] border border-[var(--ig-subtle-border)] flex items-center justify-center shadow-lg transition-colors"
        >
          <ChevronDownIcon size={20} />
        </button>
      </div>
    </div>
  );
}
