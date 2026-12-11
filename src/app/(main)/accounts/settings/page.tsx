"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SettingsSectionView } from "@/components/settings/SettingsSectionView";

/**
 * Official `/accounts/settings` route:
 * - On mobile (< lg), SettingsShell renders the full-screen `设置与隐私` menu (9 sections, 32 items).
 * - On desktop (>= lg), automatically redirects to `/accounts/edit` so the right pane opens Edit Profile.
 */
export default function AccountsSettingsIndexPage() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth >= 1024) {
      router.replace("/accounts/edit");
    }
  }, [router]);

  return (
    <div className="hidden lg:block">
      <SettingsSectionView sectionKey="meta_accounts" />
    </div>
  );
}
