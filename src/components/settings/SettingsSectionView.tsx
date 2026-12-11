"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { IgSwitch } from "./IgSwitch";
import { UserAvatar } from "@/components/common/UserAvatar";
import {
  MetaInfinityIcon,
  SettingsCheckIcon,
} from "@/components/icons/SettingsIcons";
import type { UserSettingsData } from "@/types/instagram";

interface SectionProps {
  sectionKey: string;
}

export function SettingsSectionView({ sectionKey }: SectionProps) {
  const router = useRouter();
  const { user, authLoading, theme, setTheme, t, refreshMe } = useApp();
  const [settings, setSettings] = useState<UserSettingsData>({});
  const [fullName, setFullName] = useState("");
  const [customWords, setCustomWords] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      const s = (user.settingsJson || {}) as UserSettingsData;
      setSettings(s);
      setFullName(user.fullName || "");
      setCustomWords(String(s.customHiddenWords || ""));
    }
  }, [user, authLoading, router]);

  const patchSettings = async (patch: Partial<UserSettingsData>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    setSaving(true);
    try {
      await fetch("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settingsJson: patch }),
      });
      await refreshMe();
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 1800);
    } finally {
      setSaving(false);
    }
  };

  const saveFullName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    setSaving(true);
    try {
      await fetch("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: fullName.trim() }),
      });
      await refreshMe();
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 1800);
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  const m = t.settings.menu;
  const g = t.settings.generic;

  const renderRadioCard = (
    title: string,
    field: keyof UserSettingsData,
    options: Array<{ value: string; label: string }>,
    defaultValue: string
  ) => {
    const current = String(settings[field] ?? defaultValue);
    return (
      <div className="rounded-[20px] border border-[var(--ig-separator)] p-5 space-y-3">
        <div className="text-[16px] font-semibold text-[var(--ig-primary-text)]">
          {title}
        </div>
        <div className="space-y-1">
          {options.map((opt) => {
            const checked = current === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => patchSettings({ [field]: opt.value })}
                className="flex items-center justify-between w-full py-2.5 px-2 rounded-[10px] hover:bg-[var(--ig-hover-bg)] text-[15px] text-[var(--ig-primary-text)] cursor-pointer transition-colors"
              >
                <span>{opt.label}</span>
                <span
                  className={`w-[22px] h-[22px] rounded-full flex items-center justify-center ${
                    checked
                      ? "bg-[var(--ig-primary-text)] text-[var(--ig-primary-bg)]"
                      : "border border-[var(--ig-secondary-text)]/60"
                  }`}
                >
                  {checked && <SettingsCheckIcon size={13} />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderToggleCard = (
    label: string,
    desc: string,
    field: keyof UserSettingsData,
    defaultValue = true
  ) => (
    <div className="flex items-center justify-between gap-4 px-5 py-4 rounded-[20px] border border-[var(--ig-separator)]">
      <div className="min-w-0">
        <div className="text-[15px] text-[var(--ig-primary-text)]">{label}</div>
        {desc && (
          <p className="text-[12px] text-[var(--ig-secondary-text)] mt-1 leading-[16px]">
            {desc}
          </p>
        )}
      </div>
      <IgSwitch
        checked={Boolean(settings[field] ?? defaultValue)}
        disabled={saving}
        onChange={(v) => patchSettings({ [field]: v })}
        ariaLabel={label}
      />
    </div>
  );

  // Meta Accounts Center (Full Name, Account Info, Appearance)
  if (sectionKey === "meta_accounts") {
    return (
      <div className="w-full max-w-[610px] space-y-6">
        <div className="hidden lg:flex items-center gap-3">
          <MetaInfinityIcon size={28} />
          <h2 className="text-[21px] font-bold leading-[25px]">
            {m.metaAccounts}
          </h2>
        </div>
        <p className="text-[14px] text-[var(--ig-secondary-text)]">
          {m.metaAccountsSubtitle}
        </p>

        <div className="flex items-center gap-4 p-4 rounded-[20px] bg-[var(--ig-settings-card-bg)]">
          <UserAvatar src={user.avatarUrl} alt={user.username} size={56} />
          <div className="min-w-0">
            <div className="font-bold text-[16px] truncate">{user.fullName}</div>
            <div className="text-[13px] text-[var(--ig-secondary-text)] truncate">
              @{user.username} · {user.email}
            </div>
          </div>
        </div>

        <form onSubmit={saveFullName} className="rounded-[20px] border border-[var(--ig-separator)] p-5 space-y-4">
          <div className="text-[16px] font-semibold">{t.editProfile.fullName}</div>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full h-[46px] px-4 rounded-[12px] border border-[var(--ig-separator)] bg-transparent text-[15px] outline-none focus:border-[var(--ig-primary-text)]"
          />
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-emerald-400">
              {savedNotice ? t.editProfile.savedNotice : ""}
            </span>
            <button
              type="submit"
              disabled={saving}
              className="px-6 h-[38px] rounded-[10px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white text-[14px] font-semibold cursor-pointer"
            >
              {t.editProfile.submit}
            </button>
          </div>
        </form>

        <div className="flex items-center justify-between p-5 rounded-[20px] border border-[var(--ig-separator)]">
          <div>
            <div className="text-[15px] font-semibold">{t.editProfile.appearance}</div>
            <div className="text-[12px] text-[var(--ig-secondary-text)] mt-0.5">
              {t.editProfile.appearanceDesc}
            </div>
          </div>
          <div className="flex gap-2">
            {(["dark", "light"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setTheme(mode)}
                className={`px-4 h-[34px] rounded-[8px] text-[13px] font-semibold cursor-pointer ${
                  theme === mode
                    ? "bg-[var(--ig-primary-button)] text-white"
                    : "bg-[var(--ig-secondary-button)] text-[var(--ig-primary-text)]"
                }`}
              >
                {mode === "dark" ? t.more.dark : t.more.light}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Messages and Story Replies
  if (sectionKey === "messages_and_story_replies") {
    return (
      <div className="w-full max-w-[610px] space-y-6">
        <h2 className="text-[21px] font-bold">{m.messagesAndStoryReplies}</h2>
        {renderRadioCard(
          g.whoCanMessage,
          "allowMessagesFrom",
          [
            { value: "everyone", label: g.everyone },
            { value: "followers", label: g.peopleYouFollow },
            { value: "none", label: g.noOne },
          ],
          "everyone"
        )}
        {renderRadioCard(
          g.whoCanReplyStories,
          "allowStoryRepliesFrom",
          [
            { value: "everyone", label: g.everyone },
            { value: "followers", label: g.peopleYouFollow },
            { value: "none", label: g.noOne },
          ],
          "everyone"
        )}
      </div>
    );
  }

  // Tags & Mentions
  if (sectionKey === "tags_and_mentions") {
    return (
      <div className="w-full max-w-[610px] space-y-6">
        <h2 className="text-[21px] font-bold">{m.tagsAndMentions}</h2>
        {renderRadioCard(
          g.whoCanTag,
          "allowTagsFrom",
          [
            { value: "everyone", label: g.everyone },
            { value: "following", label: g.peopleYouFollow },
            { value: "none", label: g.noOne },
          ],
          "everyone"
        )}
        {renderRadioCard(
          g.whoCanMention,
          "allowMentionsFrom",
          [
            { value: "everyone", label: g.everyone },
            { value: "following", label: g.peopleYouFollow },
            { value: "none", label: g.noOne },
          ],
          "everyone"
        )}
      </div>
    );
  }

  // Comments
  if (sectionKey === "comments") {
    return (
      <div className="w-full max-w-[610px] space-y-6">
        <h2 className="text-[21px] font-bold">{m.comments}</h2>
        {renderRadioCard(
          g.allowCommentsFrom,
          "allowCommentsFrom",
          [
            { value: "everyone", label: g.everyone },
            { value: "following", label: g.peopleYouFollow },
            { value: "followers", label: g.yourFollowers },
            { value: "none", label: g.noOne },
          ],
          "everyone"
        )}
      </div>
    );
  }

  // Sharing and Reuse
  if (sectionKey === "sharing_and_reuse") {
    return (
      <div className="w-full max-w-[610px] space-y-5">
        <h2 className="text-[21px] font-bold">{m.sharing}</h2>
        {renderToggleCard(g.allowStorySharing, g.allowStorySharingDesc, "allowStorySharing", true)}
        {renderToggleCard(g.allowPostResharing, g.allowPostResharingDesc, "allowPostResharing", true)}
      </div>
    );
  }

  // Hidden Words
  if (sectionKey === "hidden_words") {
    return (
      <div className="w-full max-w-[610px] space-y-5">
        <h2 className="text-[21px] font-bold">{m.hiddenWords}</h2>
        {renderToggleCard(
          g.hideOffensiveComments,
          g.hideOffensiveCommentsDesc,
          "hideOffensiveComments",
          true
        )}
        <div className="rounded-[20px] border border-[var(--ig-separator)] p-5 space-y-3">
          <div className="text-[15px] font-semibold">{g.customHiddenWords}</div>
          <textarea
            rows={3}
            value={customWords}
            onChange={(e) => setCustomWords(e.target.value)}
            placeholder={g.customHiddenWordsPlaceholder}
            className="w-full p-3 rounded-[12px] border border-[var(--ig-separator)] bg-transparent text-[14px] outline-none focus:border-[var(--ig-primary-text)] resize-none"
          />
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-emerald-400">
              {savedNotice ? t.editProfile.savedNotice : ""}
            </span>
            <button
              type="button"
              onClick={() => patchSettings({ customHiddenWords: customWords })}
              className="px-5 h-[36px] rounded-[10px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white text-[13px] font-semibold cursor-pointer"
            >
              {t.editProfile.submit}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Content Preferences
  if (sectionKey === "content_preferences") {
    return (
      <div className="w-full max-w-[610px] space-y-6">
        <h2 className="text-[21px] font-bold">{m.contentPreferences}</h2>
        {renderRadioCard(
          g.sensitiveContentTitle,
          "sensitiveContentLevel",
          [
            { value: "more", label: g.sensitiveMore },
            { value: "standard", label: g.sensitiveStandard },
            { value: "less", label: g.sensitiveLess },
          ],
          "standard"
        )}
      </div>
    );
  }

  // Archiving and Downloading
  if (sectionKey === "archiving_and_downloading") {
    return (
      <div className="w-full max-w-[610px] space-y-5">
        <h2 className="text-[21px] font-bold">{m.archivingAndDownloading}</h2>
        {renderToggleCard(g.saveStoryArchive, g.saveStoryArchiveDesc, "saveStoryToArchive", true)}
        {renderToggleCard(g.saveLiveArchive, g.saveLiveArchiveDesc, "saveLiveToArchive", false)}
        {renderToggleCard(g.allowDownloads, g.allowDownloadsDesc, "allowDownloads", true)}
      </div>
    );
  }

  // Accessibility
  if (sectionKey === "accessibility") {
    return (
      <div className="w-full max-w-[610px] space-y-5">
        <h2 className="text-[21px] font-bold">{m.accessibility}</h2>
        {renderToggleCard(g.alwaysShowCaptions, g.alwaysShowCaptionsDesc, "alwaysShowCaptions", false)}
        {renderToggleCard(g.reduceMotion, g.reduceMotionDesc, "reduceMotion", false)}
      </div>
    );
  }

  // Account Type and Tools
  if (sectionKey === "account_type_and_tools") {
    return (
      <div className="w-full max-w-[610px] space-y-6">
        <h2 className="text-[21px] font-bold">{m.accountTypeAndTools}</h2>
        {renderRadioCard(
          g.accountTypeTitle,
          "accountType",
          [
            { value: "personal", label: g.accountPersonal },
            { value: "creator", label: g.accountCreator },
            { value: "business", label: g.accountBusiness },
          ],
          "personal"
        )}
      </div>
    );
  }

  // Account Status
  if (sectionKey === "account_status") {
    return (
      <div className="w-full max-w-[610px] space-y-6">
        <h2 className="text-[21px] font-bold">{m.accountStatus}</h2>
        <div className="flex items-center gap-4 p-4 rounded-[20px] bg-[var(--ig-settings-card-bg)]">
          <UserAvatar src={user.avatarUrl} alt={user.username} size={52} />
          <div>
            <div className="font-bold text-[16px]">{user.username}</div>
            <div className="text-[13px] text-emerald-400 mt-0.5">{g.statusGood}</div>
          </div>
        </div>
        <div className="rounded-[20px] border border-[var(--ig-separator)] divide-y divide-[var(--ig-separator)]/40">
          {[g.statusItem1, g.statusItem2, g.statusItem3].map((item) => (
            <div key={item} className="flex items-center justify-between px-5 py-4 text-[14px]">
              <span>{item}</span>
              <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <SettingsCheckIcon size={13} />
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Fallback for all remaining info/policy sections (hide_story_and_live, restricted_accounts, muted_accounts, subscriptions, website_permissions, supervision, meta_verified, help, privacy_center)
  const titleMap: Record<string, string> = {
    hide_story_and_live: m.storyLiveLocation,
    restricted_accounts: m.restricted,
    muted_accounts: m.mutedAccounts,
    subscriptions: m.subscriptions,
    website_permissions: m.websitePermissions,
    supervision: m.supervision,
    meta_verified: m.metaVerified,
    help: m.help,
    privacy_center: m.privacyCenter,
  };

  return (
    <div className="w-full max-w-[610px] space-y-6">
      <h2 className="hidden lg:block text-[21px] font-bold leading-[25px]">
        {titleMap[sectionKey] || m.editProfile}
      </h2>
      <div className="rounded-[20px] border border-[var(--ig-separator)] p-6 space-y-3">
        <p className="text-[14px] leading-[20px] text-[var(--ig-secondary-text)]">
          {g.sectionPlaceholderDesc}
        </p>
        <div className="pt-2">
          <Link
            href="/accounts/edit"
            className="inline-flex items-center px-4 h-[36px] rounded-[10px] bg-[var(--ig-secondary-button)] hover:bg-[var(--ig-secondary-button-hover)] text-[13px] font-semibold text-[var(--ig-primary-text)]"
          >
            {m.editProfile}
          </Link>
        </div>
      </div>
    </div>
  );
}
