import "server-only";
import { NextResponse } from "next/server";
import { CURRENCIES, type Currency } from "@/types/crypto";
import { UpstreamError, type Cached } from "./cache";

export async function respond<T>(load: () => Promise<Cached<T>>) {
  try {
    const { value, fetchedAt, stale } = await load();
    return NextResponse.json({ data: value, fetchedAt, stale });
  } catch (error) {
    if (error instanceof UpstreamError) {
      // Upstream auth problems are ours to fix, so surface them as a gateway error.
      const status = error.status === 401 ? 502 : error.status;
      return NextResponse.json(
        { error: error.message },
        { status, headers: error.retryAfter ? { "Retry-After": String(error.retryAfter) } : undefined },
      );
    }
    console.error(error);
    return NextResponse.json({ error: "Unexpected server error." }, { status: 500 });
  }
}

export const badRequest = (message: string) => NextResponse.json({ error: message }, { status: 400 });

export function readCurrency(url: URL): Currency | null {
  const value = url.searchParams.get("currency") ?? "usd";
  return CURRENCIES.find((c) => c === value) ?? null;
}

export const isCoinId = (value: string) => /^[a-z0-9._-]{1,100}$/i.test(value) && !value.includes("..") && value !== ".";
