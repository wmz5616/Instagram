"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { UserAvatar } from "@/components/common/UserAvatar";
import { IgSwitch } from "./IgSwitch";
import { SearchIcon, VerifiedBadgeIcon } from "@/components/icons/InstagramIcons";
import {
  SettingsBackChevronIcon,
  SettingsCheckIcon,
  SettingsRightChevronIcon,
} from "@/components/icons/SettingsIcons";
import type { UserSettingsData } from "@/types/instagram";

interface DirectoryUser {
  id: string;
  username: string;
  fullName: string;
  avatarUrl: string;
  isVerified: boolean;
}

function useUserDirectory(query: string) {
  const [users, setUsers] = useState<DirectoryUser[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/users/close-friends?q=${encodeURIComponent(q)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => load(query), 140);
    return () => clearTimeout(timer);
  }, [query, load]);

  return { users, loading };
}

/* -------------------------------------------------------------------------- */
/* 1. Hide Story, Live & Location (快拍、直播和位置)                            */
/* -------------------------------------------------------------------------- */
export function HideStoryAndLiveView({
  settings,
  saving,
  onPatch,
}: {
  settings: UserSettingsData;
  saving: boolean;
  onPatch: (patch: Partial<UserSettingsData>) => Promise<void>;
}) {
  const { t } = useApp();
  const g = t.settings.generic;
  const m = t.settings.menu;
  const [pickingPeople, setPickingPeople] = useState(false);
  const [query, setQuery] = useState("");
  const { users, loading } = useUserDirectory(query);

  const hiddenIds: string[] = Array.isArray(settings.hiddenStoryUserIds)
    ? settings.hiddenStoryUserIds
    : [];

  const toggleUser = (id: string) => {
    const next = hiddenIds.includes(id)
      ? hiddenIds.filter((x) => x !== id)
      : [...hiddenIds, id];
    onPatch({ hiddenStoryUserIds: next });
  };

  if (pickingPeople) {
    return (
      <div className="w-full max-w-[610px]">
        <div className="flex items-center gap-3 mb-5">
          <button
            type="button"
            onClick={() => setPickingPeople(false)}
            aria-label={t.more.back}
            className="p-1 -ml-1.5 rounded-full hover:bg-[var(--ig-hover-bg)] cursor-pointer"
          >
            <SettingsBackChevronIcon size={22} />
          </button>
          <h2 className="text-[20px] font-bold">{g.hideStoryFromTitle}</h2>
        </div>

        <div className="flex items-center gap-2.5 h-[40px] px-3.5 rounded-[10px] bg-[var(--ig-settings-card-bg)] mb-5">
          <SearchIcon size={16} className="text-[var(--ig-secondary-text)] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.settings.searchPlaceholder}
            className="w-full bg-transparent text-[14px] outline-none placeholder:text-[var(--ig-secondary-text)]"
          />
        </div>

        <div className="space-y-1">
          {loading ? (
            [1, 2, 3].map((i) => <div key={i} className="h-14 rounded-xl ig-skeleton" />)
          ) : users.length === 0 ? (
            <div className="py-10 text-center text-[14px] text-[var(--ig-secondary-text)]">
              {t.settings.noSearchMatch}
            </div>
          ) : (
            users.map((u) => {
              const checked = hiddenIds.includes(u.id);
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => toggleUser(u.id)}
                  className="flex items-center justify-between w-full py-2.5 px-2 rounded-[10px] hover:bg-[var(--ig-hover-bg)] text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar src={u.avatarUrl} alt={u.username} size={44} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 text-[14px] font-semibold truncate">
                        <span className="truncate">{u.username}</span>
                        {u.isVerified && <VerifiedBadgeIcon size={12} />}
                      </div>
                      <div className="text-[13px] text-[var(--ig-secondary-text)] truncate">
                        {u.fullName}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`w-[24px] h-[24px] rounded-full shrink-0 flex items-center justify-center transition-colors ${
                      checked
                        ? "bg-[#4A5DF9] text-white border border-transparent"
                        : "border border-[var(--ig-secondary-text)]/55"
                    }`}
                  >
                    {checked && <SettingsCheckIcon size={13} />}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[610px] space-y-5">
      <h2 className="hidden lg:block text-[21px] font-bold leading-[25px]">{m.storyLiveLocation}</h2>

      <div className="rounded-[20px] border border-[var(--ig-separator)] overflow-hidden">
        <button
          type="button"
          onClick={() => setPickingPeople(true)}
          className="flex items-center justify-between gap-4 w-full px-5 py-4 hover:bg-[var(--ig-hover-bg)] text-left transition-colors cursor-pointer"
        >
          <div className="min-w-0">
            <div className="text-[15px] font-medium text-[var(--ig-primary-text)]">
              {g.hideStoryRow}
            </div>
            <p className="text-[13px] text-[var(--ig-secondary-text)] mt-0.5 leading-[17px]">
              {g.hideStoryRowDesc}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[13px] text-[var(--ig-secondary-text)]">
              {g.hideStoryPeopleCount.replace("{count}", String(hiddenIds.length))}
            </span>
            <SettingsRightChevronIcon size={16} className="text-[var(--ig-secondary-text)]" />
          </div>
        </button>
      </div>

      <div className="flex items-center justify-between gap-4 px-5 py-4 rounded-[20px] border border-[var(--ig-separator)]">
        <div className="min-w-0">
          <div className="text-[15px] text-[var(--ig-primary-text)]">{g.locationSharing}</div>
          <p className="text-[13px] text-[var(--ig-secondary-text)] mt-0.5 leading-[17px]">
            {g.locationSharingDesc}
          </p>
        </div>
        <IgSwitch
          checked={Boolean(settings.shareLocation ?? true)}
          disabled={saving}
          onChange={(v) => onPatch({ shareLocation: v })}
          ariaLabel={g.locationSharing}
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Restricted Accounts (受限)                                               */
/* -------------------------------------------------------------------------- */
export function RestrictedAccountsView({
  settings,
  onPatch,
}: {
  settings: UserSettingsData;
  onPatch: (patch: Partial<UserSettingsData>) => Promise<void>;
}) {
  const { t } = useApp();
  const g = t.settings.generic;
  const m = t.settings.menu;
  const [query, setQuery] = useState("");
  const { users, loading } = useUserDirectory(query);

  const restrictedIds: string[] = Array.isArray(settings.restrictedUserIds)
    ? settings.restrictedUserIds
    : [];

  const toggleRestrict = (id: string) => {
    const next = restrictedIds.includes(id)
      ? restrictedIds.filter((x) => x !== id)
      : [...restrictedIds, id];
    onPatch({ restrictedUserIds: next });
  };

  const restrictedUsers = users.filter((u) => restrictedIds.includes(u.id));
  const candidateUsers = query.trim()
    ? users.filter((u) => !restrictedIds.includes(u.id))
    : [];

  return (
    <div className="w-full max-w-[610px] space-y-5">
      <h2 className="hidden lg:block text-[21px] font-bold leading-[25px]">{m.restricted}</h2>
      <p className="text-[13px] leading-[18px] text-[var(--ig-secondary-text)]">
        {g.restrictedIntro}
      </p>

      <div className="flex items-center gap-2.5 h-[40px] px-3.5 rounded-[10px] bg-[var(--ig-settings-card-bg)]">
        <SearchIcon size={16} className="text-[var(--ig-secondary-text)] shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.settings.searchPlaceholder}
          className="w-full bg-transparent text-[14px] outline-none placeholder:text-[var(--ig-secondary-text)]"
        />
      </div>

      {candidateUsers.length > 0 && (
        <div className="space-y-2">
          <div className="text-[12px] font-semibold text-[var(--ig-secondary-text)]">
            {t.settings.blockedPage.searchResults}
          </div>
          {candidateUsers.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between py-2 px-2 rounded-[10px] hover:bg-[var(--ig-hover-bg)]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <UserAvatar src={u.avatarUrl} alt={u.username} size={44} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-[14px] font-semibold truncate">
                    <span className="truncate">{u.username}</span>
                    {u.isVerified && <VerifiedBadgeIcon size={12} />}
                  </div>
                  <div className="text-[13px] text-[var(--ig-secondary-text)] truncate">
                    {u.fullName}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleRestrict(u.id)}
                className="px-4 h-[32px] rounded-[8px] bg-[var(--ig-secondary-button)] hover:bg-[var(--ig-secondary-button-hover)] text-[13px] font-semibold cursor-pointer"
              >
                {g.restrictAction}
              </button>
            </div>
          ))}
        </div>
      )}

      {loading ? (
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-14 rounded-xl ig-skeleton" />
          ))}
        </div>
      ) : restrictedUsers.length === 0 ? (
        <div className="py-14 text-center text-[14px] text-[var(--ig-secondary-text)]">
          {g.restrictedEmpty}
        </div>
      ) : (
        <div className="space-y-2">
          {restrictedUsers.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between py-2.5 px-2 rounded-[10px] hover:bg-[var(--ig-hover-bg)]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <UserAvatar src={u.avatarUrl} alt={u.username} size={44} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-[14px] font-semibold truncate">
                    <span className="truncate">{u.username}</span>
                    {u.isVerified && <VerifiedBadgeIcon size={12} />}
                  </div>
                  <div className="text-[13px] text-[var(--ig-secondary-text)] truncate">
                    {u.fullName}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleRestrict(u.id)}
                className="px-4 h-[32px] rounded-[8px] bg-[var(--ig-secondary-button)] hover:bg-[var(--ig-secondary-button-hover)] text-[13px] font-semibold cursor-pointer"
              >
                {g.unrestrictAction}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Muted Accounts (已关闭通知)                                              */
/* -------------------------------------------------------------------------- */
export function MutedAccountsView({
  settings,
  saving,
  onPatch,
}: {
  settings: UserSettingsData;
  saving: boolean;
  onPatch: (patch: Partial<UserSettingsData>) => Promise<void>;
}) {
  const { t } = useApp();
  const g = t.settings.generic;
  const m = t.settings.menu;
  const [query, setQuery] = useState("");
  const { users, loading } = useUserDirectory(query);

  const mutedMap = (settings.mutedUsers || {}) as Record<
    string,
    { posts?: boolean; stories?: boolean }
  >;

  const updateMute = (userId: string, field: "posts" | "stories", val: boolean) => {
    const prevEntry = mutedMap[userId] || {};
    const nextEntry = { ...prevEntry, [field]: val };
    const nextMap = { ...mutedMap };
    if (!nextEntry.posts && !nextEntry.stories) {
      delete nextMap[userId];
    } else {
      nextMap[userId] = nextEntry;
    }
    onPatch({ mutedUsers: nextMap });
  };

  const hasAnyMuted = Object.keys(mutedMap).length > 0;
  const displayUsers = query.trim()
    ? users
    : hasAnyMuted
    ? users.filter((u) => mutedMap[u.id]?.posts || mutedMap[u.id]?.stories)
    : [];

  return (
    <div className="w-full max-w-[610px] space-y-5">
      <h2 className="hidden lg:block text-[21px] font-bold leading-[25px]">{m.mutedAccounts}</h2>
      <p className="text-[13px] leading-[18px] text-[var(--ig-secondary-text)]">{g.mutedIntro}</p>

      <div className="flex items-center gap-2.5 h-[40px] px-3.5 rounded-[10px] bg-[var(--ig-settings-card-bg)]">
        <SearchIcon size={16} className="text-[var(--ig-secondary-text)] shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.settings.searchPlaceholder}
          className="w-full bg-transparent text-[14px] outline-none placeholder:text-[var(--ig-secondary-text)]"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-20 rounded-2xl ig-skeleton" />
          ))}
        </div>
      ) : displayUsers.length === 0 ? (
        <div className="py-14 text-center text-[14px] text-[var(--ig-secondary-text)]">
          {g.mutedEmpty}
        </div>
      ) : (
        <div className="space-y-3">
          {displayUsers.map((u) => {
            const entry = mutedMap[u.id] || {};
            return (
              <div
                key={u.id}
                className="rounded-[16px] border border-[var(--ig-separator)] p-4 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <UserAvatar src={u.avatarUrl} alt={u.username} size={42} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 text-[14px] font-semibold truncate">
                      <span className="truncate">{u.username}</span>
                      {u.isVerified && <VerifiedBadgeIcon size={12} />}
                    </div>
                    <div className="text-[13px] text-[var(--ig-secondary-text)] truncate">
                      {u.fullName}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--ig-separator)]/40">
                  <span className="text-[14px]">{g.mutePosts}</span>
                  <IgSwitch
                    checked={Boolean(entry.posts)}
                    disabled={saving}
                    onChange={(v) => updateMute(u.id, "posts", v)}
                    ariaLabel={`${g.mutePosts} ${u.username}`}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[14px]">{g.muteStories}</span>
                  <IgSwitch
                    checked={Boolean(entry.stories)}
                    disabled={saving}
                    onChange={(v) => updateMute(u.id, "stories", v)}
                    ariaLabel={`${g.muteStories} ${u.username}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
