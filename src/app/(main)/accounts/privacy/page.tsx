"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { IgSwitch } from "@/components/settings/IgSwitch";

export default function AccountPrivacyPage() {
  const router = useRouter();
  const { user, authLoading, t, refreshMe } = useApp();
  const [isPrivate, setIsPrivate] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      setIsPrivate(Boolean(user.isPrivate));
    }
  }, [user, authLoading, router]);

  const handleToggle = async (next: boolean) => {
    setIsPrivate(next);
    setSaving(true);
    try {
      await fetch("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPrivate: next }),
      });
      await refreshMe();
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;
  const p = t.settings.privacyPage;

  return (
    <div className="w-full max-w-[610px]">
      <h2 className="hidden lg:block text-[21px] font-bold leading-[25px] text-[var(--ig-primary-text)] mb-8">
        {p.title}
      </h2>

      <div className="flex items-center justify-between gap-4 px-5 min-h-[70px] py-4 rounded-[20px] border border-[var(--ig-separator)] mb-6">
        <span className="text-[16px] leading-[20px] text-[var(--ig-primary-text)]">
          {p.privateAccount}
        </span>
        <IgSwitch
          checked={isPrivate}
          disabled={saving}
          onChange={handleToggle}
          ariaLabel={p.privateAccount}
        />
      </div>

      <div className="space-y-4 text-[12px] leading-[17px] text-[var(--ig-secondary-text)]">
        <p>{p.publicNote}</p>
        <p>
          {p.privateNote}{" "}
          <span className="text-[var(--ig-link-text)] hover:underline cursor-pointer">
            {t.settings.edit.learnMore}
          </span>
        </p>
      </div>
    </div>
  );
}
