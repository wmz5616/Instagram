"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { UserAvatar } from "@/components/common/UserAvatar";
import {
  CloseIcon,
  VerifiedBadgeIcon,
  CheckCircleSolidIcon,
} from "@/components/icons/InstagramIcons";
import type { UserSummary } from "@/types/instagram";

interface AccountSwitcherModalProps {
  open: boolean;
  onClose: () => void;
}

let cachedAccounts: UserSummary[] | null = null;

export function AccountSwitcherModal({ open, onClose }: AccountSwitcherModalProps) {
  const { user, switchAccount, t } = useApp();
  const [accounts, setAccounts] = useState<UserSummary[]>(cachedAccounts || []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (!cachedAccounts) setLoading(true);
    fetch("/api/auth/switch", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const list = data?.accounts || [];
        cachedAccounts = list;
        setAccounts(list);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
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

  return (
    <div
      className="fixed inset-0 z-50 bg-[var(--ig-overlay)] flex items-end md:items-center justify-center p-0 md:p-4"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-[548px] rounded-t-[24px] md:rounded-[24px] bg-[var(--ig-elevated-bg)] border-t md:border border-[var(--ig-subtle-border)] overflow-hidden"
        style={{ boxShadow: "var(--ig-shadow)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-[var(--ig-secondary-text)]/40" />
        </div>

        <div className="relative h-[56px] px-5 border-b border-[var(--ig-elevated-separator)] flex items-center justify-center">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.feed.cancel}
            className="absolute left-5 p-1 text-[var(--ig-primary-text)] hover:opacity-70"
          >
            <CloseIcon size={20} />
          </button>
          <span className="font-bold text-[16px] text-[var(--ig-primary-text)]">
            {t.more.switchAccounts}
          </span>
        </div>

        <div className="max-h-[55vh] md:max-h-[320px] overflow-y-auto py-3 px-4">
          {loading ? (
            <div className="p-2 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3.5 px-2 py-2">
                  <div className="w-[56px] h-[56px] rounded-full ig-skeleton shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="w-28 h-3.5 rounded ig-skeleton" />
                    <div className="w-20 h-3 rounded ig-skeleton" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-1">
              {accounts.map((acc) => {
                const isCurrent = user?.id === acc.id;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={async () => {
                      if (!isCurrent) {
                        await switchAccount(acc.username);
                      }
                      onClose();
                    }}
                    className="flex items-center justify-between w-full px-3 py-2.5 rounded-[12px] hover:bg-[var(--ig-hover-bg)] text-left transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <UserAvatar src={acc.avatarUrl} alt={acc.username} size={56} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 font-semibold text-[15px] leading-[20px] text-[var(--ig-primary-text)] truncate">
                          <span className="truncate">{acc.username}</span>
                          {acc.isVerified && <VerifiedBadgeIcon size={14} className="shrink-0" />}
                        </div>
                        {acc.fullName && (
                          <div className="text-[13px] text-[var(--ig-secondary-text)] truncate mt-0.5">
                            {acc.fullName}
                          </div>
                        )}
                      </div>
                    </div>
                    {isCurrent && (
                      <CheckCircleSolidIcon
                        size={24}
                        className="text-[var(--ig-primary-text)] shrink-0 ml-3"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-6 pt-2 pb-6">
          <Link
            href="/login"
            onClick={onClose}
            className="flex items-center justify-center w-full h-[44px] rounded-[12px] bg-[var(--ig-secondary-bg)] hover:bg-[var(--ig-highlight-hover)] text-[15px] font-semibold text-[var(--ig-primary-text)] transition-colors"
          >
            {t.more.loginExistingAccount}
          </Link>
        </div>
      </div>
    </div>
  );
}
