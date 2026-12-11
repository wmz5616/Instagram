"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { IgSwitch } from "./IgSwitch";
import { UserAvatar } from "@/components/common/UserAvatar";
import {
  MetaInfinityIcon,
  SettingsCheckIcon,
} from "@/components/icons/SettingsIcons";
import { YourActivityView } from "./YourActivityView";
import {
  HideStoryAndLiveView,
  RestrictedAccountsView,
  MutedAccountsView,
} from "./SettingsPeopleViews";
import {
  HiddenWordsView,
  SwitchAppearanceView,
  WebsitePermissionsView,
  SubscriptionsView,
  SupervisionView,
  MetaVerifiedView,
  QrCodeView,
  HelpSectionView,
  PrivacyCenterView,
  MoreInfoView,
} from "./SettingsExtendedViews";
import type { UserSettingsData } from "@/types/instagram";

interface SectionProps {
  sectionKey: string;
}

export function SettingsSectionView({ sectionKey }: SectionProps) {
  const router = useRouter();
  const { user, authLoading, theme, setTheme, t, refreshMe } = useApp();
  const [settings, setSettings] = useState<UserSettingsData>({});
  const [fullName, setFullName] = useState("");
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
                  className={`w-[24px] h-[24px] rounded-full flex items-center justify-center ${
                    checked
                      ? "bg-[var(--ig-primary-text)] text-[var(--ig-primary-bg)]"
                      : "border border-[var(--ig-secondary-text)]/55"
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
          <p className="text-[13px] text-[var(--ig-secondary-text)] mt-1 leading-[17px]">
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

  // 1. Meta Accounts Center
  if (sectionKey === "meta_accounts") {
    return (
      <div className="w-full max-w-[610px] space-y-6">
        <div className="hidden lg:flex items-center gap-3">
          <MetaInfinityIcon size={28} />
          <h2 className="text-[21px] font-bold leading-[25px]">{m.metaAccounts}</h2>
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
            <span className="text-[12px] text-emerald-500">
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
            <div className="text-[13px] text-[var(--ig-secondary-text)] mt-0.5">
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

  // 2. Your Activity
  if (sectionKey === "your_activity") {
    return (
      <YourActivityView
        onPatchSettings={patchSettings}
        lastDataExportAt={settings.lastDataExportAt}
      />
    );
  }

  // 3. Hide Story, Live & Location
  if (sectionKey === "hide_story_and_live") {
    return (
      <HideStoryAndLiveView
        settings={settings}
        saving={saving}
        onPatch={patchSettings}
      />
    );
  }

  // 4. Messages & Story Replies
  if (sectionKey === "messages_and_story_replies") {
    return (
      <div className="w-full max-w-[610px] space-y-6">
        <h2 className="hidden lg:block text-[21px] font-bold">{m.messagesAndStoryReplies}</h2>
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

  // 5. Tags & Mentions
  if (sectionKey === "tags_and_mentions") {
    return (
      <div className="w-full max-w-[610px] space-y-6">
        <h2 className="hidden lg:block text-[21px] font-bold">{m.tagsAndMentions}</h2>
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

  // 6. Comments
  if (sectionKey === "comments") {
    return (
      <div className="w-full max-w-[610px] space-y-6">
        <h2 className="hidden lg:block text-[21px] font-bold">{m.comments}</h2>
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

  // 7. Sharing & Reuse
  if (sectionKey === "sharing_and_reuse") {
    return (
      <div className="w-full max-w-[610px] space-y-5">
        <h2 className="hidden lg:block text-[21px] font-bold">{m.sharing}</h2>
        {renderToggleCard(g.allowStorySharing, g.allowStorySharingDesc, "allowStorySharing", true)}
        {renderToggleCard(g.allowPostResharing, g.allowPostResharingDesc, "allowPostResharing", true)}
      </div>
    );
  }

  // 8. Restricted Accounts
  if (sectionKey === "restricted_accounts") {
    return <RestrictedAccountsView settings={settings} onPatch={patchSettings} />;
  }

  // 9. Hidden Words (Official 2-Section Layout)
  if (sectionKey === "hidden_words") {
    return (
      <HiddenWordsView
        settings={settings}
        saving={saving}
        onPatch={patchSettings}
      />
    );
  }

  // 10. Muted Accounts
  if (sectionKey === "muted_accounts") {
    return (
      <MutedAccountsView
        settings={settings}
        saving={saving}
        onPatch={patchSettings}
      />
    );
  }

  // 11. Content Preferences
  if (sectionKey === "content_preferences") {
    return (
      <div className="w-full max-w-[610px] space-y-6">
        <h2 className="hidden lg:block text-[21px] font-bold">{m.contentPreferences}</h2>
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

  // 12. Subscriptions
  if (sectionKey === "subscriptions") {
    return (
      <SubscriptionsView
        settings={settings}
        saving={saving}
        onPatch={patchSettings}
      />
    );
  }

  // 13. Archiving and Downloading
  if (sectionKey === "archiving_and_downloading") {
    return (
      <div className="w-full max-w-[610px] space-y-5">
        <h2 className="hidden lg:block text-[21px] font-bold">{m.archivingAndDownloading}</h2>
        {renderToggleCard(g.saveStoryArchive, g.saveStoryArchiveDesc, "saveStoryToArchive", true)}
        {renderToggleCard(g.saveLiveArchive, g.saveLiveArchiveDesc, "saveLiveToArchive", false)}
        {renderToggleCard(g.allowDownloads, g.allowDownloadsDesc, "allowDownloads", true)}
      </div>
    );
  }

  // 14. Accessibility
  if (sectionKey === "accessibility") {
    return (
      <div className="w-full max-w-[610px] space-y-5">
        <h2 className="hidden lg:block text-[21px] font-bold">{m.accessibility}</h2>
        {renderToggleCard(g.alwaysShowCaptions, g.alwaysShowCaptionsDesc, "alwaysShowCaptions", false)}
        {renderToggleCard(g.reduceMotion, g.reduceMotionDesc, "reduceMotion", false)}
      </div>
    );
  }

  // 15. Switch Appearance
  if (sectionKey === "switch_appearance") {
    return <SwitchAppearanceView />;
  }

  // 16. Website Permissions
  if (sectionKey === "website_permissions") {
    return (
      <WebsitePermissionsView
        settings={settings}
        saving={saving}
        onPatch={patchSettings}
      />
    );
  }

  // 17. Family Center / Supervision
  if (sectionKey === "supervision") {
    return (
      <SupervisionView
        settings={settings}
        saving={saving}
        onPatch={patchSettings}
      />
    );
  }

  // 18. Account Type and Tools
  if (sectionKey === "account_type_and_tools") {
    return (
      <div className="w-full max-w-[610px] space-y-6">
        <h2 className="hidden lg:block text-[21px] font-bold">{m.accountTypeAndTools}</h2>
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

  // 19. Meta Verified
  if (sectionKey === "meta_verified") {
    return <MetaVerifiedView />;
  }

  // 20. QR Code
  if (sectionKey === "qr") {
    return <QrCodeView settings={settings} onPatch={patchSettings} />;
  }

  // 21. Help (Exact 6 Official Rows)
  if (sectionKey === "help") {
    return <HelpSectionView settings={settings} onPatch={patchSettings} />;
  }

  // 22. Privacy Center
  if (sectionKey === "privacy_center") {
    return (
      <PrivacyCenterView
        settings={settings}
        saving={saving}
        onPatch={patchSettings}
      />
    );
  }

  // 23. Account Status
  if (sectionKey === "account_status") {
    return (
      <div className="w-full max-w-[610px] space-y-6">
        <h2 className="hidden lg:block text-[21px] font-bold">{m.accountStatus}</h2>
        <div className="flex items-center gap-4 p-4 rounded-[20px] bg-[var(--ig-settings-card-bg)]">
          <UserAvatar src={user.avatarUrl} alt={user.username} size={52} />
          <div>
            <div className="font-bold text-[16px]">{user.username}</div>
            <div className="text-[13px] text-emerald-500 mt-0.5">{g.statusGood}</div>
          </div>
        </div>
        <div className="rounded-[20px] border border-[var(--ig-separator)] divide-y divide-[var(--ig-separator)]/40">
          {[g.statusItem1, g.statusItem2, g.statusItem3].map((item) => (
            <div key={item} className="flex items-center justify-between px-5 py-4 text-[14px]">
              <span>{item}</span>
              <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center">
                <SettingsCheckIcon size={13} />
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 24. More Info
  return <MoreInfoView />;
}
