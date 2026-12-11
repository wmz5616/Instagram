"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { IgSwitch } from "@/components/settings/IgSwitch";
import {
  SettingsBackChevronIcon,
  SettingsRightChevronIcon,
} from "@/components/icons/SettingsIcons";
import type { UserSettingsData } from "@/types/instagram";

export default function NotificationsSettingsPage() {
  const router = useRouter();
  const { user, authLoading, t, refreshMe } = useApp();
  const [subView, setSubView] = useState<null | "push" | "email">(null);
  const [prefs, setPrefs] = useState<UserSettingsData>({});

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      const s = (user.settingsJson || {}) as UserSettingsData;
      setPrefs({
        pushLikes: s.pushLikes ?? true,
        pushComments: s.pushComments ?? true,
        pushFollows: s.pushFollows ?? true,
        pushMessages: s.pushMessages ?? true,
        pushLiveAndReels: s.pushLiveAndReels ?? false,
        emailFeedback: s.emailFeedback ?? true,
        emailReminders: s.emailReminders ?? true,
        emailProduct: s.emailProduct ?? false,
        emailNews: s.emailNews ?? false,
      });
    }
  }, [user, authLoading, router]);

  const updatePref = async (key: keyof UserSettingsData, val: boolean) => {
    setPrefs((prev) => ({ ...prev, [key]: val }));
    await fetch("/api/users/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settingsJson: { [key]: val } }),
    });
    await refreshMe();
  };

  if (!user) return null;
  const n = t.settings.notificationsPage;

  if (subView === null) {
    return (
      <div className="w-full max-w-[610px]">
        <h2 className="hidden lg:block text-[21px] font-bold leading-[25px] text-[var(--ig-primary-text)] mb-8">
          {n.title}
        </h2>

        <div className="rounded-[20px] border border-[var(--ig-separator)] overflow-hidden divide-y divide-[var(--ig-separator)]/40">
          <button
            type="button"
            onClick={() => setSubView("push")}
            className="flex items-center justify-between w-full px-5 h-[58px] text-[15px] text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)] transition-colors cursor-pointer"
          >
            <span>{n.pushNotifications}</span>
            <SettingsRightChevronIcon size={16} className="text-[var(--ig-secondary-text)]" />
          </button>
          <button
            type="button"
            onClick={() => setSubView("email")}
            className="flex items-center justify-between w-full px-5 h-[58px] text-[15px] text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)] transition-colors cursor-pointer"
          >
            <span>{n.emailNotifications}</span>
            <SettingsRightChevronIcon size={16} className="text-[var(--ig-secondary-text)]" />
          </button>
        </div>
      </div>
    );
  }

  const items: Array<{ key: keyof UserSettingsData; label: string; desc: string }> =
    subView === "push"
      ? [
          { key: "pushLikes", label: n.pushLikes, desc: n.pushLikesDesc },
          { key: "pushComments", label: n.pushComments, desc: n.pushCommentsDesc },
          { key: "pushFollows", label: n.pushFollows, desc: n.pushFollowsDesc },
          { key: "pushMessages", label: n.pushMessages, desc: n.pushMessagesDesc },
          { key: "pushLiveAndReels", label: n.pushLiveAndReels, desc: n.pushLiveAndReelsDesc },
        ]
      : [
          { key: "emailFeedback", label: n.emailFeedback, desc: n.emailFeedbackDesc },
          { key: "emailReminders", label: n.emailReminders, desc: n.emailRemindersDesc },
          { key: "emailProduct", label: n.emailProduct, desc: n.emailProductDesc },
          { key: "emailNews", label: n.emailNews, desc: n.emailNewsDesc },
        ];

  return (
    <div className="w-full max-w-[610px]">
      <div className="flex items-center gap-3 mb-8">
        <button
          type="button"
          onClick={() => setSubView(null)}
          aria-label={t.more.back}
          className="p-1 -ml-1.5 rounded-full hover:bg-[var(--ig-hover-bg)] text-[var(--ig-primary-text)] transition-colors cursor-pointer"
        >
          <SettingsBackChevronIcon size={22} />
        </button>
        <h2 className="text-[21px] font-bold leading-[25px] text-[var(--ig-primary-text)]">
          {subView === "push" ? n.pushNotifications : n.emailNotifications}
        </h2>
      </div>

      <div className="space-y-4">
        {items.map((item) => (
          <div
            key={String(item.key)}
            className="flex items-center justify-between gap-4 px-5 py-4 rounded-[20px] border border-[var(--ig-separator)]"
          >
            <div className="min-w-0">
              <div className="text-[15px] text-[var(--ig-primary-text)]">{item.label}</div>
              <div className="text-[12px] text-[var(--ig-secondary-text)] mt-0.5">
                {item.desc}
              </div>
            </div>
            <IgSwitch
              checked={Boolean(prefs[item.key])}
              onChange={(v) => updatePref(item.key, v)}
              ariaLabel={item.label}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
