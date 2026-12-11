"use client";

import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { NotFoundView } from "@/components/common/NotFoundView";

export default function GlobalNotFoundPage() {
  return (
    <AppShell>
      <NotFoundView />
    </AppShell>
  );
}
