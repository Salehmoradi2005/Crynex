"use client";

import { Button, Drawer } from "@heroui/react";
import { LineChart, Menu, Moon, Sun } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { OptionMenu } from "@/components/ui/option-menu";
import { REFRESH_OPTIONS, usePreferences } from "@/store/preferences";
import { CURRENCIES } from "@/types/crypto";
import { GlobalSearch } from "./global-search";
import { NavLinks } from "./nav-links";
import Image from "next/image";
import appConfig from "@/config";
import { InstallApp } from "../install-app";

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <Image className="rounded mx-3" src="/logo.webp" width={25} height={25} alt="logo" /> Crynex
    </Link>
  );
}

const Attribution = () => (
  <>
    <InstallApp />
    <br />
    <a href="https://www.coingecko.com" target="_blank" rel="noreferrer" className="text-xs text-muted hover:text-foreground">
      Data provided by CoinGecko
    </a>
    <p className=" text-gray-300">{appConfig.version}</p>
  </>
);

export function AppShell({ children }: { children: React.ReactNode }) {
  const { currency, theme, refreshSeconds, setCurrency, toggleTheme, setRefreshSeconds } = usePreferences();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 border-r border-border p-4 lg:flex justify-between">
        <div>
          <Brand />
          <div className="my-2">Menu</div>
          <NavLinks />
        </div>
        <div className="mt-auto ">

          <Attribution />
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex flex-wrap items-center gap-2 border-b border-border bg-background/95 px-4 py-3 backdrop-blur">
          <div className="flex items-center gap-2 lg:hidden">
            <Button isIconOnly size="sm" variant="ghost" aria-label="Open menu" onPress={() => setMenuOpen(true)}><Menu className="size-5" aria-hidden /></Button>
            <Drawer.Backdrop isOpen={menuOpen} onOpenChange={setMenuOpen}>
              <Drawer.Content placement="left">
                <Drawer.Dialog className="w-64">
                  <Drawer.CloseTrigger />
                  <Drawer.Header>
                    <Drawer.Heading>
                      <div className="flex items-center md:hidden">
                        <Image className="rounded mx-3" src="/logo.webp" width={25} height={25}
                          alt="logo" />
                        Crynex
                      </div>
                      <h2 className="mt-4">Menu</h2>
                    </Drawer.Heading>
                  </Drawer.Header>
                  <Drawer.Body className="flex h-full flex-col">
                    <NavLinks onNavigate={() => setMenuOpen(false)} />

                    <div className="mt-auto pt-6">
                      <Attribution />
                    </div>
                  </Drawer.Body>
                </Drawer.Dialog>
              </Drawer.Content>
            </Drawer.Backdrop>
            <span className="hidden sm:block"><Brand /></span>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <GlobalSearch />
            <OptionMenu label="Currency" value={currency} onChange={setCurrency}
              options={CURRENCIES.map((c) => ({ value: c, label: c.toUpperCase() }))} />
            <OptionMenu label="Auto-refresh" value={refreshSeconds} onChange={setRefreshSeconds}
              options={REFRESH_OPTIONS.map((s) => ({ value: s as number, label: s ? `Auto ${s / 60}m` : "Auto off" }))} />
            <Button isIconOnly size="sm" variant="ghost" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} onPress={toggleTheme}>
              {theme === "dark" ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
            </Button>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] p-4 sm:p-6">{children}</main>
        <footer className="px-6 pb-6 lg:hidden">
          <div className="flex m-auto justify-center items-center">
            <p>Developed with ❤️ by <a href="https://www.linkedin.com/in/saleh-moradi-597855187">Saleh</a></p>
          </div>
        </footer>
      </div>
    </div>
  );
}
