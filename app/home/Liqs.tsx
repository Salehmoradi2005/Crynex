'use client'

import { Button, Card, Skeleton, Tabs } from "@heroui/react";
import { useCallback, useEffect, useState } from "react";

type Frame = "1h" | "4h" | "24h";
type Metric = `${"total" | "long" | "short"}_liquidations_${Frame}`;
type Quote = Record<Metric, number> & { symbol: string; last_updated: string };

interface Coin {
    symbol: string;
    name: string;
    crypto_id: number;
    quotes: Quote[];
}

interface Payload {
    data: { cryptocurrencies: Coin[] };
    status: { error_code: string | number; error_message: string | null };
}

// The API currently spells the key "contetns"; "contents" is accepted too.
type ApiResponse = { contetns?: Payload; contents?: Payload };

const FRAMES: Frame[] = ["1h", "4h", "24h"];
const SYMBOLS = ["BTC", "ETH"];
const REFRESH_MS = 60 * 1000;

const compactUsd = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 2,
});

function CoinRow({ coin, frame }: { coin: Coin; frame: Frame }) {
    const quote = coin.quotes.find((q) => q.symbol === "USD");
    if (!quote) return null;

    const long = quote[`long_liquidations_${frame}`];
    const short = quote[`short_liquidations_${frame}`];
    const longShare = long + short > 0 ? (long / (long + short)) * 100 : 50;

    return (
        <div className="space-y-2 rounded-xl border border-border p-3">
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`https://s2.coinmarketcap.com/static/img/coins/64x64/${coin.crypto_id}.png`} alt="" width={28} height={28} className="rounded-full" />
                    <span className="font-medium">{coin.name}</span>
                    <span className="text-xs text-muted">{coin.symbol}</span>
                </div>
                <span className="text-xl font-semibold tabular-nums">{compactUsd.format(quote[`total_liquidations_${frame}`])}</span>
            </div>
            <div className="flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden>
                <div className="bg-success transition-all" style={{ width: `${longShare}%` }} />
                <div className="bg-danger transition-all" style={{ width: `${100 - longShare}%` }} />
            </div>
            <div className="flex justify-between text-xs tabular-nums">
                <span className="text-success">Longs {compactUsd.format(long)} ({longShare.toFixed(1)}%)</span>
                <span className="text-danger">Shorts {compactUsd.format(short)} ({(100 - longShare).toFixed(1)}%)</span>
            </div>
        </div>
    );
}

export default function Liquidations() {
    const [coins, setCoins] = useState<Coin[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [frame, setFrame] = useState<Frame>("24h");

    const load = useCallback(async (signal?: AbortSignal) => {
        try {
            const res = await fetch("/api/liqs", { signal });
            if (!res.ok) throw new Error(`Request failed (${res.status})`);
            const json: ApiResponse = await res.json();
            const payload = json.contents ?? json.contetns;
            if (!payload?.data?.cryptocurrencies || Number(payload.status.error_code) !== 0) {
                throw new Error(payload?.status?.error_message || "Invalid data from API");
            }
            setCoins(payload.data.cryptocurrencies.filter((c) => SYMBOLS.includes(c.symbol)));
            setError(null);
        } catch (e) {
            if (signal?.aborted) return;
            setError(e instanceof Error ? e.message : "Something went wrong");
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        load(controller.signal);
        const timer = setInterval(() => load(controller.signal), REFRESH_MS);
        return () => {
            controller.abort();
            clearInterval(timer);
        };
    }, [load]);

    const updated = coins?.[0]?.quotes[0]?.last_updated;

    return (
        <div className="w-full p-3">
            <Card className="w-full gap-3">
                <Card.Header className="flex-row flex-wrap items-center justify-between gap-2">
                    <Card.Title>Liquidations</Card.Title>
                    <Tabs className="w-auto" selectedKey={frame} onSelectionChange={(key) => setFrame(key as Frame)}>
                        <Tabs.ListContainer>
                            <Tabs.List aria-label="Timeframe">
                                {FRAMES.map((f) => (
                                    <Tabs.Tab key={f} id={f}>
                                        {f}
                                        <Tabs.Indicator />
                                    </Tabs.Tab>
                                ))}
                            </Tabs.List>
                        </Tabs.ListContainer>
                        {FRAMES.map((f) => <Tabs.Panel key={f} id={f} className="sr-only">Showing {f}</Tabs.Panel>)}
                    </Tabs>
                </Card.Header>
                <Card.Content>
                    {coins ? (
                        <div className="grid gap-3 md:grid-cols-2">
                            {coins.map((coin) => <CoinRow key={coin.symbol} coin={coin} frame={frame} />)}
                        </div>
                    ) : error ? (
                        <div className="flex flex-col items-center gap-3 py-6">
                            <p className="text-sm text-danger">{error}</p>
                            <Button size="sm" onPress={() => load()}>Try again</Button>
                        </div>
                    ) : (
                        <Skeleton className="h-28 w-full rounded-xl" />
                    )}
                </Card.Content>
                {coins && (
                    <p className={`text-xs ${error ? "text-warning" : "text-muted"}`}>
                        {error ? `Refresh failed: ${error}. Showing older data. ` : ""}
                        {updated ? `Updated ${new Date(updated).toLocaleTimeString()}` : ""}
                    </p>
                )}
            </Card>
        </div>
    );
}