"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import {
  InstagramWordmark,
  HomeIcon,
  ReelsIcon,
  CreateIcon,
  MessengerIcon,
  HeartIcon,
  SearchIcon,
} from "@/components/icons/InstagramIcons";
import { UserAvatar } from "@/components/common/UserAvatar";
import { IOSLiquidGlassNav } from "@/components/ios/IOSLiquidGlassNav";

export function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    authLoading,
    isIOS,
    unreadNotifications,
    unreadMessages,
    setActiveDrawer,
    openCreateModal,
    t,
  } = useApp();

  const isHome = pathname === "/";
  const isDirect = pathname.startsWith("/direct");
  const isExplore = pathname.startsWith("/explore");
  const isReels = pathname.startsWith("/reels");
  const isProfile = Boolean(user && pathname === `/${user.username}`);
  const profileHref = user ? `/${user.username}` : authLoading ? "#" : "/login";

  return (
    <>
      {isHome && (
        <header
          className={`md:hidden fixed top-0 left-0 right-0 z-30 px-4 flex items-center justify-between ${
            isIOS
              ? "ios-liquid-glass-header min-h-[44px] border-b border-[var(--ig-separator)]/35"
              : "h-[44px] bg-[var(--ig-primary-bg)]"
          }`}
        >
          <div className="h-[44px] w-full flex items-center justify-between">
            <Link
              href="/"
              onClick={() => setActiveDrawer(null)}
              className="flex items-center"
              aria-label="Instagram"
            >
              <InstagramWordmark height={29} />
            </Link>

            <Link
              href="/notifications"
              aria-label={t.nav.notifications}
              onClick={() => setActiveDrawer(null)}
              className="relative w-8 h-8 flex items-center justify-center text-[var(--ig-primary-text)] active:opacity-60"
            >
              <HeartIcon size={24} />
              {unreadNotifications > 0 && (
                <span className="absolute top-1 right-0.5 w-2 h-2 rounded-full bg-[var(--ig-badge-red)] ring-2 ring-[var(--ig-primary-bg)]" />
              )}
            </Link>
          </div>
        </header>
      )}

      {!isDirect &&
        (isIOS ? (
          <IOSLiquidGlassNav />
        ) : (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden fixed bottom-0 left-0 right-0 h-[49px] z-40 bg-[var(--ig-primary-bg)] border-t border-[var(--ig-separator)] flex items-center justify-around"
          >
            <Link
              href="/"
              aria-label={t.nav.home}
              onClick={() => setActiveDrawer(null)}
              className="w-12 h-12 flex items-center justify-center text-[var(--ig-primary-text)] active:opacity-60"
            >
              <HomeIcon size={24} active={isHome} />
            </Link>

            <Link
              href="/explore"
              aria-label={t.nav.search}
              onClick={() => setActiveDrawer(null)}
              className="w-12 h-12 flex items-center justify-center text-[var(--ig-primary-text)] active:opacity-60"
            >
              <SearchIcon size={24} active={isExplore} />
            </Link>

            <Link
              href="/reels"
              aria-label={t.nav.reels}
              onClick={() => setActiveDrawer(null)}
              className="w-12 h-12 flex items-center justify-center text-[var(--ig-primary-text)] active:opacity-60"
            >
              <ReelsIcon size={24} active={isReels} />
            </Link>

            <button
              type="button"
              aria-label={t.nav.create}
              onClick={() => {
                if (!user) {
                  router.push("/login");
                  return;
                }
                setActiveDrawer(null);
                openCreateModal("post");
              }}
              className="w-12 h-12 flex items-center justify-center text-[var(--ig-primary-text)] active:opacity-60"
            >
              <CreateIcon size={24} />
            </button>

            <Link
              href="/direct/inbox"
              aria-label={t.nav.messages}
              onClick={() => setActiveDrawer(null)}
              className="relative w-12 h-12 flex items-center justify-center text-[var(--ig-primary-text)] active:opacity-60"
            >
              <MessengerIcon size={24} active={isDirect} />
              {unreadMessages > 0 && (
                <span className="absolute top-2 right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[var(--ig-badge-red)] text-white text-[10px] font-bold flex items-center justify-center leading-none border border-[var(--ig-primary-bg)]">
                  {unreadMessages > 9 ? "9+" : unreadMessages}
                </span>
              )}
            </Link>

            <Link
              href={profileHref}
              aria-label={t.nav.profile}
              onClick={(e) => {
                if (profileHref === "#") e.preventDefault();
                setActiveDrawer(null);
              }}
              className="w-12 h-12 flex items-center justify-center active:opacity-60"
            >
              <span
                className={`rounded-full flex items-center justify-center ${
                  isProfile
                    ? "ring-2 ring-[var(--ig-primary-text)] ring-offset-1 ring-offset-[var(--ig-primary-bg)]"
                    : ""
                }`}
              >
                <UserAvatar
                  src={user?.avatarUrl || ""}
                  alt={user?.username || t.nav.profile}
                  size={24}
                />
              </span>
            </Link>
          </nav>
        ))}
    </>
  );
}
