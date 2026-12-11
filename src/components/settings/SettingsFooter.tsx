"use client";

import React from "react";
import { useApp } from "@/context/AppContext";
import { LanguageSelect } from "@/components/common/LanguageSelect";

/**
 * Exact 2026 official Instagram Settings/Global Bottom Footer
 * Row 1: 15 Meta/Instagram links (13px muted)
 * Row 2: Custom Prism LanguageSelect + "© 2026 Instagram from Meta"
 */
export function SettingsFooter() {
  const { t } = useApp();

  return (
    <footer className="w-full px-4 pt-6 pb-10 text-center text-[12px] text-[var(--ig-secondary-text)]">
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 max-w-[1060px] mx-auto leading-[16px]">
        {t.settings.footerLinks.map((label) => (
          <span
            key={label}
            className="hover:underline cursor-pointer transition-colors"
          >
            {label}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-center gap-4 mt-4 text-[12px] text-[var(--ig-secondary-text)]">
        <LanguageSelect placement="up" />
        <span>© 2026 Instagram from Meta</span>
      </div>
    </footer>
  );
}
