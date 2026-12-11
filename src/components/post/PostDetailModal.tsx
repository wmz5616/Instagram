"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { fmt } from "@/i18n";
import { UserAvatar } from "@/components/common/UserAvatar";
import { RichCaption } from "@/components/common/RichCaption";
import { SettingsBackChevronIcon } from "@/components/icons/SettingsIcons";
import {
  CloseIcon,
  HeartIcon,
  CommentIcon,
  ShareIcon,
  BookmarkIcon,
  VerifiedBadgeIcon,
  EllipsisIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  EmojiIcon,
} from "@/components/icons/InstagramIcons";
import { formatRelativeTime, formatCount } from "@/lib/format";
import type { PostDTO, CommentDTO } from "@/types/instagram";

interface PostDetailModalProps {
  postId: string | null;
  onClose: () => void;
}

export function PostDetailModal({ postId, onClose }: PostDetailModalProps) {
  const router = useRouter();
  const { user, openShareModal, bumpFeedVersion, t, locale } = useApp();
  const [post, setPost] = useState<PostDTO | null>(null);
  const [comments, setComments] = useState<CommentDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [commentText, setCommentText] = useState("");
  const [replyTarget, setReplyTarget] = useState<{ id: string; username: string } | null>(null);
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [isFollowingAuthor, setIsFollowingAuthor] = useState(false);
  const commentInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!postId) return;
    setLoading(true);
    setSlideIdx(0);
    setReplyTarget(null);
    setCommentText("");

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
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [postId, onClose]);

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

  const currentMedia = post?.media[slideIdx] || post?.media[0];

  return (
    <div
      className="fixed inset-0 z-50 bg-[var(--ig-overlay)] flex items-center justify-center p-0 md:p-8"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={t.feed.cancel}
        className="hidden md:block fixed top-4 right-5 text-white hover:opacity-75 p-2 z-50"
      >
        <CloseIcon size={24} />
      </button>

      <div
        className="w-full md:max-w-[1180px] h-[100dvh] md:h-[calc(100vh-48px)] md:max-h-[852px] rounded-none md:rounded-[12px] overflow-hidden bg-[var(--ig-elevated-bg)] flex flex-col md:flex-row md:border border-[var(--ig-subtle-border)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Official 44px Mobile Top Bar for Post Modal (zero overlapping X!) */}
        <div className="md:hidden h-[44px] px-3 border-b border-[var(--ig-elevated-separator)] flex items-center justify-between shrink-0 bg-[var(--ig-primary-bg)]">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.more.back}
            className="w-8 h-8 flex items-center justify-center text-[var(--ig-primary-text)] active:opacity-60"
          >
            <SettingsBackChevronIcon size={24} />
          </button>
          <span className="font-semibold text-[16px] truncate">
            {post ? post.author.username : t.profile.posts}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.feed.cancel}
            className="w-8 h-8 flex items-center justify-center text-[var(--ig-primary-text)] active:opacity-60"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        {loading || !post ? (
          <div className="w-full h-full flex items-center justify-center text-[var(--ig-secondary-text)]">
            {loading ? t.postModal.loading : t.postModal.notFound}
          </div>
        ) : (
          <>
            {/* Left Media Column — full-bleed object-cover prevents ugly letterbox bars */}
            <div className="relative h-[42vh] md:h-auto md:flex-1 bg-black flex items-center justify-center shrink-0 md:shrink overflow-hidden select-none">
              {currentMedia?.mediaType === "VIDEO" ? (
                <video
                  src={currentMedia.mediaUrl}
                  poster={currentMedia.thumbnailUrl || undefined}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className="w-full h-full object-contain bg-black"
                  style={{ filter: currentMedia.filterCss || undefined }}
                />
              ) : (
                <img
                  src={currentMedia?.mediaUrl}
                  alt={post.caption || post.author.username}
                  className="w-full h-full object-cover"
                  style={{ filter: currentMedia?.filterCss || undefined }}
                />
              )}

              {post.media.length > 1 && (
                <>
                  {slideIdx > 0 && (
                    <button
                      type="button"
                      onClick={() => setSlideIdx((i) => i - 1)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/85 text-black flex items-center justify-center"
                    >
                      <ChevronLeftIcon size={16} />
                    </button>
                  )}
                  {slideIdx < post.media.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setSlideIdx((i) => i + 1)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/85 text-black flex items-center justify-center"
                    >
                      <ChevronRightIcon size={16} />
                    </button>
                  )}
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {post.media.map((m, idx) => (
                      <span
                        key={m.id}
                        className={`w-1.5 h-1.5 rounded-full ${
                          idx === slideIdx ? "bg-white" : "bg-white/40"
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Right Comments Panel — Official 500px on elevated #212328 surface */}
            <div className="w-full md:w-[500px] flex flex-col bg-[var(--ig-elevated-bg)] flex-1 md:flex-none md:shrink-0 min-h-0 md:h-full">
              <div className="h-[60px] flex items-center justify-between px-4 border-b border-[var(--ig-elevated-separator)] shrink-0">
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
                      {user && user.id !== post.author.id && (
                        <>
                          <span className="text-[var(--ig-secondary-text)]">•</span>
                          <button
                            type="button"
                            onClick={handleToggleFollow}
                            className="font-semibold text-[var(--ig-link-text)] hover:text-[var(--ig-link-hover)]"
                          >
                            {isFollowingAuthor ? t.feed.following : t.feed.follow}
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
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="text-xs font-semibold text-[var(--ig-destructive)] hover:opacity-75 px-2 py-1"
                    >
                      {t.postModal.delete}
                    </button>
                  ) : (
                    <button type="button" className="p-1 hover:opacity-65">
                      <EllipsisIcon size={22} />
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
                    <div className="flex-1 text-[14px] leading-[18px] break-words">
                      <Link
                        href={`/${encodeURIComponent(post.author.username)}`}
                        onClick={onClose}
                        className="font-semibold mr-1.5 hover:opacity-70"
                      >
                        {post.author.username}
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
                        <div className="flex-1 min-w-0 text-[14px] leading-[18px]">
                          <div className="break-words">
                            <Link
                              href={`/${encodeURIComponent(c.author.username)}`}
                              onClick={onClose}
                              className="font-semibold mr-1.5 hover:opacity-70"
                            >
                              {c.author.username}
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
  );
}
