'use client'

import { Button, Card, Skeleton } from "@heroui/react";
import { useCallback, useEffect, useState } from "react";
import Contents from "./home/contents";
import Liquidations from "./home/Liqs";

interface ApiStatus {
    error_code: string | number;
    error_message: string | null;
}

interface Metrics {
    fear: {
        data: { value: number; value_classification: string; update_time: string };
        status: ApiStatus;
    };
    quotes: {
        data: {
            quote: {
                USD: {
                    total_market_cap: number;
                    total_volume_24h: number;
                    altcoin_market_cap: number;
                    defi_market_cap: number;
                    stablecoin_market_cap: number;
                    derivatives_volume_24h: number;
                    derivatives_24h_percentage_change: number;
                    total_market_cap_yesterday_percentage_change: number;
                    total_volume_24h_yesterday_percentage_change: number;
                };
            };
            btc_dominance: number;
            eth_dominance: number;
            btc_dominance_24h_percentage_change: number;
            eth_dominance_24h_percentage_change: number;
            active_cryptocurrencies: number;
            active_exchanges: number;
            last_updated: string;
        };
        status: ApiStatus;
    };
}

const REFRESH_MS = 5 * 60 * 1000;

const compactUsd = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 2,
});
const number = new Intl.NumberFormat("en-US");

const ZONES = [
    { from: 0, to: 20, color: "#ef4444" },
    { from: 20, to: 40, color: "#f97316" },
    { from: 40, to: 60, color: "#eab308" },
    { from: 60, to: 80, color: "#84cc16" },
    { from: 80, to: 100, color: "#22c55e" },
];

const zoneColor = (value: number) => (ZONES.find((z) => value < z.to) ?? ZONES[ZONES.length - 1]).color;

function Change({ value, unit = "%" }: { value: number; unit?: string }) {
    const up = value >= 0;
    return (
        <span className={`text-xs font-medium tabular-nums ${up ? "text-success" : "text-danger"}`}>
            {up ? "▲" : "▼"} {Math.abs(value).toFixed(2)}{unit}
        </span>
    );
}

function FearGauge({ value, label }: { value: number; label: string }) {
    const clamped = Math.min(100, Math.max(0, value));
    const angle = Math.PI * (1 - clamped / 100);
    const x = 100 + 80 * Math.cos(angle);
    const y = 100 - 80 * Math.sin(angle);

    return (
        <div className="flex flex-col items-center">
            <svg viewBox="0 0 200 112" className="w-full max-w-[230px]" role="img" aria-label={`Fear and greed index: ${value} of 100, ${label}`}>
                {ZONES.map((z) => (
                    <path
                        key={z.from}
                        d="M 20 100 A 80 80 0 0 1 180 100"
                        fill="none"
                        stroke={z.color}
                        strokeWidth="12"
                        pathLength={100}
                        strokeDasharray={`0 ${z.from + 0.75} ${z.to - z.from - 1.5} 100`}
                    />
                ))}
                <circle cx={x} cy={y} r="9" fill="white" stroke={zoneColor(clamped)} strokeWidth="4" />
                <text x="100" y="90" textAnchor="middle" fontSize="36" fontWeight="700" fill="currentColor">{value}</text>
                <text x="100" y="108" textAnchor="middle" fontSize="12" fontWeight="600" fill={zoneColor(clamped)}>{label}</text>
            </svg>
            <div className="flex w-full max-w-[230px] justify-between text-[11px] text-muted">
                <span>Fear</span>
                <span>Greed</span>
            </div>
        </div>
    );
}

function Stat({ label, value, change }: { label: string; value: string; change?: number }) {
    return (
        <div className="min-w-0 rounded-xl border border-border px-3 py-2">
            <p className="truncate text-xs text-muted">{label}</p>
            <p className="truncate text-lg font-semibold tabular-nums">{value}</p>
            {change !== undefined && <Change value={change} />}
        </div>
    );
}

function Dominance({ data }: { data: Metrics["quotes"]["data"] }) {
    const others = Math.max(0, 100 - data.btc_dominance - data.eth_dominance);
    const parts = [
        { name: "BTC", share: data.btc_dominance, change: data.btc_dominance_24h_percentage_change, color: "bg-orange-500" },
        { name: "ETH", share: data.eth_dominance, change: data.eth_dominance_24h_percentage_change, color: "bg-indigo-500" },
        { name: "Others", share: others, change: undefined, color: "bg-zinc-500" },
    ];

    return (
        <div className="space-y-2">
            <div className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full">
                {parts.map((p) => <div key={p.name} className={p.color} style={{ width: `${p.share}%` }} />)}
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs">
                {parts.map((p) => (
                    <span key={p.name} className="flex items-center gap-1.5">
                        <span className={`size-2 rounded-full ${p.color}`} />
                        <span className="text-muted">{p.name}</span>
                        <span className="font-semibold tabular-nums">{p.share.toFixed(1)}%</span>
                        {p.change !== undefined && <Change value={p.change} unit=" pts" />}
                    </span>
                ))}
            </div>
        </div>
    );
}

export default function Page() {
    const [metrics, setMetrics] = useState<Metrics | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async (signal?: AbortSignal) => {
        setLoading(true);
        try {
            const res = await fetch("/api/metrics", { signal });
            if (!res.ok) throw new Error(`Request failed (${res.status})`);
            const json: Metrics = await res.json();
            for (const part of [json.fear, json.quotes]) {
                if (!part?.data || Number(part.status.error_code) !== 0) {
                    throw new Error(part?.status?.error_message || "Invalid data from API");
                }
            }
            setMetrics(json);
            setError(null);
        } catch (e) {
            if (signal?.aborted) return;
            setError(e instanceof Error ? e.message : "Something went wrong");
        }
        setLoading(false);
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

    if (!metrics) {
        return (
            <div className="flex w-full flex-col gap-3 p-3 lg:flex-row">
                {error && !loading ? (
                    <Card className="flex min-h-[250px] w-full flex-col items-center justify-center gap-3">
                        <p className="text-sm text-danger">{error}</p>
                        <Button size="sm" onPress={() => load()}>Try again</Button>
                    </Card>
                ) : (
                    <>
                        <Skeleton className="h-[300px] w-full rounded-3xl lg:w-1/3" />
                        <Skeleton className="h-[300px] w-full rounded-3xl lg:flex-1" />
                    </>
                )}
            </div>
        );
    }

    const fear = metrics.fear.data;
    const global = metrics.quotes.data;
    const usd = global.quote.USD;

    return (
        <>
            <div className="my-4">
                <h2 className="font-bold text-2xl">Metrics </h2>
            </div>
            <div className="flex w-full flex-col gap-3 p-3 lg:flex-row">
                <Card className="min-h-[300px] w-full justify-between lg:w-1/3">
                    <Card.Header>
                        <Card.Title>Fear &amp; Greed Index</Card.Title>
                    </Card.Header>
                    <Card.Content className="justify-center">
                        <FearGauge value={fear.value} label={fear.value_classification} />
                    </Card.Content>
                    <p className="text-center text-xs text-muted">
                        Updated {new Date(fear.update_time).toLocaleTimeString()}
                    </p>
                </Card>

                <Card className="min-h-[300px] w-full gap-3 lg:flex-1">
                    <Card.Header className="flex-row flex-wrap items-center justify-between gap-2">
                        <div>
                            <Card.Title>Global Market</Card.Title>
                            <Card.Description>
                                {number.format(global.active_cryptocurrencies)} active coins · {number.format(global.active_exchanges)} exchanges
                            </Card.Description>
                        </div>
                        <Button size="sm" variant="secondary" isDisabled={loading} onPress={() => load()}>
                            {loading ? "Refreshing…" : "Refresh"}
                        </Button>
                    </Card.Header>
                    <Card.Content className="gap-3">
                        <div className="grid grid-cols-2 gap-2 xl:grid-cols-3">
                            <Stat label="Market cap" value={compactUsd.format(usd.total_market_cap)} change={usd.total_market_cap_yesterday_percentage_change} />
                            <Stat label="Volume (24h)" value={compactUsd.format(usd.total_volume_24h)} change={usd.total_volume_24h_yesterday_percentage_change} />
                            <Stat label="Derivatives volume (24h)" value={compactUsd.format(usd.derivatives_volume_24h)} change={usd.derivatives_24h_percentage_change} />
                            <Stat label="Altcoin market cap" value={compactUsd.format(usd.altcoin_market_cap)} />
                            <Stat label="Stablecoin market cap" value={compactUsd.format(usd.stablecoin_market_cap)} />
                            <Stat label="DeFi market cap" value={compactUsd.format(usd.defi_market_cap)} />
                        </div>
                        <Dominance data={global} />
                    </Card.Content>
                    <p className={`text-xs ${error ? "text-warning" : "text-muted"}`}>
                        {error ? `Refresh failed: ${error}. Showing older data. ` : ""}
                        Updated {new Date(global.last_updated).toLocaleTimeString()}
                    </p>
                </Card>
            </div>
            <hr />
            <div className="my-4">
                <h2 className="font-bold text-2xl">Derivatives</h2>
                <Contents />
            </div>
            <div className="my-4">
                <h2 className="font-bold text-2xl">Liquidations </h2>
                <Liquidations />
            </div>
        </>
    );
}