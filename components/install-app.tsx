"use client";

import { usePWAInstall } from "@/hooks/installation";
import { Button } from "@heroui/react";

export function InstallApp() {
  const { canInstall, install} = usePWAInstall();

  if (!canInstall) return null;

  return (
    <Button onClick={install} className='inline lg:hidden'>
      Install Application
    </Button>
  );
}