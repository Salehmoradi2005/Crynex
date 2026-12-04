"use client";

import { Button } from "@heroui/react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CoinSearch } from "@/components/crypto/coin-search-results";
import { Dialog } from "@/components/ui/dialog";

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <Button size="sm" variant="secondary" aria-label="Search all coins" onPress={() => setOpen(true)} className="flex-colitems-center">
        <Search className="size-4" aria-hidden />
        <span className="hidden sm:inline">Search</span>
        <kbd className="hidden text-xs text-muted lg:inline">Ctrl K</kbd>
      </Button>
      <Dialog isOpen={open} onOpenChange={setOpen} title="Search">
        <CoinSearch autoFocus onSelect={(coin) => { setOpen(false); router.push(`/coins/${coin.id}`); }} />
      </Dialog>
    </>
  );
}
