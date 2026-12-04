import "server-only";
import { coingecko } from "./coingecko";
import type { MarketDataProvider } from "./provider";

/** Swap or compose providers here; nothing else in the app needs to change. */
export const marketData: MarketDataProvider = coingecko;
