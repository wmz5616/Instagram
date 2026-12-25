"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { fmt } from "@/i18n";
import { UserAvatar } from "@/components/common/UserAvatar";
import { RichCaption } from "@/components/common/RichCaption";
import { MediaCarousel } from "@/components/common/MediaCarousel";
import { SettingsBackChevronIcon } from "@/components/icons/SettingsIcons";
import {
  CloseIcon,
  HeartIcon,
  CommentIcon,
  ShareIcon,
  BookmarkIcon,
  VerifiedBadgeIcon,
  EllipsisIcon,
  EmojiIcon,
} from "@/components/icons/InstagramIcons";
import { formatRelativeTime, formatCount, truncateAtWord } from "@/lib/format";
import type { PostDTO, CommentDTO } from "@/types/instagram";

interface PostDetailModalProps {
  postId: string | null;
  onClose: () => void;
}

export function PostDetailModal({ postId, onClose }: PostDetailModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isIOS, openShareModal, bumpFeedVersion, t, locale } = useApp();
  const [post, setPost] = useState<PostDTO | null>(null);
  const [comments, setComments] = useState<CommentDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [commentText, setCommentText] = useState("");
  const [replyTarget, setReplyTarget] = useState<{ id: string; username: string } | null>(null);
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});
  const [mobileCommentsOpen, setMobileCommentsOpen] = useState(false);
  const [mobileCaptionExpanded, setMobileCaptionExpanded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isFollowingAuthor, setIsFollowingAuthor] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editCaption, setEditCaption] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editHideLikes, setEditHideLikes] = useState(false);
  const [editDisableComments, setEditDisableComments] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const commentInputRef = useRef<HTMLInputElement>(null);
  const mobileCommentInputRef = useRef<HTMLInputElement>(null);
  const prevPathRef = useRef(pathname);

  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      if (postId) onClose();
    }
  }, [pathname, postId, onClose]);

  useEffect(() => {
    if (!postId) return;
    setLoading(true);
    setSlideIdx(0);
    setReplyTarget(null);
    setCommentText("");
    setMobileCommentsOpen(false);
    setMobileCaptionExpanded(false);

    Promise.all([
      fetch(`/api/posts/${postId}`, { cache: "no-store" }).then((r) => r.json()),
      fetch(`/api/posts/${postId}/comments`, { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([postData, commentsData]) => {
        setPost(postData.post || null);
        setIsFollowingAuthor(Boolean(postData.post?.author?.isFollowing));
        setComments(commentsData.comments || []);
      })
      .finally(() => setLoading(false));
  }, [postId]);

  useEffect(() => {
    if (!postId) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowLeft") {
        setSlideIdx((i) => Math.max(0, i - 1));
      } else if (e.key === "ArrowRight") {
        setSlideIdx((i) => {
          const max = (post?.media.length || 1) - 1;
          return Math.min(max, i + 1);
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [postId, onClose, post?.media.length]);

  if (!postId) return null;

  const togglePostLike = async () => {
    if (!user) {
      onClose();
      router.push("/login");
      return;
    }
    if (!post) return;
    const nextLiked = !post.isLiked;
    setPost({
      ...post,
      isLiked: nextLiked,
      likeCount: Math.max(0, post.likeCount + (nextLiked ? 1 : -1)),
    });
    const res = await fetch(`/api/posts/${post.id}/like`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setPost((p) => (p ? { ...p, isLiked: data.isLiked, likeCount: data.likeCount } : null));
    }
  };

  const toggleBookmark = async () => {
    if (!user || !post) return;
    setPost({ ...post, isBookmarked: !post.isBookmarked });
    await fetch(`/api/posts/${post.id}/bookmark`, { method: "POST" });
  };

  const toggleCommentLike = async (commentId: string, parentId: string | null) => {
    if (!user) return;
    const res = await fetch(`/api/comments/${commentId}/like`, { method: "POST" });
    if (!res.ok) return;
    const data = await res.json();
    setComments((prev) =>
      prev.map((c) => {
        if (!parentId && c.id === commentId) {
          return { ...c, isLiked: data.isLiked, likeCount: data.likeCount };
        }
        if (parentId && c.id === parentId) {
          return {
            ...c,
            replies: (c.replies || []).map((r) =>
              r.id === commentId
                ? { ...r, isLiked: data.isLiked, likeCount: data.likeCount }
                : r
            ),
          };
        }
        return c;
      })
    );
  };

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onClose();
      router.push("/login");
      return;
    }
    if (!post || !commentText.trim() || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/posts/${post.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: commentText.trim(),
          parentId: replyTarget?.id || null,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (replyTarget) {
          setComments((prev) =>
            prev.map((c) =>
              c.id === replyTarget.id
                ? {
                  ...c,
                  replyCount: c.replyCount + 1,
                  replies: [...(c.replies || []), data.comment],
                }
                : c
            )
          );
          setExpandedReplies((prev) => ({ ...prev, [replyTarget.id]: true }));
        } else {
          setComments((prev) => [...prev, data.comment]);
        }
        setPost((p) => (p ? { ...p, commentCount: data.commentCount } : null));
        setCommentText("");
        setReplyTarget(null);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleFollow = async () => {
    if (!user || !post) return;
    setIsFollowingAuthor((f) => !f);
    const res = await fetch(
      `/api/users/${encodeURIComponent(post.author.username)}/follow`,
      { method: "POST" }
    );
    if (res.ok) {
      const data = await res.json();
      setIsFollowingAuthor(data.isFollowing);
    }
  };

  const handleDelete = async () => {
    if (!post) return;
    const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
    if (res.ok) {
      bumpFeedVersion();
      onClose();
    }
  };

  const openEditModal = () => {
    if (!post) return;
    setEditCaption(post.caption || "");
    setEditLocation(post.location || "");
    setEditHideLikes(Boolean(post.hideLikeCount));
    setEditDisableComments(Boolean(post.disableComments));
    setEditOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post || savingEdit) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caption: editCaption,
          location: editLocation,
          hideLikeCount: editHideLikes,
          disableComments: editDisableComments,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.post) setPost(data.post);
        bumpFeedVersion();
        setEditOpen(false);
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    const res = await fetch(`/api/comments/${commentId}`, { method: "DELETE" });
    if (res.ok) {
      setComments((prev) =>
        prev
          .filter((c) => c.id !== commentId)
          .map((c) => ({
            ...c,
            replies: c.replies?.filter((r) => r.id !== commentId),
          }))
      );
      setPost((prev) =>
        prev ? { ...prev, commentCount: Math.max(0, prev.commentCount - 1) } : prev
      );
      bumpFeedVersion();
    }
  };

  const firstLiker = post?.likedByPreview?.[0];
  const mobileAspectClass =
    post?.aspectRatio === "16:9"
      ? "aspect-video"
      : post?.aspectRatio === "1:1"
        ? "aspect-square"
        : "aspect-[3/4]";

  return (
    <>
      {/* =====================================================================
          1. OFFICIAL 2026 MOBILE POST DETAIL VIEW (< md)
          - Full-bleed `fixed inset-0` so underlying Reels/Profile NEVER peeks through behind floating iOS Liquid Glass nav
          - Comments view (`mobileCommentsOpen`) uses `z-[60]` above bottom nav so the bottom comment input docks cleanly
         ===================================================================== */}
      <div
        className={`md:hidden fixed inset-0 ${
          mobileCommentsOpen ? "z-[60]" : "z-[35]"
        } bg-[var(--ig-primary-bg)] text-[var(--ig-primary-text)] flex flex-col ios-safe-pt`}
      >
        {/* Official 44px Mobile Top Bar: `< | 帖子` OR `< | 评论` (when comments view open) */}
        <header className="h-[44px] px-4 border-b border-[var(--ig-separator)] flex items-center justify-between shrink-0 bg-[var(--ig-primary-bg)]">
          <button
            type="button"
            onClick={() => {
              if (mobileCommentsOpen) setMobileCommentsOpen(false);
              else onClose();
            }}
            aria-label={t.more.back}
            className="w-8 h-8 -ml-1.5 flex items-center justify-center text-[var(--ig-primary-text)] active:opacity-60"
          >
            <SettingsBackChevronIcon size={24} />
          </button>
          <h1 className="text-[17px] leading-[22px] font-semibold text-[var(--ig-primary-text)]">
            {mobileCommentsOpen ? t.settings.menu.comments : t.profile.posts}
          </h1>
          <span className="w-8" aria-hidden="true" />
        </header>

        {loading || !post ? (
          <div className="flex-1 flex items-center justify-center text-[14px] text-[var(--ig-secondary-text)]">
            {loading ? t.postModal.loading : t.postModal.notFound}
          </div>
        ) : mobileCommentsOpen ? (
          /* Official 2026 Mobile Full-Screen Comments Sub-View (matching official `< | 评论` screenshot) */
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto">
              {/* Pinned Author Caption Header Row */}
              {post.caption && (
                <div className="flex items-start gap-3 px-4 py-3.5 border-b border-[var(--ig-separator)]">
                  <Link
                    href={`/${encodeURIComponent(post.author.username)}`}
                    onClick={onClose}
                    className="shrink-0"
                  >
                    <UserAvatar
                      src={post.author.avatarUrl}
                      alt={post.author.username}
                      size={32}
                    />
                  </Link>
                  <div className="flex-1 min-w-0 text-[14px] leading-[19px] break-words">
                    <Link
                      href={`/${encodeURIComponent(post.author.username)}`}
                      onClick={onClose}
                      className="font-semibold inline-flex items-center gap-1 mr-1.5 align-baseline"
                    >
                      <span>{post.author.username}</span>
                      {post.author.isVerified && <VerifiedBadgeIcon size={13} />}
                    </Link>
                    <RichCaption text={post.caption} />
                    <div className="text-[12px] text-[var(--ig-secondary-text)] mt-1.5">
                      {formatRelativeTime(post.createdAt, locale)}
                    </div>
                  </div>
                </div>
              )}

              {/* Comments & Replies Thread */}
              <div className="px-4 py-3.5 space-y-5">
                {comments.length === 0 ? (
                  <div className="py-12 text-center text-[14px] text-[var(--ig-secondary-text)]">
                    {t.postModal.noComments}
                  </div>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} className="space-y-3">
                      <div className="flex items-start gap-3">
                        <Link
                          href={`/${encodeURIComponent(c.author.username)}`}
                          onClick={onClose}
                          className="shrink-0"
                        >
                          <UserAvatar
                            src={c.author.avatarUrl}
                            alt={c.author.username}
                            size={32}
                          />
                        </Link>
                        <div className="flex-1 min-w-0 text-[14px] leading-[19px]">
                          <div className="break-words">
                            <Link
                              href={`/${encodeURIComponent(c.author.username)}`}
                              onClick={onClose}
                              className="font-semibold inline-flex items-center gap-1 mr-1.5 align-baseline"
                            >
                              <span>{c.author.username}</span>
                              {c.author.isVerified && <VerifiedBadgeIcon size={13} />}
                            </Link>
                            <RichCaption text={c.content} />
                          </div>
                          <div className="flex items-center gap-3.5 mt-1.5 text-[12px] text-[var(--ig-secondary-text)]">
                            <span>{formatRelativeTime(c.createdAt, locale)}</span>
                            {c.likeCount > 0 && (
                              <span className="font-semibold">
                                {c.likeCount === 1
                                  ? t.postModal.likeOne
                                  : fmt(t.postModal.likeMany, {
                                    count: formatCount(c.likeCount, locale),
                                  })}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setReplyTarget({ id: c.id, username: c.author.username });
                                setCommentText(`@${c.author.username} `);
                                mobileCommentInputRef.current?.focus();
                              }}
                              className="font-semibold"
                            >
                              {t.postModal.reply}
                            </button>
                            {(user?.id === c.author.id || user?.id === post.author.id) && (
                              <button
                                type="button"
                                onClick={() => handleDeleteComment(c.id)}
                                className="font-semibold text-[var(--ig-destructive)]"
                              >
                                {t.postModal.delete}
                              </button>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleCommentLike(c.id, null)}
                          className="pt-1 text-[var(--ig-secondary-text)] active:opacity-60 shrink-0"
                        >
                          <HeartIcon size={14} active={c.isLiked} red={c.isLiked} />
                        </button>
                      </div>

                      {c.replies && c.replies.length > 0 && (
                        <div className="pl-11">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedReplies((prev) => ({ ...prev, [c.id]: !prev[c.id] }))
                            }
                            className="flex items-center gap-2.5 text-[12px] font-semibold text-[var(--ig-secondary-text)] mb-2"
                          >
                            <span className="w-6 h-px bg-[var(--ig-secondary-text)]/60 inline-block" />
                            {expandedReplies[c.id]
                              ? t.postModal.hideReplies
                              : fmt(t.postModal.viewReplies, { count: c.replies.length })}
                          </button>

                          {expandedReplies[c.id] && (
                            <div className="space-y-3 pt-1">
                              {c.replies.map((r) => (
                                <div key={r.id} className="flex items-start gap-2.5">
                                  <Link
                                    href={`/${encodeURIComponent(r.author.username)}`}
                                    onClick={onClose}
                                    className="shrink-0"
                                  >
                                    <UserAvatar
                                      src={r.author.avatarUrl}
                                      alt={r.author.username}
                                      size={26}
                                    />
                                  </Link>
                                  <div className="flex-1 min-w-0 text-[14px] leading-[18px]">
                                    <div className="break-words">
                                      <Link
                                        href={`/${encodeURIComponent(r.author.username)}`}
                                        onClick={onClose}
                                        className="font-semibold mr-1.5"
                                      >
                                        {r.author.username}
                                      </Link>
                                      <span>{r.content}</span>
                                    </div>
                                    <div className="flex items-center gap-3 mt-1 text-[12px] text-[var(--ig-secondary-text)]">
                                      <span>{formatRelativeTime(r.createdAt, locale)}</span>
                                      {r.likeCount > 0 && (
                                        <span className="font-semibold">
                                          {r.likeCount === 1
                                            ? t.postModal.likeOne
                                            : fmt(t.postModal.likeMany, {
                                              count: formatCount(r.likeCount, locale),
                                            })}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => toggleCommentLike(r.id, c.id)}
                                    className="pt-1 text-[var(--ig-secondary-text)] active:opacity-60 shrink-0"
                                  >
                                    <HeartIcon size={12} active={r.isLiked} red={r.isLiked} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Sticky Bottom Comment Input Bar (Avatar + 添加评论... + 发布) */}
            {!post.disableComments && (
              <form
                onSubmit={submitComment}
                className="border-t border-[var(--ig-separator)] px-4 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom,0px))] bg-[var(--ig-primary-bg)] shrink-0"
              >
                {replyTarget && (
                  <div className="flex items-center justify-between text-[12px] text-[var(--ig-secondary-text)] mb-1.5">
                    <span>
                      {fmt(t.postModal.replyingTo, { username: replyTarget.username })}
                    </span>
                    <button
                      type="button"
                      onClick={() => setReplyTarget(null)}
                      className="font-semibold"
                    >
                      {t.postModal.cancel}
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <UserAvatar
                    src={user?.avatarUrl || ""}
                    alt={user?.username || ""}
                    size={32}
                  />
                  <input
                    ref={mobileCommentInputRef}
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={t.postModal.addComment}
                    className="flex-1 bg-transparent text-[14px] py-1.5 outline-none placeholder:text-[var(--ig-secondary-text)]"
                  />
                  {commentText.trim().length > 0 && (
                    <button
                      type="submit"
                      disabled={submitting}
                      className="text-[14px] font-semibold text-[var(--ig-link-text)] disabled:opacity-40 shrink-0"
                    >
                      {t.postModal.post}
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        ) : (
          <div
            className={`flex-1 overflow-y-auto ${
              isIOS ? "pb-[calc(94px+env(safe-area-inset-bottom,0px))]" : "pb-[58px]"
            }`}
          >
            {/* Compact Author Header Row (username + Verified + bordered Follow pill + audio/location) */}
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <Link
                  href={`/${encodeURIComponent(post.author.username)}`}
                  onClick={onClose}
                >
                  <UserAvatar
                    src={post.author.avatarUrl}
                    alt={post.author.username}
                    size={32}
                    hasStory={post.author.hasActiveStory}
                    hasUnreadStory={post.author.hasUnreadStory}
                  />
                </Link>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[14px] leading-[18px]">
                    <Link
                      href={`/${encodeURIComponent(post.author.username)}`}
                      onClick={onClose}
                      className="font-semibold truncate"
                    >
                      {post.author.username}
                    </Link>
                    {post.author.isVerified && <VerifiedBadgeIcon size={13} className="shrink-0" />}
                    {user && user.id !== post.author.id && !isFollowingAuthor && (
                      <>
                        <span className="text-[var(--ig-secondary-text)]">•</span>
                        <button
                          type="button"
                          onClick={handleToggleFollow}
                          className="text-[13px] font-semibold text-[var(--ig-link-text)] shrink-0"
                        >
                          {t.feed.follow}
                        </button>
                      </>
                    )}
                  </div>
                  {(post.audioName || post.location) && (
                    <div className="text-[12px] leading-[15px] text-[var(--ig-secondary-text)] truncate mt-0.5">
                      {post.audioName || post.location}
                    </div>
                  )}
                </div>
              </div>

              {user?.id === post.author.id ? (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={openEditModal}
                    className="text-[13px] font-semibold text-[var(--ig-link-text)] px-2 py-1"
                  >
                    {t.auth.editPost}
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="text-[13px] font-semibold text-[var(--ig-destructive)] px-2 py-1"
                  >
                    {t.postModal.delete}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => openShareModal(post)}
                  aria-label={t.feed.more}
                  className="p-1 text-[var(--ig-primary-text)] active:opacity-60"
                >
                  <EllipsisIcon size={22} />
                </button>
              )}
            </div>

            {/* Full-Bleed Edge-to-Edge Media (autoplay + clean mute button, NO native video controls) */}
            <div className={`relative w-full ${mobileAspectClass} bg-black overflow-hidden`}>
              <MediaCarousel
                media={post.media}
                slideIdx={slideIdx}
                onSlideChange={setSlideIdx}
                altFallback={post.caption || post.author.username}
                onDoubleTap={togglePostLike}
                variant="feed"
              />
            </div>

            {/* Carousel Dots Below Media */}
            {post.media.length > 1 && (
              <div className="flex items-center justify-center gap-1 pt-2.5 pb-0.5">
                {post.media.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`w-1.5 h-1.5 rounded-full transition-colors ${idx === slideIdx
                      ? "bg-[var(--ig-primary-button)]"
                      : "bg-[var(--ig-stroke)]"
                      }`}
                  />
                ))}
              </div>
            )}

            {/* Official Action Bar Immediately Below Media */}
            <div className="flex items-center justify-between px-3.5 pt-2.5 pb-2">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={togglePostLike}
                  className="flex items-center gap-1.5 active:opacity-60"
                >
                  <HeartIcon size={24} active={post.isLiked} red={post.isLiked} />
                  {!post.hideLikeCount &&
                    !(user?.hideLikeAndShareCounts && user?.id !== post.author.id) &&
                    post.likeCount > 0 && (
                      <span className="text-[14px] font-semibold">
                        {formatCount(post.likeCount, locale)}
                      </span>
                    )}
                </button>

                {!post.disableComments && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileCommentsOpen(true);
                      setTimeout(() => mobileCommentInputRef.current?.focus(), 60);
                    }}
                    className="flex items-center gap-1.5 active:opacity-60"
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
                  onClick={() => openShareModal(post)}
                  className="flex items-center active:opacity-60"
                >
                  <ShareIcon size={24} />
                </button>
              </div>

              <button
                type="button"
                onClick={toggleBookmark}
                className="active:opacity-60"
              >
                <BookmarkIcon size={24} active={post.isBookmarked} />
              </button>
            </div>

            {/* Official Liked-By Line with Mini Avatar */}
            {!post.hideLikeCount &&
              !(user?.hideLikeAndShareCounts && user?.id !== post.author.id) &&
              post.likeCount > 0 && (
                <div className="flex items-center gap-2 px-3.5 mb-1.5 text-[14px] leading-[18px]">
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
                    {firstLiker ? (
                      <>
                        <Link
                          href={`/${encodeURIComponent(firstLiker)}`}
                          onClick={onClose}
                          className="font-semibold"
                        >
                          {firstLiker}
                        </Link>{" "}
                        {post.likeCount > 1
                          ? fmt(t.feed.likedByMany, {
                            count: formatCount(post.likeCount - 1, locale),
                          })
                          : t.feed.likedByOne}
                      </>
                    ) : (
                      <span className="font-semibold">
                        {post.likeCount === 1
                          ? t.postModal.likeOne
                          : fmt(t.postModal.likeMany, {
                            count: formatCount(post.likeCount, locale),
                          })}
                      </span>
                    )}
                  </div>
                </div>
              )}

            {/* Official Caption Block */}
            {post.caption && (
              <div className="px-3.5 text-[14px] leading-[19px] break-words">
                <Link
                  href={`/${encodeURIComponent(post.author.username)}`}
                  onClick={onClose}
                  className="font-semibold inline-flex items-center gap-1 mr-1.5 align-baseline"
                >
                  <span>{post.author.username}</span>
                  {post.author.isVerified && <VerifiedBadgeIcon size={13} />}
                </Link>
                {post.caption.length > 105 && !mobileCaptionExpanded ? (
                  <>
                    <RichCaption text={truncateAtWord(post.caption, 105)} />
                    <span>... </span>
                    <button
                      type="button"
                      onClick={() => setMobileCaptionExpanded(true)}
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

            {/* Official Comments Link & Timestamp */}
            <div className="px-3.5 mt-1.5 pb-6 space-y-1">
              {!post.disableComments && (
                <button
                  type="button"
                  onClick={() => setMobileCommentsOpen(true)}
                  className="block text-[14px] leading-[18px] text-[var(--ig-secondary-text)]"
                >
                  {post.commentCount > 0
                    ? fmt(t.feed.viewAllComments, {
                      count: formatCount(post.commentCount, locale),
                    })
                    : t.postModal.addComment}
                </button>
              )}
              <div className="text-[12px] leading-[16px] text-[var(--ig-secondary-text)]">
                {fmt(t.postModal.ago, {
                  time: formatRelativeTime(post.createdAt, locale),
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =====================================================================
          2. OFFICIAL 2026 DESKTOP POST DETAIL MODAL (md+)
         ===================================================================== */}
      <div
        className="hidden md:flex fixed inset-0 z-50 bg-[var(--ig-overlay)] items-center justify-center p-8"
        onClick={onClose}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.feed.cancel}
          className="fixed top-4 right-5 text-white hover:opacity-75 p-2 z-50"
        >
          <CloseIcon size={24} />
        </button>

        <div
          className="w-full max-w-[1084px] h-[calc(100vh-48px)] max-h-[820px] rounded-[16px] overflow-hidden bg-[var(--ig-primary-bg)] flex flex-row border border-[var(--ig-subtle-border)]"
          onClick={(e) => e.stopPropagation()}
        >

          {loading || !post ? (
            <div className="w-full h-full flex items-center justify-center text-[var(--ig-secondary-text)]">
              {loading ? t.postModal.loading : t.postModal.notFound}
            </div>
          ) : (
            <>
              {/* Left Media Column — supports touch swipe, mouse drag, trackpad & keyboard arrows */}
              <div className="relative h-[42vh] md:h-auto md:flex-1 bg-black flex items-center justify-center shrink-0 md:shrink overflow-hidden select-none">
                <MediaCarousel
                  media={post.media}
                  slideIdx={slideIdx}
                  onSlideChange={setSlideIdx}
                  altFallback={post.caption || post.author.username}
                  onDoubleTap={togglePostLike}
                  variant="modal"
                  showInnerDots
                />
              </div>

              <div className="w-full md:w-[500px] flex flex-col bg-[var(--ig-primary-bg)] flex-1 md:flex-none md:shrink-0 min-h-0 md:h-full border-l border-[var(--ig-separator)]">
                <div className="h-[60px] flex items-center justify-between px-4 border-b border-[var(--ig-separator)] shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <Link
                      href={`/${encodeURIComponent(post.author.username)}`}
                      onClick={onClose}
                    >
                      <UserAvatar
                        src={post.author.avatarUrl}
                        alt={post.author.username}
                        size={32}
                        hasStory={post.author.hasActiveStory}
                        hasUnreadStory={post.author.hasUnreadStory}
                      />
                    </Link>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-sm truncate">
                        <Link
                          href={`/${encodeURIComponent(post.author.username)}`}
                          onClick={onClose}
                          className="font-semibold hover:opacity-70 truncate"
                        >
                          {post.author.username}
                        </Link>
                        {post.author.isVerified && <VerifiedBadgeIcon size={12} />}
                        {user && user.id !== post.author.id && !isFollowingAuthor && (
                          <>
                            <span className="text-[var(--ig-secondary-text)]">•</span>
                            <button
                              type="button"
                              onClick={handleToggleFollow}
                              className="font-semibold text-[var(--ig-link-text)] hover:text-[var(--ig-link-hover)]"
                            >
                              {t.feed.follow}
                            </button>
                          </>
                        )}
                      </div>
                      {post.location && (
                        <div className="text-xs text-[var(--ig-secondary-text)] truncate">
                          {post.location}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {user?.id === post.author.id ? (
                      <>
                        <button
                          type="button"
                          onClick={openEditModal}
                          className="text-xs font-semibold text-[var(--ig-link-text)] hover:opacity-75 px-2 py-1"
                        >
                          {t.auth.editPost}
                        </button>
                        <button
                          type="button"
                          onClick={handleDelete}
                          className="text-xs font-semibold text-[var(--ig-destructive)] hover:opacity-75 px-2 py-1"
                        >
                          {t.postModal.delete}
                        </button>
                      </>
                    ) : (
                      <button type="button" className="p-1 hover:opacity-65">
                        <EllipsisIcon size={24} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
                  {post.caption && (
                    <div className="flex items-start gap-3">
                      <Link
                        href={`/${encodeURIComponent(post.author.username)}`}
                        onClick={onClose}
                      >
                        <UserAvatar
                          src={post.author.avatarUrl}
                          alt={post.author.username}
                          size={32}
                        />
                      </Link>
                      <div className="flex-1 text-[15px] leading-[20px] break-words">
                        <Link
                          href={`/${encodeURIComponent(post.author.username)}`}
                          onClick={onClose}
                          className="font-semibold inline-flex items-center gap-1 mr-1.5 hover:opacity-70 align-baseline"
                        >
                          <span>{post.author.username}</span>
                          {post.author.isVerified && <VerifiedBadgeIcon size={13} />}
                        </Link>
                        <RichCaption text={post.caption} />
                        <div className="text-xs text-[var(--ig-secondary-text)] mt-1.5">
                          {formatRelativeTime(post.createdAt, locale)}
                        </div>
                      </div>
                    </div>
                  )}

                  {comments.length === 0 ? (
                    <div className="text-center py-10 text-sm text-[var(--ig-secondary-text)]">
                      {t.postModal.noComments}
                    </div>
                  ) : (
                    comments.map((c) => (
                      <div key={c.id} className="space-y-3">
                        <div className="flex items-start gap-3 group">
                          <Link
                            href={`/${encodeURIComponent(c.author.username)}`}
                            onClick={onClose}
                          >
                            <UserAvatar
                              src={c.author.avatarUrl}
                              alt={c.author.username}
                              size={32}
                            />
                          </Link>
                          <div className="flex-1 min-w-0 text-[15px] leading-[20px]">
                            <div className="break-words">
                              <Link
                                href={`/${encodeURIComponent(c.author.username)}`}
                                onClick={onClose}
                                className="font-semibold inline-flex items-center gap-1 mr-1.5 hover:opacity-70 align-baseline"
                              >
                                <span>{c.author.username}</span>
                                {c.author.isVerified && <VerifiedBadgeIcon size={13} />}
                              </Link>
                              <RichCaption text={c.content} />
                            </div>
                            <div className="flex items-center gap-3 mt-1.5 text-xs text-[var(--ig-secondary-text)]">
                              <span>{formatRelativeTime(c.createdAt, locale)}</span>
                              {c.likeCount > 0 && (
                                <span className="font-semibold">
                                  {c.likeCount === 1
                                    ? t.postModal.likeOne
                                    : fmt(t.postModal.likeMany, {
                                      count: formatCount(c.likeCount, locale),
                                    })}
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setReplyTarget({ id: c.id, username: c.author.username });
                                  setCommentText(`@${c.author.username} `);
                                }}
                                className="font-semibold hover:text-[var(--ig-primary-text)]"
                              >
                                {t.postModal.reply}
                              </button>
                              {(user?.id === c.author.id || user?.id === post.author.id) && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteComment(c.id)}
                                  className="font-semibold text-[var(--ig-destructive)] hover:opacity-75"
                                >
                                  {t.postModal.delete}
                                </button>
                              )}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleCommentLike(c.id, null)}
                            className="pt-1 hover:opacity-60"
                          >
                            <HeartIcon size={12} active={c.isLiked} red={c.isLiked} />
                          </button>
                        </div>

                        {c.replies && c.replies.length > 0 && (
                          <div className="pl-11">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedReplies((prev) => ({ ...prev, [c.id]: !prev[c.id] }))
                              }
                              className="flex items-center gap-2 text-xs font-semibold text-[var(--ig-secondary-text)] mb-2"
                            >
                              <span className="w-6 h-px bg-[var(--ig-secondary-text)] inline-block" />
                              {expandedReplies[c.id]
                                ? t.postModal.hideReplies
                                : fmt(t.postModal.viewReplies, { count: c.replies.length })}
                            </button>

                            {expandedReplies[c.id] && (
                              <div className="space-y-3">
                                {c.replies.map((r) => (
                                  <div key={r.id} className="flex items-start gap-2.5">
                                    <Link
                                      href={`/${encodeURIComponent(r.author.username)}`}
                                      onClick={onClose}
                                    >
                                      <UserAvatar
                                        src={r.author.avatarUrl}
                                        alt={r.author.username}
                                        size={26}
                                      />
                                    </Link>
                                    <div className="flex-1 min-w-0 text-[13px] leading-[17px]">
                                      <Link
                                        href={`/${encodeURIComponent(r.author.username)}`}
                                        onClick={onClose}
                                        className="font-semibold mr-1.5"
                                      >
                                        {r.author.username}
                                      </Link>
                                      <span>{r.content}</span>
                                      <div className="flex items-center gap-3 mt-1 text-xs text-[var(--ig-secondary-text)]">
                                        <span>{formatRelativeTime(r.createdAt, locale)}</span>
                                        {r.likeCount > 0 && (
                                          <span className="font-semibold">
                                            {r.likeCount === 1
                                              ? t.postModal.likeOne
                                              : fmt(t.postModal.likeMany, {
                                                count: formatCount(r.likeCount, locale),
                                              })}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => toggleCommentLike(r.id, c.id)}
                                      className="pt-1 hover:opacity-60"
                                    >
                                      <HeartIcon size={12} active={r.isLiked} red={r.isLiked} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>

                <div className="border-t border-[var(--ig-separator)] px-4 pt-3 pb-2">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-4">
                      <button type="button" onClick={togglePostLike} className="hover:opacity-60">
                        <HeartIcon size={24} active={post.isLiked} red={post.isLiked} />
                      </button>
                      <button
                        type="button"
                        onClick={() => commentInputRef.current?.focus()}
                        className="hover:opacity-60"
                      >
                        <CommentIcon size={24} />
                      </button>
                      <button
                        type="button"
                        onClick={() => openShareModal(post)}
                        className="hover:opacity-60"
                      >
                        <ShareIcon size={24} />
                      </button>
                    </div>
                    <button type="button" onClick={toggleBookmark} className="hover:opacity-60">
                      <BookmarkIcon size={24} active={post.isBookmarked} />
                    </button>
                  </div>

                  {!post.hideLikeCount &&
                    !(user?.hideLikeAndShareCounts && user?.id !== post.author.id) && (
                      <div className="text-sm font-semibold mb-1">
                        {post.likeCount === 1
                          ? t.postModal.likeOne
                          : fmt(t.postModal.likeMany, {
                            count: formatCount(post.likeCount, locale),
                          })}
                      </div>
                    )}
                  <div className="text-[11px] uppercase text-[var(--ig-secondary-text)]">
                    {fmt(t.postModal.ago, { time: formatRelativeTime(post.createdAt, locale) })}
                  </div>
                </div>

                {!post.disableComments && (
                  <form
                    onSubmit={submitComment}
                    className="border-t border-[var(--ig-separator)] px-4 py-3 flex items-center gap-3"
                  >
                    <EmojiIcon size={22} className="text-[var(--ig-secondary-text)] shrink-0" />
                    <div className="flex-1 min-w-0">
                      {replyTarget && (
                        <div className="flex items-center justify-between text-xs text-[var(--ig-secondary-text)] mb-1">
                          <span>
                            {fmt(t.postModal.replyingTo, { username: replyTarget.username })}
                          </span>
                          <button
                            type="button"
                            onClick={() => setReplyTarget(null)}
                            className="hover:text-[var(--ig-primary-text)]"
                          >
                            {t.postModal.cancel}
                          </button>
                        </div>
                      )}
                      <input
                        ref={commentInputRef}
                        type="text"
                        name="modal-comment"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder={t.postModal.addComment}
                        className="w-full bg-transparent text-sm outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={!commentText.trim() || submitting}
                      className="text-sm font-semibold text-[var(--ig-link-text)] disabled:opacity-40"
                    >
                      {t.postModal.post}
                    </button>
                  </form>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Responsive Edit Post Modal (Desktop Dialog + Mobile Sheet) */}
      {editOpen && post && (
        <div
          className="fixed inset-0 z-[70] bg-black/70 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setEditOpen(false)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-[440px] bg-[var(--ig-elevated-bg)] text-[var(--ig-primary-text)] rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--ig-separator)]">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="text-[14px] text-[var(--ig-secondary-text)]"
              >
                {t.feed.cancel}
              </button>
              <h3 className="text-[15px] font-semibold">{t.auth.editPost}</h3>
              <button
                type="submit"
                disabled={savingEdit}
                className="text-[14px] font-semibold text-[var(--ig-link-text)] disabled:opacity-50"
              >
                {t.auth.saveChanges}
              </button>
            </div>
            <div className="p-4 space-y-3">
              <textarea
                rows={4}
                maxLength={2200}
                value={editCaption}
                onChange={(e) => setEditCaption(e.target.value)}
                placeholder={t.createModal.postCaptionPlaceholder}
                className="w-full p-3 rounded-xl border border-[var(--ig-stroke)] bg-[var(--ig-primary-bg)] text-[14px] outline-none resize-none"
              />
              <input
                type="text"
                maxLength={120}
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                placeholder={t.auth.editPostLocation}
                className="w-full h-[42px] px-3 rounded-xl border border-[var(--ig-stroke)] bg-[var(--ig-primary-bg)] text-[14px] outline-none"
              />
              <label className="flex items-center justify-between text-[14px] py-1 cursor-pointer">
                <span>{t.createModal.hideLikes}</span>
                <input
                  type="checkbox"
                  checked={editHideLikes}
                  onChange={(e) => setEditHideLikes(e.target.checked)}
                  className="w-4 h-4 accent-[#0095F6]"
                />
              </label>
              <label className="flex items-center justify-between text-[14px] py-1 cursor-pointer">
                <span>{t.createModal.turnOffComments}</span>
                <input
                  type="checkbox"
                  checked={editDisableComments}
                  onChange={(e) => setEditDisableComments(e.target.checked)}
                  className="w-4 h-4 accent-[#0095F6]"
                />
              </label>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
