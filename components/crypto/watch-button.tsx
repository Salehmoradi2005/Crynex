"use client";

import { Button, Tooltip } from "@heroui/react";
import { Star } from "lucide-react";
import { useWatchlist } from "@/store/watchlist";

export function WatchButton({ id, name }: { id: string; name: string }) {
  const watched = useWatchlist((s) => s.ids.includes(id));
  const toggle = useWatchlist((s) => s.toggle);
  const label = watched ? `Remove ${name} from watchlist` : `Add ${name} to watchlist`;
  return (
    <Tooltip delay={400}>
      <Button isIconOnly size="sm" variant="ghost" aria-label={label} aria-pressed={watched} onPress={() => toggle(id)}>
        <Star className={`size-4 ${watched ? "fill-warning text-warning" : "text-muted"}`} aria-hidden />
      </Button>
      <Tooltip.Content>{watched ? "Remove from watchlist" : "Add to watchlist"}</Tooltip.Content>
    </Tooltip>
  );
}
