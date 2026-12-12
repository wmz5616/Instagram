"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { CloseIcon, ChevronLeftIcon } from "@/components/icons/InstagramIcons";
import type { UserSettingsData } from "@/types/instagram";

interface ReportProblemModalProps {
  open: boolean;
  onClose: () => void;
}

export function ReportProblemModal({ open, onClose }: ReportProblemModalProps) {
  const { user, refreshMe, t, locale } = useApp();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [includeDiagnostics, setIncludeDiagnostics] = useState(true);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setStep(1);
      setIncludeDiagnostics(true);
      setText("");
      setSubmitted(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isZh = locale === "zh-CN" || locale === "zh-TW";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      if (user) {
        const existing = ((user.settingsJson as UserSettingsData | null)?.supportTickets || []) as Array<{
          id: string;
          text: string;
          createdAt: string;
          status: string;
        }>;
        const payloadText = includeDiagnostics
          ? `[diagnostics] ${text.trim()}`
          : text.trim();
        const nextTickets = [
          {
            id: `tkt_${Date.now()}`,
            text: payloadText,
            createdAt: new Date().toISOString(),
            status: "received",
          },
          ...existing,
        ].slice(0, 30);

        await fetch("/api/users/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ settingsJson: { supportTickets: nextTickets } }),
        });
        await refreshMe();
      }
      setSubmitted(true);
      setText("");
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[var(--ig-overlay)] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[548px] rounded-[24px] bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)] overflow-hidden text-[var(--ig-primary-text)]"
        style={{ boxShadow: "var(--ig-shadow)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-[56px] px-5 flex items-center justify-center">
          {step === 1 || submitted ? (
            <button
              type="button"
              onClick={onClose}
              aria-label={t.feed.cancel}
              className="absolute left-5 p-1 text-[var(--ig-primary-text)] hover:opacity-70"
            >
              <CloseIcon size={20} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStep(step === 3 ? 2 : 1)}
              aria-label={t.more.back}
              className="absolute left-5 p-1 text-[var(--ig-primary-text)] hover:opacity-70"
            >
              <ChevronLeftIcon size={22} />
            </button>
          )}
          <h3 className="text-[16px] font-bold">
            {step === 1
              ? isZh
                ? "向 Instagram 提供反馈"
                : "Give feedback to Instagram"
              : t.more.reportProblem}
          </h3>
        </div>

        {step === 1 ? (
          <div className="px-6 pt-2 pb-6 space-y-4">
            <p className="text-[14px] leading-[20px] text-[var(--ig-primary-text)]">
              <strong className="font-semibold">Looking for support?</strong> Check out our{" "}
              <a
                href="/settings/help"
                className="text-[var(--ig-link-text)] hover:underline"
              >
                Help Center
              </a>{" "}
              for quick answers and AI assistance — the solution you need is just a click away.
            </p>
            <p className="text-[14px] leading-[20px] text-[var(--ig-primary-text)]">
              If you&apos;re looking for help with specific products, please navigate to{" "}
              <a
                href="https://www.facebook.com/help"
                target="_blank"
                rel="noreferrer"
                className="text-[var(--ig-link-text)] hover:underline"
              >
                Facebook
              </a>
              ,{" "}
              <a
                href="https://help.instagram.com/threads"
                target="_blank"
                rel="noreferrer"
                className="text-[var(--ig-link-text)] hover:underline"
              >
                Threads
              </a>
              ,{" "}
              <a
                href="https://faq.whatsapp.com"
                target="_blank"
                rel="noreferrer"
                className="text-[var(--ig-link-text)] hover:underline"
              >
                WhatsApp
              </a>{" "}
              to get help.
            </p>
            <p className="text-[14px] leading-[20px] text-[var(--ig-secondary-text)]">
              {isZh
                ? "如果仍无法解决问题，请提交漏洞报告。我们很乐意提供帮助！"
                : "If you still can't resolve the issue, please submit a bug report. We're happy to help!"}
            </p>

            <div className="pt-2 space-y-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full h-[44px] rounded-[12px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white text-[15px] font-semibold transition-colors"
              >
                Continue to report
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-1.5 text-[14px] font-semibold text-[var(--ig-link-text)] hover:text-[var(--ig-link-hover)]"
              >
                {t.feed.cancel}
              </button>
            </div>
          </div>
        ) : step === 2 ? (
          <div className="px-6 pt-2 pb-6 space-y-4">
            <h4 className="text-[16px] font-semibold text-[var(--ig-primary-text)]">
              {isZh
                ? "是否在报告中包含完整日志和诊断信息？"
                : "Include complete logs and diagnostics in your report?"}
            </h4>
            <p className="text-[14px] leading-[20px] text-[var(--ig-secondary-text)]">
              {isZh
                ? "你的设备、账户和当前应用状态的相关信息将自动包含在此报告中，以帮助我们更快定位并修复问题。"
                : "Information about your device, account, and this app related to the issue will be automatically included in this report to help us understand and fix it."}
            </p>

            <div className="pt-2 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setIncludeDiagnostics(true);
                  setStep(3);
                }}
                className="w-full h-[44px] rounded-[12px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white text-[15px] font-semibold transition-colors"
              >
                {isZh ? "包含并继续" : "Include and continue"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIncludeDiagnostics(false);
                  setStep(3);
                }}
                className="w-full h-[44px] rounded-[12px] bg-[var(--ig-secondary-bg)] hover:bg-[var(--ig-highlight-hover)] text-[var(--ig-primary-text)] text-[15px] font-semibold transition-colors"
              >
                {isZh ? "不包含并继续" : "Don't include and continue"}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="px-6 pt-2 pb-6 space-y-4">
            {submitted ? (
              <div className="py-5 text-center space-y-4">
                <p className="text-[15px] font-medium text-[var(--ig-primary-text)]">
                  {t.settings.generic.reportSuccess}
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full h-[44px] rounded-[12px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white text-[15px] font-semibold transition-colors"
                >
                  {t.settings.edit.done}
                </button>
              </div>
            ) : (
              <>
                <textarea
                  rows={5}
                  required
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={t.settings.generic.reportPlaceholder}
                  className="w-full p-3.5 rounded-[12px] border border-[var(--ig-elevated-separator)] bg-[var(--ig-primary-bg)] text-[14px] leading-[20px] text-[var(--ig-primary-text)] placeholder:text-[var(--ig-secondary-text)] outline-none focus:border-[var(--ig-primary-text)] resize-none"
                />
                <button
                  type="submit"
                  disabled={sending || !text.trim()}
                  className="w-full h-[44px] rounded-[12px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] disabled:opacity-40 text-white text-[15px] font-semibold transition-colors"
                >
                  {t.settings.generic.reportSubmit}
                </button>
              </>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
