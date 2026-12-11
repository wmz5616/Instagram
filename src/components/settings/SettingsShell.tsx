"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { SearchIcon, MoreMenuIcon, MoonIcon, SunIcon } from "@/components/icons/InstagramIcons";
import { AccountSwitcherModal } from "@/components/common/AccountSwitcherModal";
import {
  MetaInfinityIcon,
  SettingsEditProfileIcon,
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
  SettingsHelpIcon,
  SettingsPrivacyCenterIcon,
  SettingsExternalArrowIcon,
  SettingsBackChevronIcon,
} from "@/components/icons/SettingsIcons";
import { SettingsFooter } from "./SettingsFooter";

interface SettingsMenuItem {
  id: string;
  href: string;
  aliases?: string[];
  label: string;
  subtitle?: string;
  icon: React.ReactNode;
  externalBadge?: boolean;
}

interface SettingsMenuSection {
  id: string;
  title: string;
  items: SettingsMenuItem[];
}

export function SettingsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme, logout, t } = useApp();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);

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
        ],
      },
    ];
  }, [t]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredSections = useMemo(() => {
    if (!normalizedQuery) return sections;
    return sections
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
  }, [sections, normalizedQuery]);

  const isItemActive = (item: SettingsMenuItem) => {
    const clean = pathname.replace(/\/+$/, "");
    if (clean === item.href) return true;
    if (item.aliases?.some((a) => clean === a)) return true;
    return false;
  };

  const activeItem = useMemo(() => {
    for (const sec of sections) {
      for (const item of sec.items) {
        if (isItemActive(item)) return item;
      }
    }
    return null;
  }, [sections, pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const mobilePageTitle = activeItem?.label || t.settings.title;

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

        {/* 9 Sections, 27 Menu Items */}
        <nav aria-label={t.settings.title} className="space-y-6 pb-8">
          {filteredSections.length === 0 ? (
            <div className="px-4 py-6 text-sm text-[var(--ig-secondary-text)]">
              {t.settings.noSearchMatch}
            </div>
          ) : (
            filteredSections.map((sec) => (
              <div key={sec.id}>
                <h2 className="text-[13px] font-semibold leading-[16px] text-[var(--ig-secondary-text)] px-4 mb-2.5">
                  {sec.title}
                </h2>
                <div className="space-y-0.5">
                  {sec.items.map((item) => {
                    const active = isItemActive(item);
                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        className={`flex items-center justify-between w-full px-4 rounded-[8px] transition-colors ${
                          item.subtitle ? "py-3 items-start" : "h-[48px]"
                        } ${
                          active
                            ? "bg-[var(--ig-hover-bg)]"
                            : "hover:bg-[var(--ig-hover-bg)]"
                        }`}
                      >
                        <div className={`flex ${item.subtitle ? "items-start" : "items-center"} gap-3 min-w-0`}>
                          <span className="shrink-0 text-[var(--ig-primary-text)] mt-0.5">
                            {item.icon}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[15px] leading-[19px] font-normal text-[var(--ig-primary-text)] truncate">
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
                      </Link>
                    );
                  })}
                </div>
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
          {/* Official 44px Mobile Settings Top Bar (< | centered page title | menu drawer) */}
          <div className="lg:hidden sticky top-0 z-20 h-[44px] px-4 bg-[var(--ig-primary-bg)] flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                if (mobileMenuOpen) setMobileMenuOpen(false);
                else router.back();
              }}
              aria-label={t.more.back}
              className="w-8 h-8 -ml-1.5 flex items-center justify-center text-[var(--ig-primary-text)] active:opacity-60"
            >
              <SettingsBackChevronIcon size={24} />
            </button>
            <h1 className="text-[17px] font-semibold text-[var(--ig-primary-text)] truncate max-w-[65%]">
              {mobileMenuOpen ? t.settings.title : mobilePageTitle}
            </h1>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label={t.settings.title}
              className="w-8 h-8 flex items-center justify-center text-[var(--ig-primary-text)] active:opacity-60"
            >
              <MoreMenuIcon size={22} />
            </button>
          </div>

          {mobileMenuOpen ? (
            <div className="lg:hidden px-4 pt-3 pb-10">
              <div className="w-full h-[44px] rounded-[25px] bg-[var(--ig-secondary-bg)] px-4 flex items-center gap-2.5 mb-5">
                <SearchIcon size={16} className="text-[var(--ig-secondary-text)] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.settings.searchPlaceholder}
                  className="w-full bg-transparent text-[15px] text-[var(--ig-primary-text)] placeholder:text-[var(--ig-secondary-text)] outline-none"
                />
              </div>
              <nav className="space-y-6">
                {filteredSections.map((sec) => (
                  <div key={sec.id}>
                    <h2 className="text-[13px] font-semibold text-[var(--ig-secondary-text)] px-2 mb-2">
                      {sec.title}
                    </h2>
                    <div className="space-y-0.5">
                      {sec.items.map((item) => {
                        const active = isItemActive(item);
                        return (
                          <Link
                            key={item.id}
                            href={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`flex items-center justify-between w-full px-3 rounded-[8px] ${
                              item.subtitle ? "py-3 items-start" : "h-[48px]"
                            } ${active ? "bg-[var(--ig-hover-bg)]" : ""}`}
                          >
                            <div className={`flex ${item.subtitle ? "items-start" : "items-center"} gap-3 min-w-0`}>
                              <span className="shrink-0 mt-0.5">{item.icon}</span>
                              <div className="min-w-0">
                                <div className="text-[15px] truncate">{item.label}</div>
                                {item.subtitle && (
                                  <div className="text-[12px] text-[var(--ig-secondary-text)] mt-0.5">
                                    {item.subtitle}
                                  </div>
                                )}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* Mobile Appearance, Account Switcher & Logout Controls */}
                <div className="pt-2 border-t border-[var(--ig-separator)] space-y-1">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="flex items-center justify-between w-full h-[48px] px-3 rounded-[8px] hover:bg-[var(--ig-hover-bg)] text-[15px]"
                  >
                    <span className="flex items-center gap-3">
                      {theme === "dark" ? <MoonIcon size={22} /> : <SunIcon size={22} />}
                      <span>{t.more.switchAppearance}</span>
                    </span>
                    <span className="text-xs text-[var(--ig-secondary-text)]">
                      {theme === "dark" ? t.more.dark : t.more.light}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSwitcherOpen(true)}
                    className="flex items-center w-full h-[48px] px-3 rounded-[8px] hover:bg-[var(--ig-hover-bg)] text-[15px] text-[var(--ig-link-text)] font-medium"
                  >
                    {t.more.switchAccounts}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="flex items-center w-full h-[48px] px-3 rounded-[8px] hover:bg-[var(--ig-hover-bg)] text-[15px] text-[var(--ig-destructive)] font-medium"
                  >
                    {t.more.logout}
                  </button>
                </div>
              </nav>
            </div>
          ) : (
            <div className="w-full max-w-[706px] mx-auto px-4 md:px-12 pt-4 lg:pt-11 pb-10">
              {children}
            </div>
          )}
        </div>

        <SettingsFooter />
      </div>

      <AccountSwitcherModal
        open={switcherOpen}
        onClose={() => setSwitcherOpen(false)}
      />
    </div>
  );
}
