"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { fmt } from "@/i18n";
import { UserAvatar } from "@/components/common/UserAvatar";
import { RichCaption } from "@/components/common/RichCaption";
import { MediaCarousel } from "@/components/common/MediaCarousel";
import {
  HeartIcon,
  CommentIcon,
  ShareIcon,
  BookmarkIcon,
  EllipsisIcon,
  VerifiedBadgeIcon,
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
  const [noticeText, setNoticeText] = useState<string | null>(null);
  const optionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!optionsOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (optionsRef.current && !optionsRef.current.contains(e.target as Node)) {
        setOptionsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOptionsOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [optionsOpen]);

  const flashNotice = (msg: string) => {
    setNoticeText(msg);
    setOptionsOpen(false);
    setTimeout(() => setNoticeText(null), 1800);
  };

  const isAuthor = user?.id === post.author.id;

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
    flashNotice(t.feed.linkCopied);
  };

  const handleCopyEmbed = () => {
    const url = `${window.location.origin}/p/${post.id}`;
    const code = `<iframe src="${url}" width="400" height="520" frameborder="0"></iframe>`;
    navigator.clipboard?.writeText(code);
    flashNotice(t.feed.embedCopied);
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
            <div className="flex items-center gap-1 text-[15px] leading-[18px]">
              <Link
                href={`/${encodeURIComponent(post.author.username)}`}
                className="font-semibold hover:opacity-70 truncate"
              >
                {post.author.username}
              </Link>
              {post.author.isVerified && (
                <VerifiedBadgeIcon size={14} className="shrink-0" />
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
              <div className="text-[13px] text-[var(--ig-secondary-text)] leading-[18px] truncate">
                {post.location}
              </div>
            )}
          </div>
        </div>

        <div ref={optionsRef} className="relative">
          <button
            type="button"
            onClick={() => setOptionsOpen((o) => !o)}
            className="p-1 hover:opacity-60"
            aria-label={t.feed.more}
            aria-expanded={optionsOpen}
          >
            <EllipsisIcon size={24} />
          </button>

          {optionsOpen && (
            <div
              role="menu"
              className="absolute right-0 top-[36px] z-40 w-[282px] rounded-[16px] bg-[var(--ig-menu-bg)] p-2 text-left"
              style={{ boxShadow: "0 4px 20px rgba(0, 0, 0, 0.4)" }}
            >
              {isAuthor ? (
                <>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOptionsOpen(false);
                      openPostModal(post.id);
                    }}
                    className="flex items-center w-full h-[50px] px-4 rounded-[8px] text-[15px] leading-[18px] font-medium text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)] transition-colors"
                  >
                    {t.auth.editPost}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleDeletePost}
                    className="flex items-center w-full h-[50px] px-4 rounded-[8px] text-[15px] leading-[18px] font-semibold text-[var(--ig-destructive)] hover:bg-[var(--ig-hover-bg)] transition-colors"
                  >
                    {t.feed.delete}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => flashNotice(t.feed.reportedNotice)}
                    className="flex items-center w-full h-[50px] px-4 rounded-[8px] text-[15px] leading-[18px] font-semibold text-[var(--ig-destructive)] hover:bg-[var(--ig-hover-bg)] transition-colors"
                  >
                    {t.feed.report}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      toggleFollow();
                      setOptionsOpen(false);
                    }}
                    className={`flex items-center w-full h-[50px] px-4 rounded-[8px] text-[15px] leading-[18px] hover:bg-[var(--ig-hover-bg)] transition-colors ${isFollowing
                        ? "font-semibold text-[var(--ig-destructive)]"
                        : "text-[var(--ig-primary-text)]"
                      }`}
                  >
                    {isFollowing ? t.feed.unfollowShort : t.feed.follow}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => flashNotice(t.feed.addToFavorites)}
                    className="flex items-center w-full h-[50px] px-4 rounded-[8px] text-[15px] leading-[18px] text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)] transition-colors"
                  >
                    {t.feed.addToFavorites}
                  </button>
                </>
              )}

              <Link
                href={`/${encodeURIComponent(post.author.username)}`}
                onClick={() => setOptionsOpen(false)}
                role="menuitem"
                className="flex items-center w-full h-[50px] px-4 rounded-[8px] text-[15px] leading-[18px] text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)] transition-colors"
              >
                {t.feed.aboutAccount}
              </Link>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOptionsOpen(false);
                  openPostModal(post.id);
                }}
                className="flex items-center w-full h-[50px] px-4 rounded-[8px] text-[15px] leading-[18px] text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)] transition-colors"
              >
                {t.feed.goToPost}
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOptionsOpen(false);
                  if (!requireLogin()) openShareModal(post);
                }}
                className="flex items-center w-full h-[50px] px-4 rounded-[8px] text-[15px] leading-[18px] text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)] transition-colors"
              >
                {t.feed.shareTo}
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={handleCopyLink}
                className="flex items-center w-full h-[50px] px-4 rounded-[8px] text-[15px] leading-[18px] text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)] transition-colors"
              >
                {t.feed.copyLink}
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={handleCopyEmbed}
                className="flex items-center w-full h-[50px] px-4 rounded-[8px] text-[15px] leading-[18px] text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)] transition-colors"
              >
                {t.feed.embed}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Media Frame: edge-to-edge 0px radius on mobile, rounded-6px on desktop, supports touch swipe + mouse drag + trackpad */}
      <div
        className={`relative w-full ${aspectClass} rounded-none md:rounded-[6px] overflow-hidden bg-black border-y md:border border-[var(--ig-separator)] select-none`}
      >
        <MediaCarousel
          media={post.media}
          slideIdx={slideIdx}
          onSlideChange={setSlideIdx}
          altFallback={post.caption || post.author.username}
          onDoubleTap={handleDoubleTap}
          variant="feed"
        >
          {showBigHeart && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
              <HeartIcon
                size={96}
                active
                red
                className="animate-ig-heart-burst drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)]"
              />
            </div>
          )}
        </MediaCarousel>
      </div>

      {/* Official 2026: Carousel pagination dots BELOW media frame */}
      {post.media.length > 1 && (
        <div className="flex items-center justify-center gap-1 pt-2.5 pb-0.5">
          {post.media.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSlideIdx(idx)}
              className={`w-1.5 h-1.5 rounded-full transition-colors ${idx === slideIdx
                  ? "bg-[var(--ig-primary-button)]"
                  : "bg-[var(--ig-stroke)]"
                }`}
            />
          ))}
        </div>
      )}

      {/* Inline Action Bar (12px horizontal inset matching official 446px inner bar) */}
      <div className="flex items-center justify-between pt-2.5 pb-2 px-3">
        <div className="flex items-center gap-5">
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
                <span className="text-[15px] leading-[18px] font-semibold">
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
                <span className="text-[15px] leading-[18px] font-semibold">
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
          <div className="flex items-center gap-2 text-[15px] leading-[18px] mb-1.5 px-3 text-[var(--ig-primary-text)]">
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

      {post.caption && (
        <div className="text-[15px] leading-[20px] px-3 break-words">
          <Link
            href={`/${encodeURIComponent(post.author.username)}`}
            className="font-semibold hover:opacity-70 inline-flex items-center gap-1 mr-1.5 align-baseline"
          >
            <span>{post.author.username}</span>
            {post.author.isVerified && <VerifiedBadgeIcon size={13} className="shrink-0" />}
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

      {noticeText && (
        <div className="fixed bottom-[calc(84px+env(safe-area-inset-bottom,0px))] md:bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-[10px] bg-[var(--ig-menu-bg)] text-[var(--ig-primary-text)] text-[14px] font-medium shadow-lg border border-[var(--ig-subtle-border)]">
          {noticeText}
        </div>
      )}
    </article>
  );
}
