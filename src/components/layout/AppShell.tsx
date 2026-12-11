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

  // Official 2026 Mobile spacing:
  // - Home: 44px fixed top header + 50px bottom nav
  // - Direct: 0 top / 0 bottom (full-height native inbox/chat, no bottom nav)
  // - All other routes: 0 top (each renders its own 44px header or full-bleed Reels/Explore) + 50px bottom nav
  const mobilePaddingClass = isHome
    ? "pt-[44px] pb-[50px]"
    : isDirect
    ? "pt-0 pb-0"
    : "pt-0 pb-[50px]";

  return (
    <div className="min-h-screen bg-[var(--ig-primary-bg)] text-[var(--ig-primary-text)]">
      <Sidebar />
      <NotificationsDrawer />
      <MobileNav />

      <main
        className={`min-h-screen ${mobilePaddingClass} md:pt-0 md:pb-0 ${
          isRailDocked ? "md:ml-[72px]" : ""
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
