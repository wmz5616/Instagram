"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { SettingsBackChevronIcon } from "@/components/icons/SettingsIcons";
import { SettingsFooter } from "@/components/settings/SettingsFooter";

interface NotFoundViewProps {
  title?: string;
  description?: string;
  backLabel?: string;
  showMobileHeader?: boolean;
}

export function NotFoundView({
  title,
  description,
  backLabel,
  showMobileHeader = true,
}: NotFoundViewProps) {
  const router = useRouter();
  const { isIOS, t } = useApp();

  const heading = title || t.profile.notFoundTitle;
  const desc = description || t.profile.notFoundDesc;
  const backText = backLabel || t.profile.backHome;

  return (
    <div
      className={`${
        isIOS ? "min-h-[calc(100dvh-88px)]" : "min-h-[calc(100dvh-50px)]"
      } md:min-h-screen w-full flex flex-col justify-between bg-[var(--ig-primary-bg)] text-[var(--ig-primary-text)]`}
    >
      {showMobileHeader && (
        <header className="md:hidden sticky top-0 z-20 min-h-[44px] ios-safe-pt px-4 bg-[var(--ig-primary-bg)] border-b border-[var(--ig-separator)] flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label={t.more.back}
            className="w-8 h-8 -ml-1.5 flex items-center justify-center text-[var(--ig-primary-text)] active:opacity-60"
          >
            <SettingsBackChevronIcon size={24} />
          </button>
          <span className="font-semibold text-[16px]">Instagram</span>
          <span className="w-8" />
        </header>
      )}

      {/* Mathematically Centered Official 2026 Not-Found Content Block */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="w-full max-w-[540px] flex flex-col items-center">
          {/* Official Minimal Outline Broken-Link Emblem */}
          <div className="w-[72px] h-[72px] rounded-full border-2 border-[var(--ig-primary-text)]/80 flex items-center justify-center mb-6 text-[var(--ig-primary-text)]">
            <svg
              width="34"
              height="34"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              <line x1="2" y1="2" x2="22" y2="22" />
            </svg>
          </div>

          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-[-0.015em] leading-[30px] mb-3">
            {heading}
          </h1>

          <p className="text-[15px] leading-[22px] text-[var(--ig-secondary-text)]">
            {desc}{" "}
            <Link
              href="/"
              className="text-[var(--ig-link-text)] hover:text-[var(--ig-link-hover)] hover:underline font-medium"
            >
              {backText}
            </Link>
          </p>

          <Link
            href="/"
            className="mt-7 inline-flex items-center justify-center h-[36px] px-5 rounded-[8px] bg-[var(--ig-secondary-bg)] hover:bg-[var(--ig-highlight-hover)] text-[14px] font-semibold text-[var(--ig-primary-text)] transition-colors"
          >
            {backText}
          </Link>
        </div>
      </div>

      {/* Official Bottom Global Meta Footer */}
      <SettingsFooter />
    </div>
  );
}
