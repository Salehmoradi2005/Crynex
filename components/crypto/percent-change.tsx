import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { formatPercent, trendClass } from "@/lib/utils/format";

export function PercentChange({ value }: { value: number | null | undefined }) {
  const Icon = !value ? null : value > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`tabular inline-flex items-center gap-0.5 ${trendClass(value)}`}>
      {Icon ? <Icon className="size-3.5" aria-hidden /> : null}
      {formatPercent(value)}
    </span>
  );
}
