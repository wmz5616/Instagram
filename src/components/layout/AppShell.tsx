"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { Sidebar } from "./Sidebar";
import { NotificationsDrawer } from "./NotificationsDrawer";
import { MobileNav } from "./MobileNav";
import { FloatingMessagesPill } from "./FloatingMessagesPill";
import { CreatePostModal } from "@/components/create/CreatePostModal";
import { PostDetailModal } from "@/components/post/PostDetailModal";
import { SharePostModal } from "@/components/post/SharePostModal";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    isIOS,
    activePostModalId,
    closePostModal,
    sharePostTarget,
    closeShareModal,
  } = useApp();

  // Official 2026: Direct Inbox and Settings Center dock flush against the 72px desktop rail;
  // Home, Explore, Reels, and Profile center across the FULL desktop viewport!
  const isRailDocked =
    pathname.startsWith("/direct") ||
    pathname.startsWith("/accounts") ||
    pathname.startsWith("/language") ||
    pathname.startsWith("/settings");

  const isHome = pathname === "/";
  const isDirect = pathname.startsWith("/direct");
  const isReels = pathname.startsWith("/reels");

  // Official 2026 Mobile spacing:
  // - iOS Liquid Glass: full-bleed Reels beneath floating glass pill; safe-area top & floating pill bottom clearance on scrollable feeds
  // - Standard Web: 44px fixed top header on Home + 49px docked bottom nav
  const mobilePaddingClass = isDirect || isReels
    ? "pt-0 pb-0"
    : isIOS
    ? isHome
      ? "pt-[calc(44px+env(safe-area-inset-top,0px))] pb-[calc(84px+env(safe-area-inset-bottom,0px))]"
      : "pt-0 pb-[calc(84px+env(safe-area-inset-bottom,0px))]"
    : isHome
    ? "pt-[44px] pb-[49px]"
    : "pt-0 pb-[49px]";

  return (
    <div className="min-h-screen bg-[var(--ig-primary-bg)] text-[var(--ig-primary-text)]">
      <Sidebar />
      <NotificationsDrawer />
      <MobileNav />

      <main
        className={`min-h-screen ${mobilePaddingClass} md:pt-0 md:pb-0 ${isRailDocked ? "md:ml-[72px]" : ""
          }`}
      >
        {children}
      </main>

      <FloatingMessagesPill />
      <CreatePostModal />
      <PostDetailModal postId={activePostModalId} onClose={closePostModal} />
      <SharePostModal post={sharePostTarget} onClose={closeShareModal} />
    </div>
  );
}
