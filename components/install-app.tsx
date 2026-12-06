"use client";

import { usePWAInstall } from "@/hooks/installation";
import { Button } from "@heroui/react";

export function InstallApp() {
  const { canInstall, install} = usePWAInstall();


  return (
    <Button onClick={install} className='inline md:hidden'>
      Install Application
    </Button>
  );
}