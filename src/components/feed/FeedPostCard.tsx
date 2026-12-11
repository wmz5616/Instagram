"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { fmt } from "@/i18n";
import { UserAvatar } from "@/components/common/UserAvatar";
import { RichCaption } from "@/components/common/RichCaption";
import {
  HeartIcon,
  CommentIcon,
  ShareIcon,
  BookmarkIcon,
  EllipsisIcon,
  VerifiedBadgeIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  AudioOnIcon,
  AudioOffIcon,
} from "@/components/icons/InstagramIcons";
import { formatRelativeTime, formatCount, truncateAtWord } from "@/lib/format";
import type { PostDTO } from "@/types/instagram";

interface FeedPostCardProps {
  post: PostDTO;
  onDeleted?: (postId: string) => void;
}

export function FeedPostCard({ post, onDeleted }: FeedPostCardProps) {
  const router = useRouter();
  const { user, openPostModal, openShareModal, t, locale } = useApp();

  const [isLiked, setIsLiked] = useState(post.isLiked);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [isBookmarked, setIsBookmarked] = useState(post.isBookmarked);
  const [isFollowing, setIsFollowing] = useState(Boolean(post.author.isFollowing));
  const [slideIdx, setSlideIdx] = useState(0);
  const [showBigHeart, setShowBigHeart] = useState(false);
  const [likeAnimating, setLikeAnimating] = useState(false);
  const [captionExpanded, setCaptionExpanded] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [muted, setMuted] = useState(true);
  const [copied, setCopied] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const isAuthor = user?.id === post.author.id;
  const currentMedia = post.media[slideIdx] || post.media[0];

  const requireLogin = () => {
    if (!user) {
      router.push("/login");
      return true;
    }
    return false;
  };

  const toggleLike = async (forceLike = false) => {
    if (requireLogin()) return;
    if (forceLike && isLiked) return;

    const nextLiked = !isLiked;
    setIsLiked(nextLiked);
    setLikeCount((c) => Math.max(0, c + (nextLiked ? 1 : -1)));
    setLikeAnimating(true);
    setTimeout(() => setLikeAnimating(false), 350);

    const res = await fetch(`/api/posts/${post.id}/like`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setIsLiked(data.isLiked);
      setLikeCount(data.likeCount);
    }
  };

  const handleDoubleTap = () => {
    setShowBigHeart(true);
    setTimeout(() => setShowBigHeart(false), 850);
    if (!isLiked) {
      toggleLike(true);
    }
  };

  const toggleBookmark = async () => {
    if (requireLogin()) return;
    setIsBookmarked((b) => !b);
    const res = await fetch(`/api/posts/${post.id}/bookmark`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setIsBookmarked(data.isBookmarked);
    }
  };

  const toggleFollow = async () => {
    if (requireLogin()) return;
    setIsFollowing((f) => !f);
    const res = await fetch(
      `/api/users/${encodeURIComponent(post.author.username)}/follow`,
      { method: "POST" }
    );
    if (res.ok) {
      const data = await res.json();
      setIsFollowing(data.isFollowing);
    }
  };

  const handleDeletePost = async () => {
    const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
    if (res.ok) {
      setOptionsOpen(false);
      onDeleted?.(post.id);
    }
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}/p/${post.id}`;
    navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
      setOptionsOpen(false);
    }, 1000);
  };

  const aspectClass =
    post.aspectRatio === "4:5"
      ? "aspect-[3/4]"
      : post.aspectRatio === "16:9"
      ? "aspect-video"
      : post.aspectRatio === "9:16"
      ? "aspect-[3/4]"
      : "aspect-square";

  const firstLiker = post.likedByPreview?.[0];

  return (
    <article className="w-full max-w-[470px] mx-auto pb-4 mb-5">
      {/* Header */}
      <div className="flex items-center justify-between py-2.5 px-1">
        <div className="flex items-center gap-3 min-w-0">
          <Link href={`/${encodeURIComponent(post.author.username)}`}>
            <UserAvatar
              src={post.author.avatarUrl}
              alt={post.author.username}
              size={32}
              hasStory={post.author.hasActiveStory}
              hasUnreadStory={post.author.hasUnreadStory}
            />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-1 text-[14px] leading-[18px]">
              <Link
                href={`/${encodeURIComponent(post.author.username)}`}
                className="font-semibold hover:opacity-70 truncate"
              >
                {post.author.username}
              </Link>
              {post.author.isVerified && (
                <VerifiedBadgeIcon size={12} className="shrink-0" />
              )}
              <span className="text-[var(--ig-secondary-text)] mx-0.5">•</span>
              <span className="text-[var(--ig-secondary-text)] shrink-0">
                {formatRelativeTime(post.createdAt, locale)}
              </span>
              {!isAuthor && !isFollowing && user && (
                <>
                  <span className="text-[var(--ig-secondary-text)] mx-0.5">•</span>
                  <button
                    type="button"
                    onClick={toggleFollow}
                    className="font-semibold text-[var(--ig-link-text)] hover:text-[var(--ig-link-hover)]"
                  >
                    {t.feed.follow}
                  </button>
                </>
              )}
            </div>
            {post.location && (
              <div className="text-[12px] text-[var(--ig-secondary-text)] leading-[16px] truncate">
                {post.location}
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOptionsOpen(true)}
          className="p-1 hover:opacity-60"
          aria-label={t.feed.more}
        >
          <EllipsisIcon size={24} />
        </button>
      </div>

      {/* Media Frame: edge-to-edge 0px radius on mobile, rounded-6px on desktop */}
      <div
        onDoubleClick={handleDoubleTap}
        className={`relative w-full ${aspectClass} rounded-none md:rounded-[6px] overflow-hidden bg-black border-y md:border border-[var(--ig-separator)] select-none`}
      >
        {currentMedia?.mediaType === "VIDEO" ? (
          <>
            <video
              ref={videoRef}
              src={currentMedia.mediaUrl}
              poster={currentMedia.thumbnailUrl || undefined}
              muted={muted}
              loop
              autoPlay
              playsInline
              onClick={() => {
                if (!videoRef.current) return;
                if (videoRef.current.paused) videoRef.current.play();
                else videoRef.current.pause();
              }}
              className="w-full h-full object-cover cursor-pointer"
              style={{ filter: currentMedia.filterCss || undefined }}
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMuted((m) => !m);
              }}
              className="absolute bottom-3.5 right-3.5 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black/85"
            >
              {muted ? <AudioOffIcon size={13} /> : <AudioOnIcon size={13} />}
            </button>
          </>
        ) : (
          <img
            src={currentMedia?.mediaUrl}
            alt={currentMedia?.altText || post.caption || post.author.username}
            className="w-full h-full object-cover"
            style={{ filter: currentMedia?.filterCss || undefined }}
            draggable={false}
          />
        )}

        {showBigHeart && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <HeartIcon
              size={96}
              active
              red
              className="animate-ig-heart-burst drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)]"
            />
          </div>
        )}

        {post.media.length > 1 && (
          <>
            <div className="opacity-0 hover:opacity-100 transition-opacity absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/70 text-white text-[12px] font-medium pointer-events-none">
              {slideIdx + 1}/{post.media.length}
            </div>

            {slideIdx > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSlideIdx((i) => i - 1);
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 text-black shadow flex items-center justify-center hover:bg-white"
              >
                <ChevronLeftIcon size={16} />
              </button>
            )}

            {slideIdx < post.media.length - 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSlideIdx((i) => i + 1);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 text-black shadow flex items-center justify-center hover:bg-white"
              >
                <ChevronRightIcon size={16} />
              </button>
            )}
          </>
        )}
      </div>

      {/* Official 2026: Carousel pagination dots BELOW media frame */}
      {post.media.length > 1 && (
        <div className="flex items-center justify-center gap-1 pt-2.5 pb-0.5">
          {post.media.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSlideIdx(idx)}
              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                idx === slideIdx
                  ? "bg-[var(--ig-primary-button)]"
                  : "bg-[var(--ig-stroke)]"
              }`}
            />
          ))}
        </div>
      )}

      {/* Inline Action Bar (12px horizontal inset matching official 446px inner bar) */}
      <div className="flex items-center justify-between pt-2.5 pb-2 px-3">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => toggleLike(false)}
            className="flex items-center gap-1.5 hover:opacity-70 transition-opacity"
          >
            <span className={likeAnimating ? "animate-ig-like-bounce inline-flex" : "inline-flex"}>
              <HeartIcon size={24} active={isLiked} red={isLiked} />
            </span>
            {!post.hideLikeCount &&
              !(user?.hideLikeAndShareCounts && user?.id !== post.author.id) &&
              likeCount > 0 && (
              <span className="text-[14px] font-semibold">
                {formatCount(likeCount, locale)}
              </span>
            )}
          </button>

          {!post.disableComments && (
            <button
              type="button"
              onClick={() => openPostModal(post.id)}
              className="flex items-center gap-1.5 hover:opacity-70 transition-opacity"
            >
              <CommentIcon size={24} />
              {post.commentCount > 0 && (
                <span className="text-[14px] font-semibold">
                  {formatCount(post.commentCount, locale)}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (!requireLogin()) openShareModal(post);
            }}
            className="flex items-center gap-1.5 hover:opacity-70 transition-opacity"
          >
            <ShareIcon size={24} />
          </button>
        </div>

        <button
          type="button"
          onClick={toggleBookmark}
          className="hover:opacity-70 transition-opacity"
        >
          <BookmarkIcon size={24} active={isBookmarked} />
        </button>
      </div>

      {/* Social Proof Liked-by Line with Overlapping 18px Mini-Avatars */}
      {!post.hideLikeCount &&
        !(user?.hideLikeAndShareCounts && user?.id !== post.author.id) &&
        likeCount > 0 &&
        firstLiker && (
        <div className="flex items-center gap-2 text-[14px] mb-1.5 px-3 text-[var(--ig-primary-text)]">
          {post.likedByAvatars && post.likedByAvatars.length > 0 && (
            <span className="flex items-center -space-x-1.5 shrink-0">
              {post.likedByAvatars.slice(0, 2).map((av, idx) => (
                <img
                  key={idx}
                  src={av}
                  alt=""
                  className="w-[18px] h-[18px] rounded-full object-cover ring-2 ring-[var(--ig-primary-bg)]"
                />
              ))}
            </span>
          )}
          <div className="min-w-0 truncate">
            <Link
              href={`/${encodeURIComponent(firstLiker)}`}
              className="font-semibold hover:opacity-75"
            >
              {firstLiker}
            </Link>{" "}
            {likeCount > 1
              ? fmt(t.feed.likedByMany, { count: formatCount(likeCount - 1, locale) })
              : t.feed.likedByOne}
          </div>
        </div>
      )}

      {/* Caption */}
      {post.caption && (
        <div className="text-[14px] leading-[19px] px-3 break-words">
          <Link
            href={`/${encodeURIComponent(post.author.username)}`}
            className="font-semibold hover:opacity-70 mr-1.5"
          >
            {post.author.username}
          </Link>
          {post.caption.length > 115 && !captionExpanded ? (
            <>
              <RichCaption text={truncateAtWord(post.caption, 115)} />
              <span>... </span>
              <button
                type="button"
                onClick={() => setCaptionExpanded(true)}
                className="text-[var(--ig-secondary-text)]"
              >
                {t.feed.more}
              </button>
            </>
          ) : (
            <RichCaption text={post.caption} />
          )}
        </div>
      )}

      {/* Options Modal */}
      {optionsOpen && (
        <div
          className="fixed inset-0 z-50 bg-[var(--ig-overlay)] flex items-center justify-center p-4"
          onClick={() => setOptionsOpen(false)}
        >
          <div
            className="w-full max-w-[400px] rounded-2xl bg-[var(--ig-menu-bg)] overflow-hidden text-center text-[14px]"
            onClick={(e) => e.stopPropagation()}
          >
            {isAuthor ? (
              <button
                type="button"
                onClick={handleDeletePost}
                className="w-full py-3.5 font-bold text-[var(--ig-destructive)] border-b border-[var(--ig-elevated-separator)] hover:bg-[var(--ig-hover-bg)]"
              >
                {t.feed.delete}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  toggleFollow();
                  setOptionsOpen(false);
                }}
                className="w-full py-3.5 font-bold text-[var(--ig-destructive)] border-b border-[var(--ig-elevated-separator)] hover:bg-[var(--ig-hover-bg)]"
              >
                {isFollowing ? t.feed.unfollow : t.feed.follow}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setOptionsOpen(false);
                openPostModal(post.id);
              }}
              className="w-full py-3.5 border-b border-[var(--ig-elevated-separator)] hover:bg-[var(--ig-hover-bg)]"
            >
              {t.feed.viewDetails}
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              className="w-full py-3.5 border-b border-[var(--ig-elevated-separator)] hover:bg-[var(--ig-hover-bg)]"
            >
              {copied ? t.feed.linkCopied : t.feed.copyLink}
            </button>
            <button
              type="button"
              onClick={() => setOptionsOpen(false)}
              className="w-full py-3.5 hover:bg-[var(--ig-hover-bg)]"
            >
              {t.feed.cancel}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
