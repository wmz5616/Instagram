"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import {
  InstagramGradientIcon,
  MetaWordmarkIcon,
} from "@/components/icons/InstagramIcons";
import { LanguageSelect } from "@/components/common/LanguageSelect";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshMe, t } = useApp();

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, fullName, username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.auth.signUpFailed);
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
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-[380px] flex flex-col items-center">
          <div className="mb-5">
            <InstagramGradientIcon size={56} />
          </div>

          <h1 className="text-[20px] font-semibold text-center mb-2">
            {t.auth.createNewAccount}
          </h1>
          <p className="text-center text-[14px] text-[var(--ig-secondary-text)] leading-[20px] mb-7">
            {t.auth.signUpHeading}
          </p>

          <form onSubmit={handleSubmit} className="w-full space-y-3">
            <input
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.auth.email}
              required
              className="w-full h-[52px] px-4 rounded-[12px] border border-[var(--ig-stroke)] bg-[var(--ig-elevated-bg)]/45 text-[15px] outline-none focus:border-[var(--ig-primary-text)] transition-colors"
            />
            <input
              type="text"
              name="name"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t.auth.fullName}
              required
              className="w-full h-[52px] px-4 rounded-[12px] border border-[var(--ig-stroke)] bg-[var(--ig-elevated-bg)]/45 text-[15px] outline-none focus:border-[var(--ig-primary-text)] transition-colors"
            />
            <input
              type="text"
              name="username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t.auth.username}
              required
              className="w-full h-[52px] px-4 rounded-[12px] border border-[var(--ig-stroke)] bg-[var(--ig-elevated-bg)]/45 text-[15px] outline-none focus:border-[var(--ig-primary-text)] transition-colors"
            />
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="new-password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.auth.passwordMin}
                required
                className="w-full h-[52px] pl-4 pr-16 rounded-[12px] border border-[var(--ig-stroke)] bg-[var(--ig-elevated-bg)]/45 text-[15px] outline-none focus:border-[var(--ig-primary-text)] transition-colors"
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

            <p className="text-[12px] text-center text-[var(--ig-secondary-text)] py-1.5 leading-[17px]">
              {t.auth.signUpNotice}
            </p>

            <button
              type="submit"
              disabled={submitting || !email || !fullName || !username || !password}
              className="w-full h-[44px] rounded-full bg-[#0064E0] hover:bg-[#0057C2] text-white text-[15px] font-semibold transition-colors disabled:opacity-50"
            >
              {submitting ? t.auth.creatingAccount : t.auth.signUp}
            </button>
          </form>

          {error && (
            <p className="mt-4 text-[13px] text-center text-[var(--ig-destructive)]">
              {error}
            </p>
          )}

          <Link
            href="/login"
            className="w-full h-[44px] rounded-full mt-7 border border-[var(--ig-primary-button)] text-[var(--ig-link-text)] hover:bg-[var(--ig-primary-button)]/10 text-[15px] font-semibold flex items-center justify-center transition-colors"
          >
            {t.auth.haveAccount} {t.auth.login}
          </Link>

          <div className="mt-5 text-[var(--ig-primary-text)]/80">
            <MetaWordmarkIcon height={13} />
          </div>
        </div>
      </div>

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
    </div>
  );
}
