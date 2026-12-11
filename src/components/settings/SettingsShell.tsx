"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { SearchIcon, MoonIcon, SunIcon, CloseIcon } from "@/components/icons/InstagramIcons";
import { AccountSwitcherModal } from "@/components/common/AccountSwitcherModal";
import {
  MetaInfinityIcon,
  SettingsEditProfileIcon,
  SettingsActivityIcon,
  SettingsNotificationsIcon,
  SettingsPrivacyLockIcon,
  SettingsCloseFriendsIcon,
  SettingsBlockedIcon,
  SettingsHideStoryIcon,
  SettingsMessagesIcon,
  SettingsTagsIcon,
  SettingsCommentsIcon,
  SettingsSharingIcon,
  SettingsRestrictedIcon,
  SettingsHiddenWordsIcon,
  SettingsMutedIcon,
  SettingsContentPrefsIcon,
  SettingsHiddenFeedbackIcon,
  SettingsSubscriptionsIcon,
  SettingsArchiveIcon,
  SettingsAccessibilityIcon,
  SettingsLanguageIcon,
  SettingsWebsitePermsIcon,
  SettingsSupervisionIcon,
  SettingsAccountToolsIcon,
  SettingsVerifiedIcon,
  SettingsQrIcon,
  SettingsHelpIcon,
  SettingsPrivacyCenterIcon,
  SettingsReportIcon,
  SettingsMoreInfoIcon,
  SettingsLogoutIcon,
  SettingsExternalArrowIcon,
  SettingsBackChevronIcon,
  SettingsRightChevronIcon,
} from "@/components/icons/SettingsIcons";
import { SettingsFooter } from "./SettingsFooter";
import type { UserSettingsData } from "@/types/instagram";

interface SettingsMenuItem {
  id: string;
  href?: string;
  action?: "report" | "logout" | "switch_account";
  aliases?: string[];
  label: string;
  subtitle?: string;
  icon: React.ReactNode;
  externalBadge?: boolean;
  destructive?: boolean;
  mobileOnly?: boolean;
}

interface SettingsMenuSection {
  id: string;
  title: string;
  items: SettingsMenuItem[];
}

export function SettingsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, theme, logout, refreshMe, t } = useApp();
  const [searchQuery, setSearchQuery] = useState("");
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState("");
  const [reportSending, setReportSending] = useState(false);
  const [reportDone, setReportDone] = useState(false);

  const cleanPath = pathname.replace(/\/+$/, "");
  const isMobileSettingsMenu = cleanPath === "/accounts/settings";

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("menu") === "1") {
        router.replace("/accounts/settings");
      }
    }
  }, [router]);

  const sections: SettingsMenuSection[] = useMemo(() => {
    const s = t.settings.sections;
    const m = t.settings.menu;
    return [
      {
        id: "account",
        title: s.yourAccount,
        items: [
          {
            id: "meta_accounts",
            href: "/accounts/meta_accounts",
            label: m.metaAccounts,
            subtitle: m.metaAccountsSubtitle,
            icon: <MetaInfinityIcon size={24} />,
          },
        ],
      },
      {
        id: "how_you_use",
        title: s.howYouUse,
        items: [
          {
            id: "edit",
            href: "/accounts/edit",
            label: m.editProfile,
            icon: <SettingsEditProfileIcon size={24} />,
          },
          {
            id: "your_activity",
            href: "/accounts/your_activity",
            label: m.yourActivity,
            icon: <SettingsActivityIcon size={24} />,
          },
          {
            id: "notifications",
            href: "/accounts/notifications",
            label: m.notifications,
            icon: <SettingsNotificationsIcon size={24} />,
          },
        ],
      },
      {
        id: "who_can_see",
        title: s.whoCanSee,
        items: [
          {
            id: "privacy",
            href: "/accounts/privacy",
            aliases: ["/accounts/settings/v2/account_privacy"],
            label: m.accountPrivacy,
            icon: <SettingsPrivacyLockIcon size={24} />,
          },
          {
            id: "close_friends",
            href: "/accounts/close_friends",
            label: m.closeFriends,
            icon: <SettingsCloseFriendsIcon size={24} />,
          },
          {
            id: "blocked",
            href: "/accounts/blocked_accounts",
            aliases: ["/accounts/blocked"],
            label: m.blocked,
            icon: <SettingsBlockedIcon size={24} />,
          },
          {
            id: "hide_story",
            href: "/accounts/hide_story_and_live",
            label: m.storyLiveLocation,
            icon: <SettingsHideStoryIcon size={24} />,
          },
        ],
      },
      {
        id: "how_others_interact",
        title: s.howOthersInteract,
        items: [
          {
            id: "messages_and_story_replies",
            href: "/accounts/messages_and_story_replies",
            label: m.messagesAndStoryReplies,
            icon: <SettingsMessagesIcon size={24} />,
          },
          {
            id: "tags_and_mentions",
            href: "/accounts/tags_and_mentions",
            aliases: ["/accounts/settings/v2/tags_and_mentions"],
            label: m.tagsAndMentions,
            icon: <SettingsTagsIcon size={24} />,
          },
          {
            id: "comments",
            href: "/accounts/comments",
            label: m.comments,
            icon: <SettingsCommentsIcon size={24} />,
          },
          {
            id: "sharing_and_reuse",
            href: "/accounts/sharing_and_reuse",
            aliases: ["/accounts/settings/v2/sharing_and_reuse"],
            label: m.sharing,
            icon: <SettingsSharingIcon size={24} />,
          },
          {
            id: "restricted_accounts",
            href: "/accounts/restricted_accounts",
            label: m.restricted,
            icon: <SettingsRestrictedIcon size={24} />,
          },
          {
            id: "hidden_words",
            href: "/accounts/hidden_words",
            aliases: ["/accounts/settings/v2/hidden_words"],
            label: m.hiddenWords,
            icon: <SettingsHiddenWordsIcon size={24} />,
          },
        ],
      },
      {
        id: "what_you_see",
        title: s.whatYouSee,
        items: [
          {
            id: "muted_accounts",
            href: "/accounts/muted_accounts",
            label: m.mutedAccounts,
            icon: <SettingsMutedIcon size={24} />,
          },
          {
            id: "content_preferences",
            href: "/accounts/content_preferences",
            aliases: ["/accounts/settings/v2/content_preferences"],
            label: m.contentPreferences,
            icon: <SettingsContentPrefsIcon size={24} />,
          },
          {
            id: "hidden_feedback",
            href: "/accounts/hidden_feedback",
            aliases: ["/accounts/settings/v2/hidden_feedback"],
            label: m.likeAndShareCounts,
            icon: <SettingsHiddenFeedbackIcon size={24} />,
          },
          {
            id: "subscriptions",
            href: "/accounts/subscriptions",
            label: m.subscriptions,
            icon: <SettingsSubscriptionsIcon size={24} />,
          },
        ],
      },
      {
        id: "your_app_and_media",
        title: s.yourAppAndMedia,
        items: [
          {
            id: "archiving_and_downloading",
            href: "/accounts/archiving_and_downloading",
            aliases: ["/accounts/settings/v2/archiving_and_downloading"],
            label: m.archivingAndDownloading,
            icon: <SettingsArchiveIcon size={24} />,
          },
          {
            id: "accessibility",
            href: "/accounts/accessibility",
            label: m.accessibility,
            icon: <SettingsAccessibilityIcon size={24} />,
          },
          {
            id: "switch_appearance",
            href: "/accounts/switch_appearance",
            label: m.switchAppearance,
            icon: theme === "dark" ? <MoonIcon size={24} /> : <SunIcon size={24} />,
          },
          {
            id: "language",
            href: "/language/preferences",
            label: m.language,
            icon: <SettingsLanguageIcon size={24} />,
          },
          {
            id: "website_permissions",
            href: "/accounts/website_permissions",
            label: m.websitePermissions,
            icon: <SettingsWebsitePermsIcon size={24} />,
          },
        ],
      },
      {
        id: "family_center",
        title: s.familyCenter,
        items: [
          {
            id: "supervision",
            href: "/accounts/supervision",
            label: m.supervision,
            icon: <SettingsSupervisionIcon size={24} />,
          },
        ],
      },
      {
        id: "for_professionals",
        title: s.forProfessionals,
        items: [
          {
            id: "account_type_and_tools",
            href: "/accounts/account_type_and_tools",
            label: m.accountTypeAndTools,
            icon: <SettingsAccountToolsIcon size={24} />,
          },
          {
            id: "meta_verified",
            href: "/accounts/meta_verified",
            label: m.metaVerified,
            icon: <SettingsVerifiedIcon size={24} />,
            externalBadge: true,
          },
        ],
      },
      {
        id: "more_info_and_support",
        title: s.moreInfoAndSupport,
        items: [
          {
            id: "qr",
            href: "/accounts/qr",
            label: m.qrCode,
            icon: <SettingsQrIcon size={24} />,
          },
          {
            id: "help",
            href: "/settings/help",
            label: m.help,
            icon: <SettingsHelpIcon size={24} />,
          },
          {
            id: "privacy_center",
            href: "/accounts/privacy_center",
            label: m.privacyCenter,
            icon: <SettingsPrivacyCenterIcon size={24} />,
            externalBadge: true,
          },
          {
            id: "account_status",
            href: "/settings/help/account_status",
            label: m.accountStatus,
            icon: <SettingsEditProfileIcon size={24} />,
          },
          {
            id: "report_problem",
            action: "report",
            label: m.reportProblem,
            icon: <SettingsReportIcon size={24} />,
          },
          {
            id: "more",
            href: "/accounts/more",
            label: m.more,
            icon: <SettingsMoreInfoIcon size={24} />,
          },
          {
            id: "logout",
            action: "logout",
            label: m.logout,
            icon: <SettingsLogoutIcon size={24} />,
            destructive: true,
            mobileOnly: true,
          },
        ],
      },
    ];
  }, [t, theme]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filterForView = (includeMobileOnly: boolean) => {
    const base = sections.map((sec) => ({
      ...sec,
      items: sec.items.filter((it) => includeMobileOnly || !it.mobileOnly),
    }));
    if (!normalizedQuery) return base;
    return base
      .map((sec) => ({
        ...sec,
        items: sec.items.filter(
          (item) =>
            item.label.toLowerCase().includes(normalizedQuery) ||
            (item.subtitle && item.subtitle.toLowerCase().includes(normalizedQuery)) ||
            sec.title.toLowerCase().includes(normalizedQuery)
        ),
      }))
      .filter((sec) => sec.items.length > 0);
  };

  const desktopSections = useMemo(() => filterForView(false), [sections, normalizedQuery]); // eslint-disable-line react-hooks/exhaustive-deps
  const mobileSections = useMemo(() => filterForView(true), [sections, normalizedQuery]); // eslint-disable-line react-hooks/exhaustive-deps

  const isItemActive = (item: SettingsMenuItem) => {
    if (!item.href) return false;
    if (cleanPath === item.href) return true;
    if (item.aliases?.some((a) => cleanPath === a)) return true;
    return false;
  };

  const activeItem = useMemo(() => {
    for (const sec of sections) {
      for (const item of sec.items) {
        if (isItemActive(item)) return item;
      }
    }
    return null;
  }, [sections, cleanPath]); // eslint-disable-line react-hooks/exhaustive-deps

  const mobilePageTitle = isMobileSettingsMenu
    ? t.settings.settingsAndPrivacy
    : activeItem?.label || t.settings.title;

  const handleAction = (action: SettingsMenuItem["action"]) => {
    if (action === "report") {
      setReportText("");
      setReportDone(false);
      setReportOpen(true);
    } else if (action === "logout") {
      logout();
    } else if (action === "switch_account") {
      setSwitcherOpen(true);
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportText.trim() || reportSending) return;
    setReportSending(true);
    try {
      const existing = ((user?.settingsJson as UserSettingsData | null)?.supportTickets || []) as Array<{
        id: string;
        text: string;
        createdAt: string;
        status: string;
      }>;
      const nextTickets = [
        {
          id: `tkt_${Date.now()}`,
          text: reportText.trim(),
          createdAt: new Date().toISOString(),
          status: "received",
        },
        ...existing,
      ].slice(0, 30);

      await fetch("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settingsJson: { supportTickets: nextTickets } }),
      });
      await refreshMe();
      setReportDone(true);
      setReportText("");
    } finally {
      setReportSending(false);
    }
  };

  const renderDesktopItem = (item: SettingsMenuItem) => {
    const active = isItemActive(item);
    const content = (
      <>
        <div className={`flex ${item.subtitle ? "items-start" : "items-center"} gap-3 min-w-0`}>
          <span
            className={`shrink-0 mt-0.5 ${
              item.destructive ? "text-[var(--ig-destructive)]" : "text-[var(--ig-primary-text)]"
            }`}
          >
            {item.icon}
          </span>
          <div className="min-w-0 text-left">
            <div
              className={`text-[15px] leading-[19px] font-normal truncate ${
                item.destructive ? "text-[var(--ig-destructive)]" : "text-[var(--ig-primary-text)]"
              }`}
            >
              {item.label}
            </div>
            {item.subtitle && (
              <div className="text-[12px] leading-[16px] text-[var(--ig-secondary-text)] mt-1">
                {item.subtitle}
              </div>
            )}
          </div>
        </div>
        {item.externalBadge && (
          <SettingsExternalArrowIcon
            size={14}
            className="text-[var(--ig-secondary-text)] shrink-0 ml-2"
          />
        )}
      </>
    );

    const baseClass = `flex items-center justify-between w-full px-4 rounded-[8px] transition-colors cursor-pointer ${
      item.subtitle ? "py-3 items-start" : "h-[48px]"
    } ${active ? "bg-[var(--ig-hover-bg)]" : "hover:bg-[var(--ig-hover-bg)]"}`;

    if (item.href) {
      return (
        <Link key={item.id} href={item.href} className={baseClass}>
          {content}
        </Link>
      );
    }

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleAction(item.action)}
        className={baseClass}
      >
        {content}
      </button>
    );
  };

  const renderMobileItem = (item: SettingsMenuItem) => {
    const content = (
      <>
        <div className={`flex ${item.subtitle ? "items-start" : "items-center"} gap-3.5 min-w-0`}>
          <span
            className={`shrink-0 ${item.subtitle ? "mt-0.5" : ""} ${
              item.destructive ? "text-[var(--ig-destructive)]" : "text-[var(--ig-primary-text)]"
            }`}
          >
            {item.icon}
          </span>
          <div className="min-w-0 text-left">
            <div
              className={`text-[16px] leading-[20px] truncate ${
                item.destructive
                  ? "text-[var(--ig-destructive)] font-medium"
                  : "text-[var(--ig-primary-text)]"
              }`}
            >
              {item.label}
            </div>
            {item.subtitle && (
              <div className="text-[12px] leading-[16px] text-[var(--ig-secondary-text)] mt-1">
                {item.subtitle}
              </div>
            )}
          </div>
        </div>
        {!item.destructive && (
          item.externalBadge ? (
            <SettingsExternalArrowIcon
              size={14}
              className="text-[var(--ig-secondary-text)] shrink-0 ml-2"
            />
          ) : (
            <SettingsRightChevronIcon
              size={16}
              className="text-[var(--ig-secondary-text)] shrink-0 ml-2"
            />
          )
        )}
      </>
    );

    const baseClass = `flex items-center justify-between w-full px-3 rounded-[8px] active:bg-[var(--ig-hover-bg)] transition-colors ${
      item.subtitle ? "py-3 items-start" : "h-[50px]"
    }`;

    if (item.href) {
      return (
        <Link key={item.id} href={item.href} className={baseClass}>
          {content}
        </Link>
      );
    }

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleAction(item.action)}
        className={baseClass}
      >
        {content}
      </button>
    );
  };

  return (
    <div className="flex min-h-[calc(100dvh-50px)] lg:h-screen w-full lg:overflow-hidden bg-[var(--ig-primary-bg)] text-[var(--ig-primary-text)]">
      {/* Official 2026 Left Settings Sidebar (415px total width including gutters) */}
      <aside className="hidden lg:flex flex-col w-[415px] shrink-0 h-full overflow-y-auto pt-10 pb-8 pl-[50px] pr-[33px]">
        <h1 className="text-[21px] font-bold leading-[25px] text-[var(--ig-primary-text)] px-4 mb-6">
          {t.settings.title}
        </h1>

        {/* 352x44 Pill Search Input */}
        <div className="w-full max-w-[352px] h-[44px] rounded-[25px] bg-[var(--ig-secondary-bg)] px-4 flex items-center gap-2.5 mb-5 shrink-0">
          <SearchIcon size={16} className="text-[var(--ig-secondary-text)] shrink-0" />
          <input
            type="text"
            name="settings-search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.settings.searchPlaceholder}
            aria-label={t.settings.searchPlaceholder}
            className="w-full bg-transparent text-[15px] text-[var(--ig-primary-text)] placeholder:text-[var(--ig-secondary-text)] outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-xs text-[var(--ig-secondary-text)] hover:text-[var(--ig-primary-text)] shrink-0"
              aria-label="Clear"
            >
              ✕
            </button>
          )}
        </div>

        {/* All 9 Official Sections & Items */}
        <nav aria-label={t.settings.title} className="space-y-6 pb-8">
          {desktopSections.length === 0 ? (
            <div className="px-4 py-6 text-sm text-[var(--ig-secondary-text)]">
              {t.settings.noSearchMatch}
            </div>
          ) : (
            desktopSections.map((sec) => (
              <div key={sec.id}>
                <h2 className="text-[13px] font-semibold leading-[16px] text-[var(--ig-secondary-text)] px-4 mb-2.5">
                  {sec.title}
                </h2>
                <div className="space-y-0.5">{sec.items.map(renderDesktopItem)}</div>
              </div>
            ))
          )}
        </nav>
      </aside>

      {/* Official 1px vertical separator starting 24px from top */}
      <div className="hidden lg:block w-px shrink-0 mt-6 h-[calc(100vh-24px)] bg-[var(--ig-separator)]" />

      {/* Right Scrollable Settings Content Pane + Global Footer */}
      <div className="flex-1 lg:h-full lg:overflow-y-auto flex flex-col justify-between min-w-0">
        <div>
          {/* Official 44px Mobile Settings Top Bar (< | centered title | empty right spacer — zero right hamburger!) */}
          <div className="lg:hidden sticky top-0 z-20 h-[44px] px-4 bg-[var(--ig-primary-bg)] border-b border-[var(--ig-separator)]/40 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                if (isMobileSettingsMenu && user) {
                  router.push(`/${user.username}`);
                } else {
                  router.back();
                }
              }}
              aria-label={t.more.back}
              className="w-8 h-8 -ml-1.5 flex items-center justify-center text-[var(--ig-primary-text)] active:opacity-60"
            >
              <SettingsBackChevronIcon size={24} />
            </button>
            <h1 className="text-[17px] leading-[24px] font-semibold text-[var(--ig-primary-text)] truncate max-w-[70%]">
              {mobilePageTitle}
            </h1>
            <span className="w-8" aria-hidden="true" />
          </div>

          {isMobileSettingsMenu ? (
            <div className="lg:hidden px-3 pt-3 pb-12">
              <div className="w-full h-[42px] rounded-[25px] bg-[var(--ig-secondary-bg)] px-4 flex items-center gap-2.5 mb-5">
                <SearchIcon size={16} className="text-[var(--ig-secondary-text)] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.settings.searchPlaceholder}
                  aria-label={t.settings.searchPlaceholder}
                  className="w-full bg-transparent text-[15px] text-[var(--ig-primary-text)] placeholder:text-[var(--ig-secondary-text)] outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-xs text-[var(--ig-secondary-text)] shrink-0"
                    aria-label="Clear"
                  >
                    ✕
                  </button>
                )}
              </div>

              <nav className="space-y-6">
                {mobileSections.length === 0 ? (
                  <div className="px-3 py-8 text-center text-sm text-[var(--ig-secondary-text)]">
                    {t.settings.noSearchMatch}
                  </div>
                ) : (
                  mobileSections.map((sec) => (
                    <div key={sec.id}>
                      <h2 className="text-[13px] font-semibold text-[var(--ig-secondary-text)] px-3 mb-2">
                        {sec.title}
                      </h2>
                      <div className="space-y-0.5">{sec.items.map(renderMobileItem)}</div>
                    </div>
                  ))
                )}

                <div className="pt-2 border-t border-[var(--ig-separator)] px-3">
                  <button
                    type="button"
                    onClick={() => setSwitcherOpen(true)}
                    className="flex items-center w-full h-[46px] text-[15px] text-[var(--ig-link-text)] font-medium"
                  >
                    {t.more.switchAccounts}
                  </button>
                </div>
              </nav>
            </div>
          ) : (
            <div className="w-full max-w-[706px] mx-auto px-3 md:px-12 pt-5 lg:pt-11 pb-10">
              {children}
            </div>
          )}
        </div>

        <div className="hidden lg:block">
          <SettingsFooter />
        </div>
      </div>

      {/* Report a Problem Modal (persists to MySQL settingsJson.supportTickets) */}
      {reportOpen && (
        <div
          className="fixed inset-0 z-50 bg-[var(--ig-overlay)] flex items-center justify-center p-4"
          onClick={() => setReportOpen(false)}
        >
          <div
            className="w-full max-w-[420px] rounded-[16px] bg-[var(--ig-menu-bg)] border border-[var(--ig-subtle-border)] overflow-hidden"
            style={{ boxShadow: "var(--ig-shadow)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-[46px] px-4 border-b border-[var(--ig-elevated-separator)] flex items-center justify-between">
              <span className="w-6" />
              <h3 className="text-[16px] font-semibold">{t.settings.generic.reportModalTitle}</h3>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                aria-label={t.feed.cancel}
                className="p-1 text-[var(--ig-primary-text)] hover:opacity-70"
              >
                <CloseIcon size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmitReport} className="p-5 space-y-4">
              {reportDone ? (
                <div className="py-4 text-center space-y-4">
                  <p className="text-[14px] text-emerald-500 font-medium">
                    {t.settings.generic.reportSuccess}
                  </p>
                  <button
                    type="button"
                    onClick={() => setReportOpen(false)}
                    className="px-6 h-[38px] rounded-[10px] bg-[var(--ig-primary-button)] text-white text-[14px] font-semibold"
                  >
                    {t.settings.edit.done}
                  </button>
                </div>
              ) : (
                <>
                  <textarea
                    rows={4}
                    required
                    value={reportText}
                    onChange={(e) => setReportText(e.target.value)}
                    placeholder={t.settings.generic.reportPlaceholder}
                    className="w-full p-3.5 rounded-[12px] border border-[var(--ig-separator)] bg-transparent text-[14px] outline-none focus:border-[var(--ig-primary-text)] resize-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setReportOpen(false)}
                      className="px-4 h-[38px] rounded-[10px] bg-[var(--ig-secondary-button)] text-[14px] font-semibold"
                    >
                      {t.feed.cancel}
                    </button>
                    <button
                      type="submit"
                      disabled={reportSending || !reportText.trim()}
                      className="px-5 h-[38px] rounded-[10px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] disabled:opacity-40 text-white text-[14px] font-semibold"
                    >
                      {t.settings.generic.reportSubmit}
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}

      <AccountSwitcherModal
        open={switcherOpen}
        onClose={() => setSwitcherOpen(false)}
      />
    </div>
  );
}
