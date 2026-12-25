"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { UserAvatar } from "@/components/common/UserAvatar";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons/InstagramIcons";
import { StoryViewer } from "./StoryViewer";
import type { StoryGroupDTO } from "@/types/instagram";

export function StoriesBar() {
  const router = useRouter();
  const { user, openCreateModal, storyVersion, t } = useApp();
  const [groups, setGroups] = useState<StoryGroupDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const loadStories = useCallback(async () => {
    try {
      const res = await fetch("/api/stories", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setGroups(data.groups || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStories();
  }, [loadStories, storyVersion]);

  const updateScrollButtons = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 8);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateScrollButtons();
  }, [groups, updateScrollButtons]);

  const scrollBy = (delta: number) => {
    scrollRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  const myStoryGroupIdx = user
    ? groups.findIndex((g) => g.user.id === user.id)
    : -1;

  if (loading) {
    return (
      <div className="flex gap-[14px] py-2 w-full max-w-[630px] overflow-hidden mb-5">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="flex flex-col items-center gap-2 w-[90px] shrink-0">
            <div className="w-[87px] h-[87px] rounded-full ig-skeleton" />
            <div className="w-14 h-3 rounded ig-skeleton" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-[630px] mb-2 md:mb-5">
      <div
        ref={scrollRef}
        onScroll={updateScrollButtons}
        onWheel={(e) => {
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            e.currentTarget.scrollLeft += e.deltaY;
          }
        }}
        className="flex items-start gap-[10px] md:gap-[14px] overflow-x-auto no-scrollbar py-1 px-2 md:px-0.5"
      >
        {user && myStoryGroupIdx === -1 && (
          <button
            type="button"
            onClick={() => openCreateModal("story")}
            className="flex flex-col items-center gap-1.5 w-[90px] shrink-0 group"
          >
            <div className="relative p-[6px]">
              <UserAvatar src={user.avatarUrl} alt={user.username} size={74} />
              <span className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-full bg-[var(--ig-primary-text)] text-[var(--ig-primary-bg)] text-base font-bold flex items-center justify-center border-2 border-[var(--ig-primary-bg)]">
                +
              </span>
            </div>
            <span className="text-[13px] leading-[18px] text-[var(--ig-secondary-text)] truncate w-full text-center">
              {t.stories.yourStory}
            </span>
          </button>
        )}

        {groups.map((group, idx) => {
          const isMe = user?.id === group.user.id;
          return (
            <div
              key={group.user.id}
              className="flex flex-col items-center gap-1.5 w-[90px] shrink-0 relative"
            >
              <div className="relative">
                <UserAvatar
                  src={group.user.avatarUrl}
                  alt={group.user.username}
                  size={74}
                  hasStory
                  hasUnreadStory={group.hasUnread}
                  onClick={() => {
                    if (!user) {
                      router.push("/login");
                      return;
                    }
                    setViewerIndex(idx);
                  }}
                />
                {isMe && (
                  <button
                    type="button"
                    title={t.stories.addNewStory}
                    onClick={(e) => {
                      e.stopPropagation();
                      openCreateModal("story");
                    }}
                    className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-[var(--ig-primary-text)] text-[var(--ig-primary-bg)] text-sm font-bold flex items-center justify-center border-2 border-[var(--ig-primary-bg)] hover:scale-110 transition-transform"
                  >
                    +
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    router.push("/login");
                    return;
                  }
                  setViewerIndex(idx);
                }}
                className={`text-[13px] leading-[18px] truncate w-full text-center ${
                  group.hasUnread
                    ? "text-[var(--ig-primary-text)]"
                    : "text-[var(--ig-secondary-text)]"
                }`}
              >
                {isMe ? t.stories.yourStory : group.user.username}
              </button>
            </div>
          );
        })}
      </div>

      {canLeft && (
        <button
          type="button"
          onClick={() => scrollBy(-320)}
          className="hidden sm:flex absolute left-3 top-[36px] w-7 h-7 rounded-full bg-white text-black shadow-md items-center justify-center hover:scale-105 transition-transform z-10"
        >
          <ChevronLeftIcon size={16} />
        </button>
      )}
      {canRight && (
        <button
          type="button"
          onClick={() => scrollBy(320)}
          className="hidden sm:flex absolute right-3 top-[36px] w-7 h-7 rounded-full bg-white text-black shadow-md items-center justify-center hover:scale-105 transition-transform z-10"
        >
          <ChevronRightIcon size={16} />
        </button>
      )}

      {viewerIndex !== null && (
        <StoryViewer
          groups={groups}
          initialGroupIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
          onStoryUpdated={loadStories}
        />
      )}
    </div>
  );
}
