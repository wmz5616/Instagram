"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { LOCALE_OPTIONS, getLocaleDisplayName } from "@/i18n";
import {
  InstagramLogoIcon,
  HomeIcon,
  SearchIcon,
  ReelsIcon,
  MessengerIcon,
  HeartIcon,
  CreateIcon,
  CreatePostGridIcon,
  CreateStoryDashedIcon,
  MoreMenuIcon,
  AlsoFromMetaIcon,
  ThreadsIcon,
  SettingsGearIcon,
  ActivityIcon,
  BookmarkIcon,
  ReportIcon,
  GlobeIcon,
  SunIcon,
  MoonIcon,
  VerifiedBadgeIcon,
} from "@/components/icons/InstagramIcons";
import { UserAvatar } from "@/components/common/UserAvatar";
import type { UserSummary } from "@/types/instagram";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    theme,
    toggleTheme,
    locale,
    setLocale,
    t,
    unreadNotifications,
    unreadMessages,
    activeDrawer,
    setActiveDrawer,
    toggleDrawer,
    openCreateModal,
    switchAccount,
    logout,
  } = useApp();

  const [hovered, setHovered] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [metaOpen, setMetaOpen] = useState(false);
  const [moreSubmenu, setMoreSubmenu] = useState<null | "switch" | "language">(null);
  const [demoAccounts, setDemoAccounts] = useState<UserSummary[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const createRef = useRef<HTMLDivElement>(null);

  const isDirectPage = pathname.startsWith("/direct");
  const isExpanded = (hovered || moreOpen || metaOpen || createMenuOpen) && !activeDrawer && !isDirectPage;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (bottomRef.current && !bottomRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
        setMetaOpen(false);
        setMoreSubmenu(null);
      }
      if (createRef.current && !createRef.current.contains(e.target as Node)) {
        setCreateMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpenSwitch = async () => {
    setMoreSubmenu("switch");
    if (demoAccounts.length === 0) {
      try {
        const res = await fetch("/api/auth/switch");
        if (res.ok) {
          const data = await res.json();
          setDemoAccounts(data.accounts || []);
        }
      } catch {
        // ignore
      }
    }
  };

  const navItemBase =
    "group flex items-center gap-4 w-full h-[56px] rounded-[8px] px-3 transition-colors duration-150 hover:bg-[var(--ig-hover-bg)] text-[17px] leading-[20px] whitespace-nowrap overflow-hidden";

  const isHome = pathname === "/" && !activeDrawer;
  const isReels = pathname.startsWith("/reels") && !activeDrawer;
  const isMessages = pathname.startsWith("/direct") && !activeDrawer;
  const isSearchExplore = pathname.startsWith("/explore") && !activeDrawer;
  const isProfile =
    Boolean(user && pathname === `/${user.username}`) && !activeDrawer;

  return (
    <aside
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        if (!moreOpen && !metaOpen && !createMenuOpen) setHovered(false);
      }}
      className={`hidden md:flex flex-col justify-between fixed top-0 left-0 bottom-0 z-40 bg-[var(--ig-primary-bg)] px-3 pt-6 pb-5 transition-[width,box-shadow] duration-200 ease-out ${
        isExpanded ? "w-[238px]" : "w-[72px]"
      }`}
      style={{
        boxShadow: isExpanded ? "8px 0 32px rgba(0, 0, 0, 0.28)" : "none",
      }}
    >
      {/* Top: 24x24 Instagram Camera Logo */}
      <div className="shrink-0">
        <Link
          href="/"
          onClick={() => setActiveDrawer(null)}
          className="flex items-center h-[56px] px-3 rounded-[8px] hover:bg-[var(--ig-hover-bg)] transition-colors"
          aria-label="Instagram"
        >
          <InstagramLogoIcon size={24} className="shrink-0" />
        </Link>
      </div>

      {/* Vertically Centered 7 Primary Nav Items */}
      <nav className="flex-1 flex flex-col justify-center my-auto">
        <Link
          href="/"
          onClick={() => setActiveDrawer(null)}
          className={`${navItemBase} ${isHome && isExpanded ? "bg-[var(--ig-hover-bg)]" : ""}`}
        >
          <span className="shrink-0 transition-transform duration-150 group-hover:scale-105">
            <HomeIcon size={24} active={isHome} />
          </span>
          <span
            className={`transition-opacity duration-150 ${
              isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
            } ${isHome ? "font-bold" : "font-normal"}`}
          >
            {t.nav.home}
          </span>
        </Link>

        <Link
          href="/reels"
          onClick={() => setActiveDrawer(null)}
          className={`${navItemBase} ${isReels && isExpanded ? "bg-[var(--ig-hover-bg)]" : ""}`}
        >
          <span className="shrink-0 transition-transform duration-150 group-hover:scale-105">
            <ReelsIcon size={24} active={isReels} />
          </span>
          <span
            className={`transition-opacity duration-150 ${
              isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
            } ${isReels ? "font-bold" : "font-normal"}`}
          >
            {t.nav.reels}
          </span>
        </Link>

        <Link
          href="/direct/inbox"
          onClick={() => setActiveDrawer(null)}
          className={navItemBase}
        >
          <span className="relative shrink-0 transition-transform duration-150 group-hover:scale-105">
            <MessengerIcon size={24} active={isMessages} />
            {unreadMessages > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--ig-badge-red)] text-white text-[11px] font-bold flex items-center justify-center leading-none border-2 border-[var(--ig-primary-bg)]">
                {unreadMessages > 9 ? "9+" : unreadMessages}
              </span>
            )}
          </span>
          <span
            className={`transition-opacity duration-150 ${
              isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
            } ${isMessages ? "font-bold" : "font-normal"}`}
          >
            {t.nav.messages}
          </span>
        </Link>

        <Link
          href="/explore"
          onClick={() => setActiveDrawer(null)}
          className={`${navItemBase} ${isSearchExplore && isExpanded ? "bg-[var(--ig-hover-bg)]" : ""}`}
        >
          <span className="shrink-0 transition-transform duration-150 group-hover:scale-105">
            <SearchIcon size={24} active={isSearchExplore} />
          </span>
          <span
            className={`transition-opacity duration-150 ${
              isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
            } ${isSearchExplore ? "font-bold" : "font-normal"}`}
          >
            {t.nav.search}
          </span>
        </Link>

        <button
          type="button"
          onClick={() => toggleDrawer("notifications")}
          className={`${navItemBase} ${
            activeDrawer === "notifications" ? "bg-[var(--ig-hover-bg)]" : ""
          }`}
        >
          <span className="relative shrink-0 transition-transform duration-150 group-hover:scale-105">
            <HeartIcon size={24} active={activeDrawer === "notifications"} />
            {unreadNotifications > 0 && activeDrawer !== "notifications" && (
              <span className="absolute -top-0.5 -right-0.5 w-[8px] h-[8px] rounded-full bg-[var(--ig-badge-red)] border border-[var(--ig-primary-bg)]" />
            )}
          </span>
          <span
            className={`transition-opacity duration-150 ${
              isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
            } ${activeDrawer === "notifications" ? "font-bold" : "font-normal"}`}
          >
            {t.nav.notifications}
          </span>
        </button>

        <div ref={createRef} className="relative">
          <button
            type="button"
            onClick={() => {
              if (!user) {
                router.push("/login");
                return;
              }
              setActiveDrawer(null);
              setCreateMenuOpen((o) => !o);
            }}
            className={`${navItemBase} ${createMenuOpen ? "bg-[var(--ig-hover-bg)]" : ""}`}
          >
            <span className="shrink-0 transition-transform duration-150 group-hover:scale-105">
              <CreateIcon size={24} />
            </span>
            <span
              className={`transition-opacity duration-150 ${
                isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
              } ${createMenuOpen ? "font-bold" : "font-normal"}`}
            >
              {t.nav.create}
            </span>
          </button>

          {createMenuOpen && (
            <div
              role="menu"
              className="absolute left-2 top-[58px] z-50 w-[200px] rounded-[12px] bg-[var(--ig-menu-bg)] border border-[var(--ig-subtle-border)] overflow-hidden divide-y divide-[var(--ig-elevated-separator)]"
              style={{ boxShadow: "var(--ig-shadow)" }}
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setCreateMenuOpen(false);
                  setHovered(false);
                  openCreateModal("post");
                }}
                className="flex items-center justify-between w-full h-[46px] px-4 text-[15px] text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)] transition-colors"
              >
                <span>{t.profile.posts}</span>
                <CreatePostGridIcon size={20} />
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setCreateMenuOpen(false);
                  setHovered(false);
                  openCreateModal("story");
                }}
                className="flex items-center justify-between w-full h-[46px] px-4 text-[15px] text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)] transition-colors"
              >
                <span>{t.createModal.storyShort}</span>
                <CreateStoryDashedIcon size={20} />
              </button>
            </div>
          )}
        </div>

        <Link
          href={user ? `/${user.username}` : "/login"}
          onClick={() => setActiveDrawer(null)}
          className={`${navItemBase} ${isProfile && isExpanded ? "bg-[var(--ig-hover-bg)]" : ""}`}
        >
          <span
            className={`shrink-0 rounded-full transition-transform duration-150 group-hover:scale-105 ${
              isProfile
                ? "ring-2 ring-[var(--ig-primary-text)] ring-offset-1 ring-offset-[var(--ig-primary-bg)]"
                : ""
            }`}
          >
            <UserAvatar
              src={user?.avatarUrl || "/uploads/seed/avatars/jennie.jpg"}
              alt={user?.username || t.nav.profile}
              size={24}
            />
          </span>
          <span
            className={`transition-opacity duration-150 ${
              isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
            } ${isProfile ? "font-bold" : "font-normal"}`}
          >
            {t.nav.profile}
          </span>
        </Link>
      </nav>

      {/* Bottom 2 Items: More + Also from Meta */}
      <div className="shrink-0 relative" ref={bottomRef}>
        <button
          type="button"
          onClick={() => {
            setMoreOpen((o) => !o);
            setMetaOpen(false);
            setMoreSubmenu(null);
          }}
          className={`${navItemBase} ${moreOpen ? "bg-[var(--ig-hover-bg)]" : ""}`}
        >
          <span className="shrink-0">
            <MoreMenuIcon size={24} />
          </span>
          <span
            className={`transition-opacity duration-150 ${
              isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
            } ${moreOpen ? "font-bold" : "font-normal"}`}
          >
            {t.nav.more}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMetaOpen((o) => !o);
            setMoreOpen(false);
          }}
          className={`${navItemBase} ${metaOpen ? "bg-[var(--ig-hover-bg)]" : ""}`}
        >
          <span className="shrink-0">
            <AlsoFromMetaIcon size={24} />
          </span>
          <span
            className={`transition-opacity duration-150 ${
              isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            {t.nav.alsoFromMeta}
          </span>
        </button>

        {/* More Popover Menu (with Language Switcher + Theme Switcher + Account Switcher) */}
        {moreOpen && (
          <div
            className="absolute bottom-[118px] left-1 w-[266px] rounded-2xl bg-[var(--ig-menu-bg)] border border-[var(--ig-subtle-border)] py-2 z-50"
            style={{ boxShadow: "var(--ig-shadow)" }}
          >
            {moreSubmenu === null ? (
              <>
                <Link
                  href="/accounts/edit"
                  onClick={() => {
                    setMoreOpen(false);
                    setHovered(false);
                  }}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--ig-hover-bg)] mx-2 rounded-lg text-[14px]"
                >
                  <SettingsGearIcon size={18} />
                  <span>{t.more.settings}</span>
                </Link>

                <Link
                  href={user ? "/accounts/your_activity" : "/login"}
                  onClick={() => {
                    setMoreOpen(false);
                    setHovered(false);
                  }}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--ig-hover-bg)] mx-2 rounded-lg text-[14px]"
                >
                  <ActivityIcon size={18} />
                  <span>{t.more.yourActivity}</span>
                </Link>

                {user && (
                  <Link
                    href={`/${user.username}?tab=saved`}
                    onClick={() => {
                      setMoreOpen(false);
                      setHovered(false);
                    }}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--ig-hover-bg)] mx-2 rounded-lg text-[14px]"
                  >
                    <BookmarkIcon size={18} />
                    <span>{t.more.saved}</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={toggleTheme}
                  className="flex items-center justify-between w-[calc(100%-16px)] px-4 py-3 hover:bg-[var(--ig-hover-bg)] mx-2 rounded-lg text-[14px]"
                >
                  <span className="flex items-center gap-3">
                    {theme === "dark" ? <MoonIcon size={18} /> : <SunIcon size={18} />}
                    <span>{t.more.switchAppearance}</span>
                  </span>
                  <span className="text-xs text-[var(--ig-secondary-text)]">
                    {theme === "dark" ? t.more.dark : t.more.light}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setMoreSubmenu("language")}
                  className="flex items-center justify-between w-[calc(100%-16px)] px-4 py-3 hover:bg-[var(--ig-hover-bg)] mx-2 rounded-lg text-[14px]"
                >
                  <span className="flex items-center gap-3">
                    <GlobeIcon size={18} />
                    <span>{t.more.language}</span>
                  </span>
                  <span className="text-xs text-[var(--ig-secondary-text)]">
                    {getLocaleDisplayName(locale)}
                  </span>
                </button>

                <Link
                  href="/settings/help"
                  onClick={() => {
                    setMoreOpen(false);
                    setHovered(false);
                  }}
                  className="flex items-center gap-3 w-[calc(100%-16px)] px-4 py-3 hover:bg-[var(--ig-hover-bg)] mx-2 rounded-lg text-[14px]"
                >
                  <ReportIcon size={18} />
                  <span>{t.more.reportProblem}</span>
                </Link>

                <div className="h-[6px] bg-[var(--ig-elevated-separator)] my-1.5 opacity-45" />

                <button
                  type="button"
                  onClick={handleOpenSwitch}
                  className="flex items-center w-[calc(100%-16px)] px-4 py-3 hover:bg-[var(--ig-hover-bg)] mx-2 rounded-lg text-[14px]"
                >
                  {t.more.switchAccounts}
                </button>

                <div className="h-px bg-[var(--ig-elevated-separator)] my-1 opacity-50" />

                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      setHovered(false);
                      logout();
                    }}
                    className="flex items-center w-[calc(100%-16px)] px-4 py-3 hover:bg-[var(--ig-hover-bg)] mx-2 rounded-lg text-[14px]"
                  >
                    {t.more.logout}
                  </button>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMoreOpen(false)}
                    className="flex items-center w-[calc(100%-16px)] px-4 py-3 hover:bg-[var(--ig-hover-bg)] mx-2 rounded-lg text-[14px] text-[var(--ig-link-text)] font-semibold"
                  >
                    {t.more.login}
                  </Link>
                )}
              </>
            ) : moreSubmenu === "language" ? (
              <div>
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--ig-elevated-separator)]">
                  <button
                    type="button"
                    onClick={() => setMoreSubmenu(null)}
                    className="text-xs text-[var(--ig-secondary-text)] hover:text-[var(--ig-primary-text)]"
                  >
                    ← {t.more.back}
                  </button>
                  <span className="font-semibold text-sm">{t.more.language}</span>
                  <span className="w-8" />
                </div>
                <div className="py-1">
                  {LOCALE_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => {
                        setLocale(opt.code);
                        setMoreOpen(false);
                        setMoreSubmenu(null);
                        setHovered(false);
                      }}
                      className="flex items-center justify-between w-full px-4 py-2.5 hover:bg-[var(--ig-hover-bg)] text-left"
                    >
                      <div>
                        <div className="text-sm font-medium">{opt.nativeName}</div>
                        <div className="text-[11px] text-[var(--ig-secondary-text)]">
                          {opt.englishName}
                        </div>
                      </div>
                      {locale === opt.code && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[var(--ig-primary-button)] shrink-0" />
                      )}
                    </button>
                  ))}
                  <div className="h-px bg-[var(--ig-elevated-separator)] my-1 opacity-50" />
                  <Link
                    href="/language/preferences"
                    onClick={() => {
                      setMoreOpen(false);
                      setMoreSubmenu(null);
                      setHovered(false);
                    }}
                    className="flex items-center justify-between w-full px-4 py-2.5 hover:bg-[var(--ig-hover-bg)] text-[13px] text-[var(--ig-link-text)] font-medium"
                  >
                    <span>{t.settings.languagePage.title}</span>
                    <span>→</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--ig-elevated-separator)]">
                  <button
                    type="button"
                    onClick={() => setMoreSubmenu(null)}
                    className="text-xs text-[var(--ig-secondary-text)] hover:text-[var(--ig-primary-text)]"
                  >
                    ← {t.more.back}
                  </button>
                  <span className="font-semibold text-sm">{t.more.switchAccounts}</span>
                  <span className="w-8" />
                </div>
                <div className="max-h-[280px] overflow-y-auto py-1">
                  {demoAccounts.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={async () => {
                        await switchAccount(acc.username);
                        setMoreOpen(false);
                        setMoreSubmenu(null);
                        setHovered(false);
                      }}
                      className="flex items-center justify-between w-full px-4 py-2.5 hover:bg-[var(--ig-hover-bg)] text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <UserAvatar src={acc.avatarUrl} alt={acc.username} size={34} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1 text-sm font-semibold truncate">
                            <span className="truncate">{acc.username}</span>
                            {acc.isVerified && <VerifiedBadgeIcon size={12} />}
                          </div>
                          <div className="text-xs text-[var(--ig-secondary-text)] truncate">
                            {acc.fullName}
                          </div>
                        </div>
                      </div>
                      {user?.id === acc.id && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[var(--ig-primary-button)] shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Also from Meta Popover */}
        {metaOpen && (
          <div
            className="absolute bottom-[60px] left-1 w-[240px] rounded-2xl bg-[var(--ig-menu-bg)] border border-[var(--ig-subtle-border)] py-2 z-50"
            style={{ boxShadow: "var(--ig-shadow)" }}
          >
            <a
              href="https://www.threads.net"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--ig-hover-bg)] mx-2 rounded-lg text-[14px]"
            >
              <ThreadsIcon size={18} />
              <span>Threads</span>
            </a>
            <a
              href="https://www.meta.ai"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--ig-hover-bg)] mx-2 rounded-lg text-[14px]"
            >
              <span className="w-[18px] h-[18px] rounded-full border-2 border-[#4A5DF9] inline-block" />
              <span>Meta AI</span>
            </a>
          </div>
        )}
      </div>
    </aside>
  );
}
