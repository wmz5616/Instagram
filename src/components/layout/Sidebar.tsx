"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import {
  InstagramLogoIcon,
  HomeIcon,
  SearchIcon,
  ReelsIcon,
  MessengerIcon,
  HeartIcon,
  CreateIcon,
  MoreMenuIcon,
  AlsoFromMetaIcon,
  ThreadsIcon,
  WhatsAppIcon,
  SettingsGearIcon,
  ActivityIcon,
  BookmarkIcon,
  ReportIcon,
  SunIcon,
  MoonIcon,
  ChevronLeftIcon,
} from "@/components/icons/InstagramIcons";
import { UserAvatar } from "@/components/common/UserAvatar";
import { AccountSwitcherModal } from "@/components/common/AccountSwitcherModal";
import { ReportProblemModal } from "@/components/common/ReportProblemModal";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    authLoading,
    theme,
    setTheme,
    t,
    unreadNotifications,
    unreadMessages,
    activeDrawer,
    setActiveDrawer,
    toggleDrawer,
    openCreateModal,
    logout,
  } = useApp();

  const [hovered, setHovered] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [metaOpen, setMetaOpen] = useState(false);
  const [morePanel, setMorePanel] = useState<"main" | "appearance">("main");
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const isDirectPage = pathname.startsWith("/direct");
  const isExpanded = (hovered || moreOpen || metaOpen) && !activeDrawer && !isDirectPage;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (bottomRef.current && !bottomRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
        setMetaOpen(false);
        setMorePanel("main");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navItemBase =
    "group flex items-center gap-4 w-full h-[56px] rounded-[8px] px-3 transition-colors duration-150 hover:bg-[var(--ig-hover-bg)] text-[17px] leading-[20px] whitespace-nowrap overflow-hidden";

  const isHome = pathname === "/" && !activeDrawer;
  const isReels = pathname.startsWith("/reels") && !activeDrawer;
  const isMessages = pathname.startsWith("/direct") && !activeDrawer;
  const isSearchExplore = pathname.startsWith("/explore") && !activeDrawer;
  const isProfile =
    Boolean(user && pathname === `/${user.username}`) && !activeDrawer;

  const profileHref = user ? `/${user.username}` : authLoading ? "#" : "/login";

  return (
    <>
      <aside
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          if (!moreOpen && !metaOpen) setHovered(false);
        }}
        className={`hidden md:flex flex-col justify-between fixed top-0 left-0 bottom-0 z-40 bg-[var(--ig-primary-bg)] px-3 pt-6 pb-5 transition-[width,box-shadow] duration-200 ease-out ${isExpanded ? "w-[244px]" : "w-[72px]"
          }`}
        style={{
          boxShadow: isExpanded ? "8px 0 32px rgba(0, 0, 0, 0.28)" : "none",
        }}
      >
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

        <nav className="flex-1 flex flex-col justify-center my-auto">
          <Link
            href="/"
            onClick={() => setActiveDrawer(null)}
            className={navItemBase}
          >
            <span className="shrink-0 transition-transform duration-150 group-hover:scale-105">
              <HomeIcon size={24} active={isHome} />
            </span>
            <span
              className={`transition-opacity duration-150 ${isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
                } ${isHome ? "font-bold" : "font-normal"}`}
            >
              {t.nav.home}
            </span>
          </Link>

          <Link
            href="/reels"
            onClick={() => setActiveDrawer(null)}
            className={navItemBase}
          >
            <span className="shrink-0 transition-transform duration-150 group-hover:scale-105">
              <ReelsIcon size={24} active={isReels} />
            </span>
            <span
              className={`transition-opacity duration-150 ${isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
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
              className={`transition-opacity duration-150 ${isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
                } ${isMessages ? "font-bold" : "font-normal"}`}
            >
              {t.nav.messages}
            </span>
          </Link>

          <Link
            href="/explore"
            onClick={() => setActiveDrawer(null)}
            className={navItemBase}
          >
            <span className="shrink-0 transition-transform duration-150 group-hover:scale-105">
              <SearchIcon size={24} active={isSearchExplore} />
            </span>
            <span
              className={`transition-opacity duration-150 ${isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
                } ${isSearchExplore ? "font-bold" : "font-normal"}`}
            >
              {t.nav.search}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => toggleDrawer("notifications")}
            className={`${navItemBase} ${activeDrawer === "notifications" ? "bg-[var(--ig-hover-bg)]" : ""
              }`}
          >
            <span className="relative shrink-0 transition-transform duration-150 group-hover:scale-105">
              <HeartIcon size={24} active={activeDrawer === "notifications"} />
              {unreadNotifications > 0 && activeDrawer !== "notifications" && (
                <span className="absolute -top-0.5 -right-0.5 w-[8px] h-[8px] rounded-full bg-[var(--ig-badge-red)] border border-[var(--ig-primary-bg)]" />
              )}
            </span>
            <span
              className={`transition-opacity duration-150 ${isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
                } ${activeDrawer === "notifications" ? "font-bold" : "font-normal"}`}
            >
              {t.nav.notifications}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!user) {
                router.push("/login");
                return;
              }
              setActiveDrawer(null);
              setHovered(false);
              openCreateModal("post");
            }}
            className={navItemBase}
          >
            <span className="shrink-0 transition-transform duration-150 group-hover:scale-105">
              <CreateIcon size={24} />
            </span>
            <span
              className={`transition-opacity duration-150 font-normal ${isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
            >
              {t.nav.create}
            </span>
          </button>

          <Link
            href={profileHref}
            onClick={(e) => {
              if (profileHref === "#") e.preventDefault();
              setActiveDrawer(null);
            }}
            className={navItemBase}
          >
            <span
              className={`shrink-0 rounded-full transition-transform duration-150 group-hover:scale-105 ${isProfile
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
              className={`transition-opacity duration-150 ${isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
                } ${isProfile ? "font-bold" : "font-normal"}`}
            >
              {t.nav.profile}
            </span>
          </Link>
        </nav>

        <div className="shrink-0 relative" ref={bottomRef}>
          <button
            type="button"
            onClick={() => {
              setMoreOpen((o) => !o);
              setMetaOpen(false);
              setMorePanel("main");
            }}
            className={`${navItemBase} ${moreOpen ? "bg-[var(--ig-hover-bg)]" : ""}`}
          >
            <span className="shrink-0">
              <MoreMenuIcon size={24} />
            </span>
            <span
              className={`transition-opacity duration-150 ${isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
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
              setMorePanel("main");
            }}
            className={`${navItemBase} ${metaOpen ? "bg-[var(--ig-hover-bg)]" : ""}`}
          >
            <span className="shrink-0">
              <AlsoFromMetaIcon size={24} />
            </span>
            <span
              className={`transition-opacity duration-150 ${isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
                } ${metaOpen ? "font-bold" : "font-normal"}`}
            >
              {t.nav.alsoFromMeta}
            </span>
          </button>

          {moreOpen && (
            <div
              className="absolute bottom-[118px] left-0 w-[266px] rounded-[16px] bg-[var(--ig-menu-bg)] overflow-hidden z-50"
              style={{ boxShadow: "0 4px 16px rgba(0, 0, 0, 0.35)" }}
            >
              {morePanel === "main" ? (
                <div className="p-2">
                  <Link
                    href="/accounts/edit"
                    onClick={() => {
                      setMoreOpen(false);
                      setHovered(false);
                    }}
                    className="flex items-center gap-3.5 w-full h-[50px] px-4 hover:bg-[var(--ig-hover-bg)] rounded-[8px] text-[15px] leading-[18px] text-[var(--ig-primary-text)] transition-colors"
                  >
                    <SettingsGearIcon size={18} className="shrink-0" />
                    <span>{t.more.settings}</span>
                  </Link>

                  <Link
                    href={user ? "/accounts/your_activity" : "/login"}
                    onClick={() => {
                      setMoreOpen(false);
                      setHovered(false);
                    }}
                    className="flex items-center gap-3.5 w-full h-[50px] px-4 hover:bg-[var(--ig-hover-bg)] rounded-[8px] text-[15px] leading-[18px] text-[var(--ig-primary-text)] transition-colors"
                  >
                    <ActivityIcon size={18} className="shrink-0" />
                    <span>{t.more.yourActivity}</span>
                  </Link>

                  {user && (
                    <Link
                      href={`/${user.username}?tab=saved`}
                      onClick={() => {
                        setMoreOpen(false);
                        setHovered(false);
                      }}
                      className="flex items-center gap-3.5 w-full h-[50px] px-4 hover:bg-[var(--ig-hover-bg)] rounded-[8px] text-[15px] leading-[18px] text-[var(--ig-primary-text)] transition-colors"
                    >
                      <BookmarkIcon size={18} className="shrink-0" />
                      <span>{t.more.saved}</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => setMorePanel("appearance")}
                    className="flex items-center gap-3.5 w-full h-[50px] px-4 hover:bg-[var(--ig-hover-bg)] rounded-[8px] text-[15px] leading-[18px] text-[var(--ig-primary-text)] text-left transition-colors"
                  >
                    {theme === "dark" ? (
                      <MoonIcon size={18} className="shrink-0" />
                    ) : (
                      <SunIcon size={18} className="shrink-0" />
                    )}
                    <span>{t.more.switchAppearance}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      setHovered(false);
                      setReportOpen(true);
                    }}
                    className="flex items-center gap-3.5 w-full h-[50px] px-4 hover:bg-[var(--ig-hover-bg)] rounded-[8px] text-[15px] leading-[18px] text-[var(--ig-primary-text)] text-left transition-colors"
                  >
                    <ReportIcon size={18} className="shrink-0" />
                    <span>{t.more.reportProblem}</span>
                  </button>

                  <div className="h-[6px] bg-[var(--ig-elevated-separator)] -mx-2 my-1.5" />

                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      setHovered(false);
                      setSwitcherOpen(true);
                    }}
                    className="flex items-center w-full h-[50px] px-4 hover:bg-[var(--ig-hover-bg)] rounded-[8px] text-[15px] leading-[18px] text-[var(--ig-primary-text)] text-left transition-colors"
                  >
                    {t.more.switchAccounts}
                  </button>

                  <div className="h-px bg-[var(--ig-elevated-separator)] -mx-2 my-1" />

                  {user ? (
                    <button
                      type="button"
                      onClick={() => {
                        setMoreOpen(false);
                        setHovered(false);
                        logout();
                      }}
                      className="flex items-center w-full h-[50px] px-4 hover:bg-[var(--ig-hover-bg)] rounded-[8px] text-[15px] leading-[18px] text-[var(--ig-primary-text)] text-left transition-colors"
                    >
                      {t.more.logout}
                    </button>
                  ) : (
                    <Link
                      href="/login"
                      onClick={() => {
                        setMoreOpen(false);
                        setHovered(false);
                      }}
                      className="flex items-center w-full h-[50px] px-4 hover:bg-[var(--ig-hover-bg)] rounded-[8px] text-[15px] leading-[18px] text-[var(--ig-link-text)] font-semibold transition-colors"
                    >
                      {t.more.login}
                    </Link>
                  )}
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between px-4 h-[54px] border-b border-[var(--ig-elevated-separator)]">
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => setMorePanel("main")}
                        aria-label={t.more.back}
                        className="p-1 -ml-1 text-[var(--ig-secondary-text)] hover:text-[var(--ig-primary-text)] transition-colors"
                      >
                        <ChevronLeftIcon size={16} />
                      </button>
                      <span className="text-[16px] leading-[20px] font-bold text-[var(--ig-primary-text)] truncate">
                        {t.more.switchAppearance}
                      </span>
                    </div>
                    <span className="text-[var(--ig-primary-text)] shrink-0">
                      {theme === "dark" ? <MoonIcon size={18} /> : <SunIcon size={18} />}
                    </span>
                  </div>

                  <div className="p-2">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={theme === "dark"}
                      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                      className="flex items-center justify-between w-full h-[50px] px-4 rounded-[8px] hover:bg-[var(--ig-hover-bg)] text-[15px] leading-[18px] text-[var(--ig-primary-text)] transition-colors"
                    >
                      <span>{t.more.darkMode}</span>
                      <span
                        className={`relative inline-flex items-center shrink-0 w-[26px] h-[16px] rounded-full transition-colors duration-200 ${theme === "dark"
                            ? "bg-[#F8F9F9]"
                            : "bg-[var(--ig-switch-off-bg)]"
                          }`}
                      >
                        <span
                          className={`block w-[12px] h-[12px] rounded-full transition-transform duration-200 ${theme === "dark"
                              ? "translate-x-[12px] bg-[#0C1014]"
                              : "translate-x-[2px] bg-white"
                            }`}
                        />
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {metaOpen && (
            <div
              className="absolute bottom-[60px] left-0 w-[266px] rounded-[16px] bg-[var(--ig-menu-bg)] p-2 z-50"
              style={{ boxShadow: "0 4px 16px rgba(0, 0, 0, 0.35)" }}
            >
              <a
                href="https://www.whatsapp.com"
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  setMetaOpen(false);
                  setHovered(false);
                }}
                className="flex items-center gap-3.5 w-full h-[50px] px-4 hover:bg-[var(--ig-hover-bg)] rounded-[8px] text-[15px] leading-[18px] text-[var(--ig-primary-text)] transition-colors"
              >
                <WhatsAppIcon size={20} className="shrink-0" />
                <span>WhatsApp</span>
              </a>
              <a
                href="https://www.threads.net"
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  setMetaOpen(false);
                  setHovered(false);
                }}
                className="flex items-center gap-3.5 w-full h-[50px] px-4 hover:bg-[var(--ig-hover-bg)] rounded-[8px] text-[15px] leading-[18px] text-[var(--ig-primary-text)] transition-colors"
              >
                <ThreadsIcon size={20} className="shrink-0" />
                <span>Threads</span>
              </a>
            </div>
          )}
        </div>
      </aside>

      <AccountSwitcherModal
        open={switcherOpen}
        onClose={() => setSwitcherOpen(false)}
      />
      <ReportProblemModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
      />
    </>
  );
}
