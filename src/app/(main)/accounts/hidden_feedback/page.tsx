"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { IgSwitch } from "@/components/settings/IgSwitch";

export default function HiddenFeedbackPage() {
  const router = useRouter();
  const { user, authLoading, t, refreshMe } = useApp();
  const [hidden, setHidden] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      setHidden(Boolean(user.hideLikeAndShareCounts));
    }
  }, [user, authLoading, router]);

  const handleToggle = async (next: boolean) => {
    setHidden(next);
    setSaving(true);
    try {
      await fetch("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hideLikeAndShareCounts: next }),
      });
      await refreshMe();
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;
  const hf = t.settings.hiddenFeedbackPage;

  return (
    <div className="w-full max-w-[610px]">
      <h2 className="hidden lg:block text-[21px] font-bold leading-[25px] text-[var(--ig-primary-text)] mb-8">
        {hf.title}
      </h2>

      <div className="flex items-center justify-between gap-4 px-5 min-h-[70px] py-4 rounded-[20px] border border-[var(--ig-separator)] mb-6">
        <span className="text-[16px] leading-[20px] text-[var(--ig-primary-text)]">
          {hf.toggleLabel}
        </span>
        <IgSwitch
          checked={hidden}
          disabled={saving}
          onChange={handleToggle}
          ariaLabel={hf.toggleLabel}
        />
      </div>

      <p className="text-[12px] leading-[17px] text-[var(--ig-secondary-text)]">
        {hf.description}{" "}
        <span className="text-[var(--ig-link-text)] hover:underline cursor-pointer">
          {t.settings.edit.learnMore}
        </span>
      </p>
    </div>
  );
}
