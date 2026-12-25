"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { PostDetailModal } from "@/components/post/PostDetailModal";
import {
  HeartIcon,
  CommentIcon,
  CarouselIcon,
  ReelsIcon,
  ChevronLeftIcon,
} from "@/components/icons/InstagramIcons";
import type { PostDTO } from "@/types/instagram";

export default function HashtagExplorePage() {
  const params = useParams();
  const rawTag = typeof params?.tag === "string" ? decodeURIComponent(params.tag) : "";
  const { user, openPostModal, t } = useApp();

  const [posts, setPosts] = useState<PostDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePostId, setActivePostId] = useState<string | null>(null);

  useEffect(() => {
    if (!rawTag) return;
    setLoading(true);
    fetch(`/api/explore/tags/${encodeURIComponent(rawTag)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        setPosts(Array.isArray(data.posts) ? data.posts : []);
      })
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, [rawTag]);

  return (
    <div className="max-w-[935px] mx-auto px-4 py-6 sm:py-8">
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/explore"
          className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--ig-hover-bg)] transition-colors"
          aria-label="Back"
        >
          <ChevronLeftIcon size={22} />
        </Link>
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-[#FFD600] via-[#FF0169] to-[#D300C5] p-[2px] shrink-0">
          <div className="w-full h-full rounded-full bg-[var(--ig-primary-bg)] flex items-center justify-center text-[26px] font-bold">
            #
          </div>
        </div>
        <div>
          <h1 className="text-[22px] sm:text-[26px] font-bold leading-tight">
            #{rawTag}
          </h1>
          <p className="text-[14px] text-[var(--ig-secondary-text)] mt-1">
            {posts.length} {t.profile.posts}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-3 gap-1 sm:gap-2">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="aspect-square ig-skeleton" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="py-20 text-center text-[var(--ig-secondary-text)] text-[14px]">
          {t.feed.noPostsTitle}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1 sm:gap-2">
          {posts.map((post) => {
            const first = post.media[0];
            if (!first) return null;
            return (
              <button
                key={post.id}
                type="button"
                onClick={() => {
                  if (!user) {
                    openPostModal(post.id);
                    return;
                  }
                  setActivePostId(post.id);
                }}
                className="group relative aspect-square bg-[var(--ig-secondary-bg)] overflow-hidden"
              >
                {first.mediaType === "VIDEO" ? (
                  <video
                    src={first.mediaUrl}
                    poster={first.thumbnailUrl || undefined}
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={first.mediaUrl}
                    alt={post.caption || ""}
                    className="w-full h-full object-cover"
                  />
                )}

                {post.type === "REEL" && (
                  <div className="absolute top-2 right-2 text-white drop-shadow">
                    <ReelsIcon size={18} />
                  </div>
                )}
                {post.media.length > 1 && (
                  <div className="absolute top-2 right-2 text-white drop-shadow">
                    <CarouselIcon size={18} />
                  </div>
                )}

                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-5 text-white font-semibold text-[15px]">
                  <span className="flex items-center gap-1.5">
                    <HeartIcon size={18} />
                    {post.likeCount}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CommentIcon size={18} />
                    {post.commentCount}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {activePostId && (
        <PostDetailModal
          postId={activePostId}
          onClose={() => setActivePostId(null)}
        />
      )}
    </div>
  );
}
