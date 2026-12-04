"use client";

import { Button } from "@heroui/react";
import { RefreshCw } from "lucide-react";
import { errorMessage } from "./states";

interface Props {
  fetchedAt: number | undefined;
  stale?: boolean;
  isFetching: boolean;
  error?: unknown;
  onRefresh: () => void;
}

export function LastUpdated({ fetchedAt, stale, isFetching, error, onRefresh }: Props) {
  return (
    <div className="flex items-center gap-2 text-xs text-muted">
      <span role="status">
        {fetchedAt ? `Last updated ${new Date(fetchedAt).toLocaleTimeString()}` : "Waiting for data"}
        {fetchedAt && (stale || error) ? (
          <span className="text-warning" title={error ? errorMessage(error) : undefined}> · showing cached data</span>
        ) : null}
      </span>
      <Button isIconOnly size="sm" variant="ghost" aria-label="Refresh data" onPress={onRefresh} isDisabled={isFetching}>
        <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} aria-hidden />
      </Button>
    </div>
  );
}
