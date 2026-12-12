"use client";

import React, { useState, useRef, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { LOCALE_OPTIONS, type Locale } from "@/i18n";
import { findOfficialLanguage } from "@/lib/settings-catalog";
import { SettingsDownChevronIcon, SettingsCheckIcon } from "@/components/icons/SettingsIcons";

/**
 * Custom Prism-styled footer language selector (replaces ugly OS native <select> popup)
 */
export function LanguageSelect({
  className = "",
  placement = "up",
}: {
  className?: string;
  placement?: "up" | "down";
}) {
  const { locale, languageCode, setLanguageCode, setLocale } = useApp();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const currentLang = findOfficialLanguage(languageCode || locale);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        aria-label={currentLang.nativeName}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 text-[12px] text-[var(--ig-secondary-text)] hover:text-[var(--ig-primary-text)] transition-colors cursor-pointer"
      >
        <span>{currentLang.nativeName}</span>
        <SettingsDownChevronIcon
          size={10}
          className={`transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute left-1/2 -translate-x-1/2 z-50 w-[184px] py-1.5 rounded-xl bg-[var(--ig-menu-bg)] border border-[var(--ig-subtle-border)] ${
            placement === "up" ? "bottom-full mb-2" : "top-full mt-2"
          }`}
          style={{ boxShadow: "var(--ig-shadow)" }}
        >
          {LOCALE_OPTIONS.map((opt) => {
            const active = (languageCode || locale) === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setLanguageCode(opt.code);
                  setLocale(opt.code as Locale);
                  setOpen(false);
                }}
                className="flex items-center justify-between w-full px-3.5 py-2 text-left text-[13px] text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)] transition-colors"
              >
                <span>{opt.nativeName}</span>
                {active && (
                  <SettingsCheckIcon size={13} className="text-[var(--ig-primary-text)] shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
