import { Card, Skeleton } from "@heroui/react";
import type { LucideIcon } from "lucide-react";

interface Props {
  label: string;
  value: string;
  icon: LucideIcon;
  loading?: boolean;
  footer?: React.ReactNode;
}

export function StatCard({ label, value, icon: Icon, loading, footer }: Props) {
  return (
    <Card className="gap-2 border border-border bg-gradient-to-br from-surface to-accent/5 p-4 transition-transform hover:-translate-y-0.5">
      <div className="flex items-center justify-between gap-2 text-xs text-muted">
        <span>{label}</span>
        <Icon className="size-4 shrink-0 text-accent" aria-hidden />
      </div>
      {loading ? <Skeleton className="h-8 w-28 rounded-md" /> : <p className="tabular text-2xl font-semibold tracking-tight">{value}</p>}
      <div className="min-h-5 text-xs text-muted">{loading ? null : footer}</div>
    </Card>
  );
}
