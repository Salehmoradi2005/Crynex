"use client";

import { usePWAInstall } from "@/hooks/installation";

export function InstallApp() {
  const { canInstall, install } = usePWAInstall();

  if (!canInstall) return null;

  return (
    <button onClick={install}>
      Install Application
    </button>
  );
}