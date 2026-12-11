import React from "react";
import { SettingsSectionView } from "@/components/settings/SettingsSectionView";

export default async function AccountsDynamicSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  return <SettingsSectionView sectionKey={section} />;
}
