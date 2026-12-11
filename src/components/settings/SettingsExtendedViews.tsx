"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { IgSwitch } from "./IgSwitch";
import { VerifiedBadgeIcon } from "@/components/icons/InstagramIcons";
import {
  SettingsBackChevronIcon,
  SettingsCheckIcon,
  SettingsRightChevronIcon,
} from "@/components/icons/SettingsIcons";
import type { UserSettingsData } from "@/types/instagram";

/* -------------------------------------------------------------------------- */
/* 1. Hidden Words (隐藏字词 — Official 2-Section Layout)                       */
/* -------------------------------------------------------------------------- */
export function HiddenWordsView({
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
  const [manageWords, setManageWords] = useState(false);
  const [newWord, setNewWord] = useState("");

  const wordList = useMemo(() => {
    const raw = String(settings.customHiddenWords || "");
    return raw
      .split(/[,，\n]/)
      .map((s) => s.trim())
      .filter(Boolean);
  }, [settings.customHiddenWords]);

  const addWords = async (e: React.FormEvent) => {
    e.preventDefault();
    const parts = newWord
      .split(/[,，\n]/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    const merged = Array.from(new Set([...wordList, ...parts]));
    setNewWord("");
    await onPatch({ customHiddenWords: merged.join(", ") });
  };

  const removeWord = async (word: string) => {
    const next = wordList.filter((w) => w !== word);
    await onPatch({ customHiddenWords: next.join(", ") });
  };

  if (manageWords) {
    return (
      <div className="w-full max-w-[610px] space-y-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setManageWords(false)}
            aria-label={t.more.back}
            className="p-1 -ml-1.5 rounded-full hover:bg-[var(--ig-hover-bg)] cursor-pointer"
          >
            <SettingsBackChevronIcon size={22} />
          </button>
          <h2 className="text-[20px] font-bold">{g.hiddenWordsManageLink}</h2>
        </div>

        <form onSubmit={addWords} className="flex gap-2">
          <input
            type="text"
            value={newWord}
            onChange={(e) => setNewWord(e.target.value)}
            placeholder={g.customHiddenWordsPlaceholder}
            className="flex-1 h-[44px] px-4 rounded-[12px] border border-[var(--ig-separator)] bg-transparent text-[14px] outline-none focus:border-[var(--ig-primary-text)]"
          />
          <button
            type="submit"
            disabled={saving || !newWord.trim()}
            className="px-5 h-[44px] rounded-[12px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] disabled:opacity-40 text-white text-[14px] font-semibold cursor-pointer"
          >
            {g.hiddenWordsAddWord}
          </button>
        </form>

        {wordList.length === 0 ? (
          <div className="py-12 text-center text-[14px] text-[var(--ig-secondary-text)]">
            {g.hiddenWordsEmpty}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {wordList.map((w) => (
              <span
                key={w}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--ig-settings-card-bg)] border border-[var(--ig-separator)] text-[14px]"
              >
                <span>{w}</span>
                <button
                  type="button"
                  onClick={() => removeWord(w)}
                  className="text-xs text-[var(--ig-secondary-text)] hover:text-[var(--ig-primary-text)] cursor-pointer"
                  aria-label={t.feed.delete}
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  const toggleRow = (
    label: string,
    desc: string,
    field: keyof UserSettingsData,
    def: boolean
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
        checked={Boolean(settings[field] ?? def)}
        disabled={saving}
        onChange={(v) => onPatch({ [field]: v })}
        ariaLabel={label}
      />
    </div>
  );

  return (
    <div className="w-full max-w-[610px] space-y-6">
      <h2 className="hidden lg:block text-[21px] font-bold leading-[25px]">{m.hiddenWords}</h2>

      <div className="space-y-3">
        <h3 className="text-[16px] font-semibold px-1">{g.hiddenWordsSection1}</h3>
        {toggleRow(g.hiddenWordsHideComments, g.hiddenWordsHideCommentsDesc, "hideOffensiveComments", true)}
        {toggleRow(g.hiddenWordsAdvanced, g.hiddenWordsAdvancedDesc, "advancedCommentFiltering", false)}
        {toggleRow(g.hiddenWordsHideRequests, g.hiddenWordsHideRequestsDesc, "hideOffensiveMessageRequests", true)}
      </div>

      <div className="space-y-3">
        <h3 className="text-[16px] font-semibold px-1">{g.hiddenWordsSection2}</h3>
        <div className="rounded-[20px] border border-[var(--ig-separator)] overflow-hidden">
          <button
            type="button"
            onClick={() => setManageWords(true)}
            className="flex items-center justify-between w-full px-5 h-[56px] hover:bg-[var(--ig-hover-bg)] text-[15px] cursor-pointer"
          >
            <span>{g.hiddenWordsManageLink}</span>
            <div className="flex items-center gap-2 text-[var(--ig-secondary-text)]">
              <span className="text-[13px]">{wordList.length}</span>
              <SettingsRightChevronIcon size={16} />
            </div>
          </button>
        </div>
        {toggleRow(g.hiddenWordsCustomHideComments, "", "hideCustomWordsComments", true)}
        {toggleRow(g.hiddenWordsCustomHideRequests, "", "hideCustomWordsMessages", true)}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Switch Appearance (切换显示外观)                                          */
/* -------------------------------------------------------------------------- */
export function SwitchAppearanceView() {
  const { theme, setTheme, t } = useApp();
  const g = t.settings.generic;
  const m = t.settings.menu;

  return (
    <div className="w-full max-w-[610px] space-y-6">
      <h2 className="hidden lg:block text-[21px] font-bold leading-[25px]">{m.switchAppearance}</h2>

      <div className="flex items-center justify-between gap-4 px-5 min-h-[70px] py-4 rounded-[20px] border border-[var(--ig-separator)]">
        <div className="min-w-0">
          <div className="text-[16px] text-[var(--ig-primary-text)]">{g.appearanceDarkMode}</div>
          <p className="text-[13px] text-[var(--ig-secondary-text)] mt-0.5">{g.appearanceDesc}</p>
        </div>
        <IgSwitch
          checked={theme === "dark"}
          onChange={(v) => setTheme(v ? "dark" : "light")}
          ariaLabel={g.appearanceDarkMode}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        {(["light", "dark"] as const).map((mode) => {
          const active = theme === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => setTheme(mode)}
              className={`rounded-[18px] p-4 border text-left transition-all cursor-pointer ${
                active
                  ? "border-[var(--ig-primary-button)] ring-2 ring-[var(--ig-primary-button)]/25"
                  : "border-[var(--ig-separator)] hover:border-[var(--ig-secondary-text)]"
              }`}
            >
              <div
                className={`h-24 rounded-[12px] p-3 mb-3 border ${
                  mode === "dark"
                    ? "bg-[#0c1014] border-[#262626]"
                    : "bg-[#ffffff] border-[#dbdfe4]"
                }`}
              >
                <div
                  className={`w-16 h-2.5 rounded-full mb-2.5 ${
                    mode === "dark" ? "bg-[#f5f5f5]/80" : "bg-[#0c1014]/80"
                  }`}
                />
                <div
                  className={`w-full h-10 rounded-[8px] ${
                    mode === "dark" ? "bg-[#212328]" : "bg-[#f3f5f7]"
                  }`}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[15px] font-semibold">
                  {mode === "dark" ? t.more.dark : t.more.light}
                </span>
                <span
                  className={`w-[22px] h-[22px] rounded-full flex items-center justify-center ${
                    active
                      ? "bg-[var(--ig-primary-text)] text-[var(--ig-primary-bg)]"
                      : "border border-[var(--ig-secondary-text)]/55"
                  }`}
                >
                  {active && <SettingsCheckIcon size={12} />}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Website Permissions (网站权限 -> 应用和网站 3 Tabs)                        */
/* -------------------------------------------------------------------------- */
export function WebsitePermissionsView({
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
  const [appsView, setAppsView] = useState(false);
  const [tab, setTab] = useState<"active" | "expired" | "removed">("active");

  if (appsView) {
    return (
      <div className="w-full max-w-[610px]">
        <div className="flex items-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => setAppsView(false)}
            aria-label={t.more.back}
            className="p-1 -ml-1.5 rounded-full hover:bg-[var(--ig-hover-bg)] cursor-pointer"
          >
            <SettingsBackChevronIcon size={22} />
          </button>
          <h2 className="text-[20px] font-bold">{g.websiteAppsRow}</h2>
        </div>

        <div className="grid grid-cols-3 border-b border-[var(--ig-separator)] mb-6">
          {(
            [
              { id: "active", label: g.websiteTabActive },
              { id: "expired", label: g.websiteTabExpired },
              { id: "removed", label: g.websiteTabRemoved },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`h-[42px] text-[14px] font-semibold border-b-2 transition-colors cursor-pointer ${
                tab === item.id
                  ? "border-[var(--ig-primary-text)] text-[var(--ig-primary-text)]"
                  : "border-transparent text-[var(--ig-secondary-text)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="py-16 text-center text-[14px] text-[var(--ig-secondary-text)] px-4">
          {g.websiteAppsEmpty}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[610px] space-y-5">
      <h2 className="hidden lg:block text-[21px] font-bold leading-[25px]">{m.websitePermissions}</h2>

      <div className="rounded-[20px] border border-[var(--ig-separator)] overflow-hidden">
        <button
          type="button"
          onClick={() => setAppsView(true)}
          className="flex items-center justify-between gap-4 w-full px-5 py-4 hover:bg-[var(--ig-hover-bg)] text-left cursor-pointer"
        >
          <div className="min-w-0">
            <div className="text-[15px] font-medium">{g.websiteAppsRow}</div>
            <p className="text-[13px] text-[var(--ig-secondary-text)] mt-0.5">{g.websiteAppsDesc}</p>
          </div>
          <SettingsRightChevronIcon size={16} className="text-[var(--ig-secondary-text)] shrink-0" />
        </button>
      </div>

      <div className="flex items-center justify-between gap-4 px-5 py-4 rounded-[20px] border border-[var(--ig-separator)]">
        <div className="min-w-0">
          <div className="text-[15px]">{g.browserLinkHistory}</div>
          <p className="text-[13px] text-[var(--ig-secondary-text)] mt-0.5">
            {g.browserLinkHistoryDesc}
          </p>
        </div>
        <IgSwitch
          checked={Boolean(settings.browserLinkHistory ?? true)}
          disabled={saving}
          onChange={(v) => onPatch({ browserLinkHistory: v })}
          ariaLabel={g.browserLinkHistory}
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Subscriptions (创作者订阅)                                               */
/* -------------------------------------------------------------------------- */
export function SubscriptionsView({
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

  return (
    <div className="w-full max-w-[610px] space-y-5">
      <h2 className="hidden lg:block text-[21px] font-bold leading-[25px]">{m.subscriptions}</h2>

      <div className="flex items-center justify-between gap-4 px-5 py-4 rounded-[20px] border border-[var(--ig-separator)]">
        <div className="min-w-0">
          <div className="text-[15px]">{g.subscriptionsAlert}</div>
          <p className="text-[13px] text-[var(--ig-secondary-text)] mt-0.5">
            {g.subscriptionsAlertDesc}
          </p>
        </div>
        <IgSwitch
          checked={Boolean(settings.creatorSubscriptionAlerts ?? true)}
          disabled={saving}
          onChange={(v) => onPatch({ creatorSubscriptionAlerts: v })}
          ariaLabel={g.subscriptionsAlert}
        />
      </div>

      <div className="rounded-[20px] border border-[var(--ig-separator)] py-14 px-6 text-center text-[14px] text-[var(--ig-secondary-text)]">
        {g.subscriptionsEmpty}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Family Center / Supervision (对青少年账户的监护)                          */
/* -------------------------------------------------------------------------- */
export function SupervisionView({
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

  const currentMin = Number(settings.dailyTimeLimitMin ?? 0);
  const options = [
    { value: 0, label: g.timeOff },
    { value: 15, label: g.time15m },
    { value: 30, label: g.time30m },
    { value: 60, label: g.time1h },
    { value: 120, label: g.time2h },
  ];

  return (
    <div className="w-full max-w-[610px] space-y-5">
      <h2 className="hidden lg:block text-[21px] font-bold leading-[25px]">{m.supervision}</h2>
      <p className="text-[13px] leading-[18px] text-[var(--ig-secondary-text)]">
        {g.supervisionIntro}
      </p>

      <div className="rounded-[20px] border border-[var(--ig-separator)] p-5 space-y-3">
        <div className="text-[16px] font-semibold">{g.dailyTimeLimit}</div>
        <div className="space-y-1">
          {options.map((opt) => {
            const checked = currentMin === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onPatch({ dailyTimeLimitMin: opt.value })}
                className="flex items-center justify-between w-full py-2.5 px-2 rounded-[10px] hover:bg-[var(--ig-hover-bg)] text-[15px] cursor-pointer"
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

      <div className="flex items-center justify-between gap-4 px-5 py-4 rounded-[20px] border border-[var(--ig-separator)]">
        <div className="min-w-0">
          <div className="text-[15px]">{g.sleepMode}</div>
          <p className="text-[13px] text-[var(--ig-secondary-text)] mt-0.5">{g.sleepModeDesc}</p>
        </div>
        <IgSwitch
          checked={Boolean(settings.sleepModeEnabled ?? false)}
          disabled={saving}
          onChange={(v) => onPatch({ sleepModeEnabled: v })}
          ariaLabel={g.sleepMode}
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Meta Verified (展示你的主页已获得认证)                                    */
/* -------------------------------------------------------------------------- */
export function MetaVerifiedView() {
  const { user, t } = useApp();
  const g = t.settings.generic;
  const m = t.settings.menu;
  if (!user) return null;

  return (
    <div className="w-full max-w-[610px] space-y-5">
      <h2 className="hidden lg:block text-[21px] font-bold leading-[25px]">{m.metaVerified}</h2>

      <div className="rounded-[20px] bg-[var(--ig-settings-card-bg)] p-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-[#0095F6]/15 flex items-center justify-center shrink-0">
          <VerifiedBadgeIcon size={26} />
        </div>
        <div>
          <div className="text-[16px] font-bold">
            {user.isVerified ? g.metaVerifiedActive : g.metaVerifiedNotActive}
          </div>
          <div className="text-[13px] text-[var(--ig-secondary-text)] mt-0.5">
            @{user.username}
          </div>
        </div>
      </div>

      <p className="text-[14px] leading-[20px] text-[var(--ig-secondary-text)]">
        {g.metaVerifiedDesc}
      </p>

      <div className="rounded-[20px] border border-[var(--ig-separator)] divide-y divide-[var(--ig-separator)]/40">
        {[g.metaVerifiedBenefit1, g.metaVerifiedBenefit2, g.metaVerifiedBenefit3].map((b) => (
          <div key={b} className="flex items-center gap-3 px-5 py-4 text-[14px]">
            <span className="w-6 h-6 rounded-full bg-[#0095F6]/15 text-[#0095F6] flex items-center justify-center shrink-0">
              <SettingsCheckIcon size={13} />
            </span>
            <span>{b}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. QR Code (二维码 Nametag)                                                 */
/* -------------------------------------------------------------------------- */
const QR_GRADIENTS = [
  "linear-gradient(135deg, #feda75 0%, #fa7e1e 35%, #d62976 70%, #962fbf 100%)",
  "linear-gradient(135deg, #4a5df9 0%, #7638fa 55%, #d300c5 100%)",
  "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
  "linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)",
  "linear-gradient(135deg, #ff512f 0%, #dd2476 100%)",
];

function buildQrGrid(seed: string): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = edge || inner;
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      h ^= r * 31 + c * 17;
      h = Math.imul(h, 16777619);
      grid[r][c] = (h >>> 0) % 2 === 0;
    }
  }
  return grid;
}

export function QrCodeView({
  settings,
  onPatch,
}: {
  settings: UserSettingsData;
  onPatch: (patch: Partial<UserSettingsData>) => Promise<void>;
}) {
  const { user, t } = useApp();
  const g = t.settings.generic;
  const m = t.settings.menu;
  const [copied, setCopied] = useState(false);

  const themeIdx = Number(settings.qrTheme ?? 0) % QR_GRADIENTS.length;
  const grid = useMemo(() => buildQrGrid(user?.username || "instagram"), [user?.username]);

  if (!user) return null;

  const copyProfileLink = async () => {
    const url = `${window.location.origin}/${user.username}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore clipboard restrictions
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-[610px] space-y-6">
      <h2 className="hidden lg:block text-[21px] font-bold leading-[25px]">{m.qrCode}</h2>

      <div
        className="rounded-[24px] p-8 flex flex-col items-center justify-center text-center space-y-5"
        style={{ background: QR_GRADIENTS[themeIdx] }}
      >
        <div className="bg-white p-5 rounded-[20px] shadow-xl flex flex-col items-center gap-3">
          <svg
            viewBox="0 0 21 21"
            className="w-[184px] h-[184px]"
            role="img"
            aria-label={`@${user.username} QR`}
          >
            <rect width="21" height="21" fill="#ffffff" />
            {grid.map((row, r) =>
              row.map((on, c) =>
                on ? (
                  <rect
                    key={`${r}-${c}`}
                    x={c}
                    y={r}
                    width={0.92}
                    height={0.92}
                    rx={0.2}
                    fill="#0c1014"
                  />
                ) : null
              )
            )}
          </svg>
          <div className="text-[16px] font-bold tracking-wide text-[#0c1014]">
            @{user.username.toUpperCase()}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {QR_GRADIENTS.map((grad, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onPatch({ qrTheme: idx })}
              aria-label={g.qrSwitchColor}
              className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                themeIdx === idx ? "border-white scale-110" : "border-white/50"
              }`}
              style={{ background: grad }}
            />
          ))}
        </div>
      </div>

      <div className="text-center space-y-3">
        <div className="text-[16px] font-semibold">{g.qrTitle}</div>
        <p className="text-[13px] text-[var(--ig-secondary-text)]">{g.qrDesc}</p>
        <button
          type="button"
          onClick={copyProfileLink}
          className="px-6 h-[40px] rounded-[10px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white text-[14px] font-semibold cursor-pointer"
        >
          {copied ? t.feed.linkCopied : t.feed.copyLink}
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 8. Help (帮助 — Exact 6 Official Rows)                                      */
/* -------------------------------------------------------------------------- */
export function HelpSectionView({
  settings,
  onPatch,
}: {
  settings: UserSettingsData;
  onPatch: (patch: Partial<UserSettingsData>) => Promise<void>;
}) {
  const { t, locale } = useApp();
  const g = t.settings.generic;
  const m = t.settings.menu;
  const [sub, setSub] = useState<null | "center" | "antiscam" | "requests" | "rate">(null);
  const [ticketInput, setTicketInput] = useState("");
  const [ratingSaved, setRatingSaved] = useState(false);

  const tickets = Array.isArray(settings.supportTickets) ? settings.supportTickets : [];
  const rating = Number(settings.helpRating ?? 0);

  const submitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketInput.trim()) return;
    const next = [
      {
        id: `tkt_${Date.now()}`,
        text: ticketInput.trim(),
        createdAt: new Date().toISOString(),
        status: "received",
      },
      ...tickets,
    ].slice(0, 30);
    setTicketInput("");
    await onPatch({ supportTickets: next });
  };

  if (sub === "center") {
    return (
      <div className="w-full max-w-[610px] space-y-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSub(null)}
            className="p-1 -ml-1.5 rounded-full hover:bg-[var(--ig-hover-bg)] cursor-pointer"
          >
            <SettingsBackChevronIcon size={22} />
          </button>
          <h2 className="text-[20px] font-bold">{g.helpCenter}</h2>
        </div>
        <div className="rounded-[20px] border border-[var(--ig-separator)] divide-y divide-[var(--ig-separator)]/40">
          {[
            { q: m.accountPrivacy, a: t.settings.privacyPage.privateNote },
            { q: m.hiddenWords, a: g.hiddenWordsHideCommentsDesc },
            { q: m.restricted, a: g.restrictedIntro },
          ].map((item) => (
            <div key={item.q} className="p-5 space-y-1.5">
              <div className="text-[15px] font-semibold">{item.q}</div>
              <p className="text-[13px] leading-[18px] text-[var(--ig-secondary-text)]">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (sub === "antiscam") {
    return (
      <div className="w-full max-w-[610px] space-y-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSub(null)}
            className="p-1 -ml-1.5 rounded-full hover:bg-[var(--ig-hover-bg)] cursor-pointer"
          >
            <SettingsBackChevronIcon size={22} />
          </button>
          <h2 className="text-[20px] font-bold">{g.helpAntiScam}</h2>
        </div>
        <div className="rounded-[20px] border border-[var(--ig-separator)] p-5 space-y-3 text-[14px] leading-[20px] text-[var(--ig-secondary-text)]">
          <p>{g.privacyCenterIntro}</p>
          <p>{g.statusGood}</p>
        </div>
      </div>
    );
  }

  if (sub === "requests") {
    return (
      <div className="w-full max-w-[610px] space-y-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSub(null)}
            className="p-1 -ml-1.5 rounded-full hover:bg-[var(--ig-hover-bg)] cursor-pointer"
          >
            <SettingsBackChevronIcon size={22} />
          </button>
          <h2 className="text-[20px] font-bold">{g.helpSupportRequests}</h2>
        </div>

        <form onSubmit={submitTicket} className="rounded-[20px] border border-[var(--ig-separator)] p-5 space-y-3">
          <textarea
            rows={3}
            value={ticketInput}
            onChange={(e) => setTicketInput(e.target.value)}
            placeholder={g.reportPlaceholder}
            className="w-full p-3 rounded-[12px] border border-[var(--ig-separator)] bg-transparent text-[14px] outline-none focus:border-[var(--ig-primary-text)] resize-none"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!ticketInput.trim()}
              className="px-5 h-[36px] rounded-[10px] bg-[var(--ig-primary-button)] disabled:opacity-40 text-white text-[13px] font-semibold cursor-pointer"
            >
              {g.reportSubmit}
            </button>
          </div>
        </form>

        {tickets.length === 0 ? (
          <div className="py-10 text-center text-[14px] text-[var(--ig-secondary-text)]">
            {g.helpNoRequests}
          </div>
        ) : (
          <div className="space-y-2.5">
            {tickets.map((tk) => (
              <div
                key={tk.id}
                className="rounded-[16px] border border-[var(--ig-separator)] p-4 space-y-1"
              >
                <div className="text-[14px] text-[var(--ig-primary-text)]">{tk.text}</div>
                <div className="text-[12px] text-[var(--ig-secondary-text)]">
                  {new Date(tk.createdAt).toLocaleString(locale)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (sub === "rate") {
    return (
      <div className="w-full max-w-[610px] space-y-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSub(null)}
            className="p-1 -ml-1.5 rounded-full hover:bg-[var(--ig-hover-bg)] cursor-pointer"
          >
            <SettingsBackChevronIcon size={22} />
          </button>
          <h2 className="text-[20px] font-bold">{g.helpRateUs}</h2>
        </div>

        <div className="rounded-[20px] border border-[var(--ig-separator)] p-6 text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={async () => {
                  await onPatch({ helpRating: star });
                  setRatingSaved(true);
                }}
                className={`text-[32px] transition-transform hover:scale-110 cursor-pointer ${
                  star <= rating ? "text-amber-400" : "text-[var(--ig-separator)]"
                }`}
                aria-label={`${star}`}
              >
                ★
              </button>
            ))}
          </div>
          {ratingSaved && (
            <p className="text-[13px] text-emerald-500 font-medium">{g.helpRateThanks}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[610px] space-y-6">
      <h2 className="hidden lg:block text-[21px] font-bold leading-[25px]">{m.help}</h2>

      <div className="rounded-[20px] border border-[var(--ig-separator)] overflow-hidden divide-y divide-[var(--ig-separator)]/40">
        <button
          type="button"
          onClick={() => setSub("center")}
          className="flex items-center justify-between w-full px-5 h-[56px] text-[15px] hover:bg-[var(--ig-hover-bg)] cursor-pointer"
        >
          <span>{g.helpCenter}</span>
          <SettingsRightChevronIcon size={16} className="text-[var(--ig-secondary-text)]" />
        </button>
        <button
          type="button"
          onClick={() => setSub("antiscam")}
          className="flex items-center justify-between w-full px-5 h-[56px] text-[15px] hover:bg-[var(--ig-hover-bg)] cursor-pointer"
        >
          <span>{g.helpAntiScam}</span>
          <SettingsRightChevronIcon size={16} className="text-[var(--ig-secondary-text)]" />
        </button>
        <Link
          href="/settings/help/account_status"
          className="flex items-center justify-between w-full px-5 h-[56px] text-[15px] hover:bg-[var(--ig-hover-bg)]"
        >
          <span>{g.helpAccountStatus}</span>
          <SettingsRightChevronIcon size={16} className="text-[var(--ig-secondary-text)]" />
        </Link>
        <Link
          href="/accounts/privacy_center"
          className="flex items-center justify-between w-full px-5 h-[56px] text-[15px] hover:bg-[var(--ig-hover-bg)]"
        >
          <span>{g.helpPrivacySecurity}</span>
          <SettingsRightChevronIcon size={16} className="text-[var(--ig-secondary-text)]" />
        </Link>
        <button
          type="button"
          onClick={() => setSub("requests")}
          className="flex items-center justify-between w-full px-5 h-[56px] text-[15px] hover:bg-[var(--ig-hover-bg)] cursor-pointer"
        >
          <span>{g.helpSupportRequests}</span>
          <div className="flex items-center gap-2 text-[var(--ig-secondary-text)]">
            {tickets.length > 0 && <span className="text-[13px]">{tickets.length}</span>}
            <SettingsRightChevronIcon size={16} />
          </div>
        </button>
        <button
          type="button"
          onClick={() => setSub("rate")}
          className="flex items-center justify-between w-full px-5 h-[56px] text-[15px] hover:bg-[var(--ig-hover-bg)] cursor-pointer"
        >
          <span>{g.helpRateUs}</span>
          <SettingsRightChevronIcon size={16} className="text-[var(--ig-secondary-text)]" />
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 9. Privacy Center (隐私中心) & More (更多)                                   */
/* -------------------------------------------------------------------------- */
export function PrivacyCenterView({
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

  return (
    <div className="w-full max-w-[610px] space-y-5">
      <h2 className="hidden lg:block text-[21px] font-bold leading-[25px]">{m.privacyCenter}</h2>
      <p className="text-[13px] leading-[18px] text-[var(--ig-secondary-text)]">
        {g.privacyCenterIntro}
      </p>

      <div className="flex items-center justify-between gap-4 px-5 py-4 rounded-[20px] border border-[var(--ig-separator)]">
        <div className="min-w-0">
          <div className="text-[15px]">{g.personalizedAds}</div>
          <p className="text-[13px] text-[var(--ig-secondary-text)] mt-0.5">
            {g.personalizedAdsDesc}
          </p>
        </div>
        <IgSwitch
          checked={Boolean(settings.personalizedAds ?? true)}
          disabled={saving}
          onChange={(v) => onPatch({ personalizedAds: v })}
          ariaLabel={g.personalizedAds}
        />
      </div>

      <div className="flex items-center justify-between gap-4 px-5 py-4 rounded-[20px] border border-[var(--ig-separator)]">
        <div className="min-w-0">
          <div className="text-[15px]">{g.offMetaActivity}</div>
          <p className="text-[13px] text-[var(--ig-secondary-text)] mt-0.5">
            {g.offMetaActivityDesc}
          </p>
        </div>
        <IgSwitch
          checked={Boolean(settings.offMetaActivity ?? false)}
          disabled={saving}
          onChange={(v) => onPatch({ offMetaActivity: v })}
          ariaLabel={g.offMetaActivity}
        />
      </div>
    </div>
  );
}

export function MoreInfoView() {
  const { t } = useApp();
  const g = t.settings.generic;
  const m = t.settings.menu;
  const [expanded, setExpanded] = useState<string | null>(null);

  const items = [
    { id: "about", title: g.moreAboutInstagram, body: `${t.auth.footerNote} · ${g.moreVersion}` },
    { id: "terms", title: g.moreTerms, body: t.auth.signUpNotice },
    { id: "privacy", title: g.morePrivacyPolicy, body: g.privacyCenterIntro },
    { id: "oss", title: g.moreOpenSource, body: "Next.js · React · Tailwind CSS · Prisma" },
  ];

  return (
    <div className="w-full max-w-[610px] space-y-6">
      <h2 className="hidden lg:block text-[21px] font-bold leading-[25px]">{m.more}</h2>

      <div className="rounded-[20px] border border-[var(--ig-separator)] overflow-hidden divide-y divide-[var(--ig-separator)]/40">
        {items.map((it) => {
          const isOpen = expanded === it.id;
          return (
            <div key={it.id}>
              <button
                type="button"
                onClick={() => setExpanded(isOpen ? null : it.id)}
                className="flex items-center justify-between w-full px-5 h-[56px] text-[15px] hover:bg-[var(--ig-hover-bg)] cursor-pointer"
              >
                <span>{it.title}</span>
                <SettingsRightChevronIcon
                  size={16}
                  className={`text-[var(--ig-secondary-text)] transition-transform ${
                    isOpen ? "rotate-90" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-4 text-[13px] leading-[18px] text-[var(--ig-secondary-text)]">
                  {it.body}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="text-center text-[12px] text-[var(--ig-secondary-text)]">
        {g.moreVersion} · {t.auth.footerNote}
      </div>
    </div>
  );
}
