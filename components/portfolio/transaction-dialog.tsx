"use client";

import { Dialog } from "@/components/ui/dialog";
import type { CoinRef } from "@/types/portfolio";
import { TransactionForm } from "./transaction-form";

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  coin?: CoinRef;
}

export function TransactionDialog({ isOpen, onOpenChange, coin }: Props) {
  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} title="Add transaction">
      <TransactionForm initialCoin={coin} onDone={() => onOpenChange(false)} />
    </Dialog>
  );
}
