import React from "react";
import { SettingsShell } from "@/components/settings/SettingsShell";

export default function LanguageSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SettingsShell>{children}</SettingsShell>;
}
