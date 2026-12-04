"use client";

import { Button, Card, Skeleton } from "@heroui/react";
import { AlertTriangle, Inbox, RotateCw } from "lucide-react";
import { ApiError } from "@/lib/api/client";

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 429) {
    const wait = error.retryAfter ? ` Try again in about ${error.retryAfter} seconds.` : " Try again shortly.";
    return `The data provider's rate limit was reached.${wait}`;
  }
  return error instanceof Error ? error.message : "Something went wrong.";
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <Card className="items-center gap-3 border border-border p-8 text-center" role="alert">
      <AlertTriangle className="size-6 text-danger" aria-hidden />
      <p className="text-sm text-muted">{errorMessage(error)}</p>
      <Button size="sm" variant="secondary" onPress={onRetry}>
        <RotateCw className="size-4" aria-hidden /> Retry
      </Button>
    </Card>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <Card className="items-center gap-3 border border-border p-10 text-center">
      <Inbox className="size-6 text-muted" aria-hidden />
      <h2 className="font-medium">{title}</h2>
      {children}
    </Card>
  );
}

export function RowsSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="space-y-2" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-12 w-full rounded-lg" />
      ))}
    </div>
  );
}
