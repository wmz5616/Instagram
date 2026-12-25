"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import {
  InstagramGradientIcon,
  MetaWordmarkIcon,
} from "@/components/icons/InstagramIcons";
import { LanguageSelect } from "@/components/common/LanguageSelect";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { t, locale } = useApp();

  const [identifier, setIdentifier] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [codeNotice, setCodeNotice] = useState("");
  const [successNotice, setSuccessNotice] = useState("");
  const [sendingCode, setSendingCode] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSendCode = async () => {
    setError("");
    setCodeNotice("");
    const trimmed = identifier.trim();
    if (!trimmed) {
      setError(t.auth.enterIdentifierFirst);
      return;
    }
    setSendingCode(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: trimmed, locale }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.auth.sendCodeFailed);
        return;
      }
      const notice = data.maskedEmail
        ? t.auth.resetCodeSentTo.replace("{email}", data.maskedEmail)
        : t.auth.codeSentNotice;
      setCodeNotice(notice);
      setCountdown(60);
    } catch {
      setError(t.auth.sendCodeFailed);
    } finally {
      setSendingCode(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessNotice("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          code: code.trim(),
          newPassword,
          locale,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.auth.sendCodeFailed);
        return;
      }
      setSuccessNotice(t.auth.resetPasswordSuccess);
      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch {
      setError(t.auth.sendCodeFailed);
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
            {t.auth.resetPasswordTitle}
          </h1>
          <p className="text-center text-[14px] text-[var(--ig-secondary-text)] leading-[20px] mb-7">
            {t.auth.resetPasswordSubtitle}
          </p>

          <form onSubmit={handleSubmit} className="w-full space-y-3">
            <input
              type="text"
              name="identifier"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={t.auth.identifierPlaceholder}
              required
              className="w-full h-[52px] px-4 rounded-[12px] border border-[var(--ig-stroke)] bg-[var(--ig-elevated-bg)]/45 text-[15px] outline-none focus:border-[var(--ig-primary-text)] transition-colors"
            />
            <div className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                name="verification-code"
                autoComplete="one-time-code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder={t.auth.verificationCode}
                required
                className="flex-1 min-w-0 h-[52px] px-4 rounded-[12px] border border-[var(--ig-stroke)] bg-[var(--ig-elevated-bg)]/45 text-[15px] outline-none focus:border-[var(--ig-primary-text)] transition-colors"
              />
              <button
                type="button"
                onClick={handleSendCode}
                disabled={sendingCode || countdown > 0 || !identifier.trim()}
                className="shrink-0 h-[52px] px-4 rounded-[12px] border border-[var(--ig-stroke)] bg-[var(--ig-secondary-bg)] hover:bg-[var(--ig-highlight-hover)] text-[14px] font-semibold text-[var(--ig-primary-text)] transition-colors disabled:opacity-50"
              >
                {sendingCode
                  ? t.auth.sendingCode
                  : countdown > 0
                  ? t.auth.resendCode.replace("{seconds}", String(countdown))
                  : t.auth.sendCode}
              </button>
            </div>
            {codeNotice && (
              <p className="text-[12px] text-[#0095F6] px-1">{codeNotice}</p>
            )}

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="new-password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={t.auth.newPasswordPlaceholder}
                required
                minLength={6}
                className="w-full h-[52px] pl-4 pr-16 rounded-[12px] border border-[var(--ig-stroke)] bg-[var(--ig-elevated-bg)]/45 text-[15px] outline-none focus:border-[var(--ig-primary-text)] transition-colors"
              />
              {newPassword.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[13px] font-semibold text-[var(--ig-primary-text)] hover:opacity-75"
                >
                  {showPassword ? t.auth.hidePassword : t.auth.showPassword}
                </button>
              )}
            </div>

            {error && (
              <p className="text-[13px] text-center text-[var(--ig-destructive)] pt-1">
                {error}
              </p>
            )}

            {successNotice && (
              <p className="text-[13px] text-center text-[#1CD14F] font-medium pt-1">
                {successNotice}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !identifier.trim() || code.length !== 6 || newPassword.length < 6}
              className="w-full h-[44px] rounded-full bg-[#0064E0] hover:bg-[#0057C2] text-white text-[15px] font-semibold transition-colors disabled:opacity-45 !mt-4"
            >
              {submitting ? t.auth.resettingPassword : t.auth.resetPasswordBtn}
            </button>
          </form>

          <Link
            href="/login"
            className="w-full h-[44px] rounded-full mt-4 border border-[var(--ig-primary-button)] text-[var(--ig-link-text)] hover:bg-[var(--ig-primary-button)]/10 text-[15px] font-semibold flex items-center justify-center transition-colors"
          >
            {t.auth.backToLogin}
          </Link>

          <div className="mt-8 text-[var(--ig-secondary-text)]">
            <MetaWordmarkIcon />
          </div>
        </div>
      </div>

      <footer className="py-6 px-4 text-center text-[12px] text-[var(--ig-secondary-text)]">
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mb-3">
          {footerLinks.map((item) => (
            <span key={item} className="hover:underline cursor-pointer">
              {item}
            </span>
          ))}
        </div>
        <div className="flex items-center justify-center gap-4">
          <LanguageSelect />
          <span>© {new Date().getFullYear()} Instagram from Meta</span>
        </div>
      </footer>
    </div>
  );
}
