"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { FeedPostCard } from "@/components/feed/FeedPostCard";
import { SettingsBackChevronIcon } from "@/components/icons/SettingsIcons";
import type { PostDTO } from "@/types/instagram";

export default function SinglePostPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { t } = useApp();
  const [post, setPost] = useState<PostDTO | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params.id) return;
    fetch(`/api/posts/${params.id}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setPost(data?.post || null))
      .finally(() => setLoading(false));
  }, [params.id]);

  return (
    <div className="w-full max-w-[520px] mx-auto px-0 md:px-4 pt-0 md:pt-8 pb-8">
      {/* Official 44px Mobile Post Header */}
      <header className="md:hidden sticky top-0 z-20 h-[44px] px-4 bg-[var(--ig-primary-bg)] flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label={t.more.back}
          className="w-8 h-8 -ml-1.5 flex items-center justify-center text-[var(--ig-primary-text)] active:opacity-60"
        >
          <SettingsBackChevronIcon size={24} />
        </button>
        <h1 className="text-[17px] font-semibold">{t.profile.posts}</h1>
        <span className="w-8" />
      </header>

      {loading ? (
        <div className="px-4 md:px-0 py-6">
          <div className="aspect-square rounded ig-skeleton" />
        </div>
      ) : !post ? (
        <div className="py-24 text-center px-4">
          <h1 className="text-xl font-semibold mb-2">{t.feed.postNotFound}</h1>
          <Link href="/" className="text-sm font-semibold text-[var(--ig-link-text)]">
            {t.feed.returnToFeed}
          </Link>
        </div>
      ) : (
        <FeedPostCard post={post} />
      )}
    </div>
  );
}
