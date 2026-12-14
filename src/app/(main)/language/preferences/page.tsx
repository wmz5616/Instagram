"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { OFFICIAL_LANGUAGES, findOfficialLanguage } from "@/lib/settings-catalog";
import {
  SettingsBackChevronIcon,
  SettingsCheckIcon,
} from "@/components/icons/SettingsIcons";

/**
 * Exact 2026 official Instagram /language/preferences page
 * - 590px content width
 * - Back chevron + "语言偏好设置" (21px bold)
 * - "应用语言" (17px bold) + description (15px muted)
 * - 590x46 pill search bar (no leading icon, matching official)
 * - 476px scrollable language list with active language pinned on top
 * - 24x24 solid white circle + dark check for selected, 24x24 hollow circle for unselected
 */
export default function LanguagePreferencesPage() {
  const { locale, languageCode, setLanguageCode, t } = useApp();
  const [query, setQuery] = useState("");
  const [savedCode, setSavedCode] = useState<string | null>(null);

  const activeLang = findOfficialLanguage(languageCode || locale);

  const orderedLanguages = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = OFFICIAL_LANGUAGES.filter((lang) => {
      if (!q) return true;
      return (
        lang.nativeName.toLowerCase().includes(q) ||
        lang.englishName.toLowerCase().includes(q) ||
        lang.code.toLowerCase().includes(q)
      );
    });

    const selected = filtered.find((l) => l.code === activeLang.code);
    const others = filtered.filter((l) => l.code !== activeLang.code);
    return selected ? [selected, ...others] : others;
  }, [query, activeLang.code]);

  const handleSelect = (code: string) => {
    setLanguageCode(code);
    setSavedCode(code);
    setTimeout(() => setSavedCode(null), 1800);
  };

  return (
    <div className="w-full max-w-[590px]">
      {/* Header: < 语言偏好设置 (desktop only; mobile uses SettingsShell 44px bar) */}
      <div className="hidden lg:flex items-center gap-3 mb-7">
        <Link
          href="/accounts/edit"
          aria-label={t.more.back}
          className="p-1 -ml-1.5 rounded-full hover:bg-[var(--ig-hover-bg)] text-[var(--ig-primary-text)] transition-colors"
        >
          <SettingsBackChevronIcon size={22} />
        </Link>
        <h2 className="text-[21px] font-bold leading-[25px] text-[var(--ig-primary-text)]">
          {t.settings.languagePage.title}
        </h2>
      </div>

      {/* App Language Section */}
      <div className="mb-5">
        <h3 className="text-[17px] font-bold leading-[22px] text-[var(--ig-primary-text)]">
          {t.settings.languagePage.appLanguage}
        </h3>
        <p className="text-[15px] leading-[20px] text-[var(--ig-secondary-text)] mt-1">
          {t.settings.languagePage.appLanguageDesc}
        </p>
      </div>

      {/* Official 590x46 Pill Search Input (no icon inside) */}
      <div className="mb-3">
        <input
          type="text"
          name="language-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.settings.searchPlaceholder}
          aria-label={t.settings.searchPlaceholder}
          className="w-full h-[46px] px-4 rounded-[25px] bg-[var(--ig-secondary-bg)] text-[15px] text-[var(--ig-primary-text)] placeholder:text-[var(--ig-secondary-text)] outline-none"
        />
      </div>

      {/* Scrollable 476px Language List */}
      <div
        role="radiogroup"
        aria-label={t.settings.languagePage.appLanguage}
        className="h-[476px] overflow-y-auto pr-2 divide-y divide-transparent"
      >
        {orderedLanguages.length === 0 ? (
          <div className="py-10 text-center text-[14px] text-[var(--ig-secondary-text)]">
            {t.settings.noSearchMatch}
          </div>
        ) : (
          orderedLanguages.map((lang) => {
            const isSelected = lang.code === activeLang.code;
            return (
              <button
                key={lang.code}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleSelect(lang.code)}
                className="flex items-center justify-between w-full h-[48px] px-1 rounded-[8px] hover:bg-[var(--ig-hover-bg)] transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`text-[15px] leading-[20px] truncate ${
                      isSelected
                        ? "font-semibold text-[var(--ig-primary-text)]"
                        : "font-normal text-[var(--ig-primary-text)]"
                    }`}
                  >
                    {lang.nativeName}
                  </span>
                  {savedCode === lang.code && (
                    <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                      {t.settings.languagePage.saved}
                    </span>
                  )}
                </div>

                <span
                  className={`w-[24px] h-[24px] rounded-full shrink-0 flex items-center justify-center transition-colors ${
                    isSelected
                      ? "bg-[var(--ig-primary-text)] text-[var(--ig-primary-bg)]"
                      : "border border-[var(--ig-secondary-text)]/55 bg-transparent"
                  }`}
                >
                  {isSelected && <SettingsCheckIcon size={14} />}
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
