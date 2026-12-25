"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import {
  InstagramGradientIcon,
  MetaWordmarkIcon,
  SettingsGearIcon,
  BackArrowIcon,
  CloseIcon,
  HeartIcon,
  VerifiedBadgeIcon,
} from "@/components/icons/InstagramIcons";
import { UserAvatar } from "@/components/common/UserAvatar";
import { LanguageSelect } from "@/components/common/LanguageSelect";
import { useModalEffect } from "@/hooks/useModalEffect";
import type { UserSummary } from "@/types/instagram";

const FALLBACK_SHOWCASE = {
  cards: [
    "/images/login/card-1.jpg",
    "/images/login/card-2.jpg",
    "/images/login/card-3.jpg",
  ],
  badgeAvatar: "/images/login/avatar.jpg",
  reactions: ["😍", "✨", "🔥"],
};

export default function LoginPage() {
  const router = useRouter();
  const { refreshMe, t, locale } = useApp();

  const [savedAccounts, setSavedAccounts] = useState<UserSummary[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [mode, setMode] = useState<"saved" | "form">("form");
  const [manageOpen, setManageOpen] = useState(false);

  useModalEffect(manageOpen, () => setManageOpen(false));

  const [showcase, setShowcase] = useState<{
    cards: string[];
    badgeAvatar: string;
    reactions: string[];
  }>(FALLBACK_SHOWCASE);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const identifierRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [forgotNotice, setForgotNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/auth/switch", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        const list: UserSummary[] = data.accounts || [];
        setSavedAccounts(list);
        if (list.length > 0) {
          setMode("saved");
        }
      })
      .catch(() => {});

    let prevParam = "";
    try {
      const prev = sessionStorage.getItem("ig_login_showcase_prev");
      if (prev) prevParam = `?exclude=${encodeURIComponent(prev)}`;
    } catch {
      // ignore storage errors
    }

    fetch(`/api/auth/showcase${prevParam}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.cards) && data.cards.length > 0) {
          const mergedCards = [
            data.cards[0] || FALLBACK_SHOWCASE.cards[0],
            data.cards[1] || FALLBACK_SHOWCASE.cards[1],
            data.cards[2] || FALLBACK_SHOWCASE.cards[2],
          ];
          setShowcase({
            cards: mergedCards,
            badgeAvatar: data.badgeAvatar || FALLBACK_SHOWCASE.badgeAvatar,
            reactions: Array.isArray(data.reactions) ? data.reactions : FALLBACK_SHOWCASE.reactions,
          });
          try {
            sessionStorage.setItem("ig_login_showcase_prev", data.cards.join(","));
          } catch {
            // ignore storage errors
          }
        }
      })
      .catch(() => {});
  }, []);

  const activeAccount = savedAccounts[selectedIndex] || savedAccounts[0] || null;

  const handleContinueSaved = async (username?: string) => {
    const target = username || activeAccount?.username;
    if (!target) return;
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: target }),
      });
      if (res.ok) {
        await refreshMe();
        router.push("/");
      } else {
        setError(t.auth.invalidCredentials);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const actualIdentifier = (identifierRef.current?.value ?? identifier).trim();
    const actualPassword = passwordRef.current?.value ?? password;
    if (!actualIdentifier || !actualPassword) {
      setError(t.auth.invalidCredentials);
      return;
    }
    setError("");
    setForgotNotice(false);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: actualIdentifier, password: actualPassword, locale }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.auth.invalidCredentials);
        return;
      }
      await refreshMe();
      router.push("/");
    } finally {
      setSubmitting(false);
    }
  };

  const footerLinks = t.settings.footerLinks;

  return (
    <div className="min-h-screen bg-[var(--ig-primary-bg)] text-[var(--ig-primary-text)] flex flex-col">
      {/* Official 2026 Split-Screen Main Area */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Left Brand & Fanned Stories Showcase (Desktop lg+) */}
        <section className="hidden lg:flex lg:flex-1 flex-col relative bg-[var(--ig-primary-bg)] px-10 xl:px-16 py-10 overflow-hidden select-none">
          {/* Top-left Official 2026 Gradient Camera Glyph */}
          <div className="shrink-0">
            <InstagramGradientIcon size={54} />
          </div>

          {/* Centered Display Headline + 3-Card Fanned Stories Artwork */}
          <div className="flex-1 flex flex-col items-center justify-center -mt-6">
            <h1 className="text-[36px] xl:text-[42px] font-bold leading-[1.28] tracking-[-0.015em] text-center max-w-[520px] mb-10">
              <span>{t.auth.heroPrefix}</span>
              <span className="bg-gradient-to-r from-[#FF7A00] via-[#FF0169] to-[#D300C5] bg-clip-text text-transparent">
                {t.auth.heroHighlight}
              </span>
              <span>{t.auth.heroSuffix}</span>
              {t.auth.heroLine2 && (
                <>
                  <br />
                  <span>{t.auth.heroLine2}</span>
                </>
              )}
            </h1>

            {/* 3-Card Fanned Stories Composition (dynamically randomized from DB on every refresh) */}
            <div className="relative w-[430px] h-[360px] flex items-center justify-center">
              {/* Left Tilted Story Card */}
              <div className="absolute left-5 top-12 w-[150px] h-[255px] rounded-[20px] overflow-hidden border border-white/15 bg-[#161b22] shadow-2xl -rotate-[8deg]">
                {showcase.cards[0] ? (
                  <img
                    src={showcase.cards[0]}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full ig-skeleton" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15" />
              </div>

              {/* Floating Gradient Heart Sticker (Left) */}
              <div className="absolute left-0 bottom-20 z-20 -rotate-12 drop-shadow-[0_10px_20px_rgba(255,1,105,0.45)]">
                <svg width="46" height="46" viewBox="0 0 24 24" aria-hidden="true">
                  <defs>
                    <linearGradient id="ig-login-heart" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FF7A00" />
                      <stop offset="55%" stopColor="#FF0169" />
                      <stop offset="100%" stopColor="#D300C5" />
                    </linearGradient>
                  </defs>
                  <path
                    fill="url(#ig-login-heart)"
                    d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                  />
                </svg>
              </div>

              {/* Right Tilted Story Card */}
              <div className="absolute right-5 top-12 w-[150px] h-[255px] rounded-[20px] overflow-hidden border border-white/15 bg-[#161b22] shadow-2xl rotate-[8deg]">
                {showcase.cards[2] ? (
                  <img
                    src={showcase.cards[2]}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full ig-skeleton" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2">
                  <div className="flex-1 h-6 rounded-full border border-white/65" />
                  <HeartIcon size={15} className="text-white/90 shrink-0" />
                </div>
              </div>

              {/* Floating Close Friends Green Star Pill (Right) */}
              <div className="absolute right-1 top-20 z-20 rotate-[6deg] flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1CD14F] text-white shadow-[0_8px_20px_rgba(28,209,79,0.4)]">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
                </svg>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>

              {/* Floating Circular Story Avatar Ring (Bottom-Right) */}
              <div className="absolute right-2 bottom-16 z-20 w-[56px] h-[56px] rounded-full p-[2.5px] bg-gradient-to-tr from-[#FFD600] via-[#FF0169] to-[#D300C5] shadow-xl">
                <div className="w-full h-full rounded-full overflow-hidden border-2 border-[var(--ig-primary-bg)] bg-[var(--ig-secondary-bg)]">
                  {showcase.badgeAvatar && (
                    <img
                      src={showcase.badgeAvatar}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              </div>

              {/* Center Upright Story Card (Front) */}
              <div className="relative z-10 w-[205px] h-[345px] rounded-[24px] overflow-hidden border border-white/20 bg-[#161b22] shadow-[0_24px_64px_rgba(0,0,0,0.7)]">
                {showcase.cards[1] ? (
                  <img
                    src={showcase.cards[1]}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full ig-skeleton" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/25" />

                {/* Top Story Progress Bars */}
                <div className="absolute top-3 left-3 right-3 flex gap-1.5">
                  <div className="h-[2.5px] flex-1 rounded-full bg-white" />
                  <div className="h-[2.5px] flex-1 rounded-full bg-white/40" />
                  <div className="h-[2.5px] flex-1 rounded-full bg-white/40" />
                </div>

                {/* Bottom Reply Input Pill + Heart */}
                <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center gap-2.5">
                  <div className="flex-1 h-8 rounded-full border border-white/80 bg-black/15 backdrop-blur-[2px]" />
                  <HeartIcon size={20} className="text-white shrink-0" />
                </div>
              </div>

              {/* Floating Reaction Pill (Top-Left of Center Card) */}
              <div className="absolute left-14 top-4 z-20 -rotate-[6deg] bg-white text-[#111] rounded-full px-3.5 py-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.45)] flex items-center gap-1.5 text-[16px] leading-none">
                {showcase.reactions.map((emoji, i) => (
                  <span key={`${emoji}-${i}`}>{emoji}</span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Right Auth Panel (Official 2026 Elevated Surface) */}
        <section className="flex-1 lg:flex-none lg:w-[460px] xl:w-[560px] shrink-0 lg:border-l border-[var(--ig-separator)] bg-[var(--ig-primary-bg)] lg:bg-[var(--ig-elevated-bg)]/55 flex flex-col items-center justify-center px-6 sm:px-12 py-12 relative">
          {/* Mobile Brand Glyph */}
          <div className="lg:hidden mb-8">
            <InstagramGradientIcon size={58} />
          </div>

          {mode === "saved" && activeAccount ? (
            <div className="w-full max-w-[380px] flex flex-col items-center">
              {/* Top-Right Gear Button (Manage / Switch Saved Profiles) */}
              <button
                type="button"
                onClick={() => setManageOpen(true)}
                aria-label={t.auth.manageProfiles}
                className="absolute top-6 right-6 w-9 h-9 rounded-full flex items-center justify-center text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)] transition-colors"
              >
                <SettingsGearIcon size={22} />
              </button>

              {/* Saved Profile Large Circular Avatar */}
              <button
                type="button"
                onClick={() => handleContinueSaved()}
                disabled={submitting}
                className="group relative w-[164px] h-[164px] rounded-full overflow-hidden ring-1 ring-[var(--ig-subtle-border)] shadow-lg transition-transform active:scale-[0.98]"
              >
                <UserAvatar
                  src={activeAccount.avatarUrl}
                  alt={activeAccount.username}
                  size={164}
                  className="!border-0"
                />
              </button>

              <div className="mt-5 mb-7 text-[18px] font-semibold flex items-center gap-1.5">
                <span>{activeAccount.username}</span>
                {activeAccount.isVerified && <VerifiedBadgeIcon size={15} />}
              </div>

              {error && (
                <p className="mb-4 text-xs text-center text-[var(--ig-destructive)]">
                  {error}
                </p>
              )}

              {/* Primary Pill CTA: 继续 / Continue */}
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleContinueSaved()}
                className="w-full h-[44px] rounded-full bg-[#0064E0] hover:bg-[#0057C2] text-white text-[15px] font-semibold transition-colors disabled:opacity-60"
              >
                {submitting ? t.auth.loggingIn : t.auth.continueBtn}
              </button>

              {/* Secondary Pill CTA: 使用其他主页 / Use another profile */}
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setForgotNotice(false);
                  setMode("form");
                }}
                className="w-full h-[44px] rounded-full mt-3 bg-[var(--ig-secondary-bg)] hover:bg-[var(--ig-highlight-hover)] text-[var(--ig-primary-text)] text-[15px] font-semibold transition-colors"
              >
                {t.auth.useAnotherProfile}
              </button>

              {/* Outlined Pill CTA: 创建新账户 / Create new account */}
              <Link
                href="/register"
                className="w-full h-[44px] rounded-full mt-8 border border-[var(--ig-primary-button)] text-[var(--ig-link-text)] hover:bg-[var(--ig-primary-button)]/10 text-[15px] font-semibold flex items-center justify-center transition-colors"
              >
                {t.auth.createNewAccount}
              </Link>

              <div className="mt-5 text-[var(--ig-primary-text)]/80">
                <MetaWordmarkIcon height={13} />
              </div>
            </div>
          ) : (
            <div className="w-full max-w-[380px] flex flex-col">
              {/* Back to Saved Profile View */}
              {savedAccounts.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setForgotNotice(false);
                    setMode("saved");
                  }}
                  aria-label={t.more.back}
                  className="self-start mb-4 -ml-2 w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--ig-hover-bg)] transition-colors"
                >
                  <BackArrowIcon size={20} />
                </button>
              )}

              <h2 className="text-[20px] font-semibold mb-6">
                {t.auth.loginHeading}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-3">
                <input
                  ref={identifierRef}
                  id="login-identifier"
                  name="username"
                  autoComplete="username"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  onBlur={(e) => setIdentifier(e.currentTarget.value)}
                  placeholder={t.auth.usernameOrEmail}
                  className="w-full h-[52px] px-4 rounded-[12px] border border-[var(--ig-stroke)] bg-[var(--ig-primary-bg)]/70 text-[15px] outline-none focus:border-[var(--ig-primary-text)] transition-colors"
                />

                <div className="relative">
                  <input
                    ref={passwordRef}
                    id="login-password"
                    name="password"
                    autoComplete="current-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onBlur={(e) => setPassword(e.currentTarget.value)}
                    placeholder={t.auth.password}
                    className="w-full h-[52px] pl-4 pr-16 rounded-[12px] border border-[var(--ig-stroke)] bg-[var(--ig-primary-bg)]/70 text-[15px] outline-none focus:border-[var(--ig-primary-text)] transition-colors"
                  />
                  {password.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[13px] font-semibold text-[var(--ig-primary-text)] hover:opacity-75"
                    >
                      {showPassword ? t.auth.hidePassword : t.auth.showPassword}
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-[44px] mt-1 rounded-full bg-[#0064E0] hover:bg-[#0057C2] text-white text-[15px] font-semibold transition-colors disabled:opacity-50"
                >
                  {submitting ? t.auth.loggingIn : t.auth.login}
                </button>
              </form>

              {error && (
                <p className="mt-4 text-[13px] text-center text-[var(--ig-destructive)]">
                  {error}
                </p>
              )}

              <Link
                href="/forgot-password"
                className="mt-5 text-[14px] font-medium text-center text-[var(--ig-primary-text)] hover:opacity-75"
              >
                {t.auth.forgotPassword}
              </Link>

              <Link
                href="/register"
                className="w-full h-[44px] rounded-full mt-10 border border-[var(--ig-primary-button)] text-[var(--ig-link-text)] hover:bg-[var(--ig-primary-button)]/10 text-[15px] font-semibold flex items-center justify-center transition-colors"
              >
                {t.auth.createNewAccount}
              </Link>

              <div className="mt-5 flex justify-center text-[var(--ig-primary-text)]/80">
                <MetaWordmarkIcon height={13} />
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Official Full-Width Bottom Global Footer */}
      <footer className="border-t border-[var(--ig-separator)] bg-[var(--ig-primary-bg)] py-6 px-4 text-[12px] text-[var(--ig-secondary-text)]">
        <div className="max-w-[1100px] mx-auto flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
            {footerLinks.map((label) => (
              <span key={label} className="hover:underline cursor-default">
                {label}
              </span>
            ))}
          </div>
          <div className="flex items-center justify-center gap-4">
            <LanguageSelect />
            <span>{t.auth.footerNote}</span>
          </div>
        </div>
      </footer>

      {/* Manage / Switch Saved Profiles Modal (triggered by Top-Right Gear Icon) */}
      {manageOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
          onClick={() => setManageOpen(false)}
        >
          <div
            className="w-full max-w-[380px] rounded-[16px] bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-[48px] px-4 border-b border-[var(--ig-separator)] flex items-center justify-between">
              <div className="w-6" />
              <h3 className="text-[15px] font-semibold">{t.auth.chooseProfile}</h3>
              <button
                type="button"
                onClick={() => setManageOpen(false)}
                aria-label={t.more.back}
                className="w-6 h-6 flex items-center justify-center hover:opacity-70"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <div className="p-2 max-h-[320px] overflow-y-auto">
              {savedAccounts.map((acc, idx) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => {
                    setSelectedIndex(idx);
                    setManageOpen(false);
                  }}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-[10px] hover:bg-[var(--ig-hover-bg)] text-left transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar src={acc.avatarUrl} alt={acc.username} size={42} />
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold flex items-center gap-1 truncate">
                        <span className="truncate">{acc.username}</span>
                        {acc.isVerified && <VerifiedBadgeIcon size={12} />}
                      </div>
                      <div className="text-[12px] text-[var(--ig-secondary-text)] truncate">
                        {acc.fullName}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                      idx === selectedIndex
                        ? "bg-[#0064E0] border-[#0064E0] text-white"
                        : "border-[var(--ig-secondary-text)]"
                    }`}
                  >
                    {idx === selectedIndex && (
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
