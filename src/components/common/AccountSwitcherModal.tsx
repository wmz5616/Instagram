"use client";

import React, { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { UserAvatar } from "@/components/common/UserAvatar";
import { CloseIcon, VerifiedBadgeIcon } from "@/components/icons/InstagramIcons";
import type { UserSummary } from "@/types/instagram";

interface AccountSwitcherModalProps {
  open: boolean;
  onClose: () => void;
}

export function AccountSwitcherModal({ open, onClose }: AccountSwitcherModalProps) {
  const { user, switchAccount, t } = useApp();
  const [accounts, setAccounts] = useState<UserSummary[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetch("/api/auth/switch", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setAccounts(data?.accounts || []))
      .finally(() => setLoading(false));
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[var(--ig-overlay)] flex items-end md:items-center justify-center p-0 md:p-4"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-[380px] rounded-t-2xl md:rounded-2xl bg-[var(--ig-menu-bg)] border-t md:border border-[var(--ig-subtle-border)] overflow-hidden"
        style={{ boxShadow: "var(--ig-shadow)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="md:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-[var(--ig-secondary-text)]/40" />
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--ig-elevated-separator)]">
          <span className="w-6" />
          <span className="font-semibold text-[15px]">{t.more.switchAccounts}</span>
          <button type="button" onClick={onClose} className="p-1 hover:opacity-70">
            <CloseIcon size={16} />
          </button>
        </div>

        <div className="max-h-[55vh] md:max-h-[340px] overflow-y-auto py-1">
          {loading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full ig-skeleton" />
                  <div className="flex-1 space-y-1.5">
                    <div className="w-24 h-3 rounded ig-skeleton" />
                    <div className="w-16 h-2.5 rounded ig-skeleton" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            accounts.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={async () => {
                  await switchAccount(acc.username);
                  onClose();
                }}
                className="flex items-center justify-between w-full px-5 py-3 hover:bg-[var(--ig-hover-bg)] text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <UserAvatar src={acc.avatarUrl} alt={acc.username} size={42} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 font-semibold text-sm truncate">
                      <span className="truncate">{acc.username}</span>
                      {acc.isVerified && <VerifiedBadgeIcon size={12} />}
                    </div>
                    <div className="text-xs text-[var(--ig-secondary-text)] truncate">
                      {acc.fullName}
                    </div>
                  </div>
                </div>
                {user?.id === acc.id && (
                  <span className="text-xs font-semibold text-[var(--ig-link-text)] shrink-0">
                    {t.more.active}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
