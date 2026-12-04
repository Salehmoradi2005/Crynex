'use client'

import { Avatar, Button, Card, Chip, Skeleton, Table, Tooltip, type SortDescriptor } from "@heroui/react";
import { useCallback, useEffect, useState } from "react";

interface Quote {
    convert_symbol: string;
    open_interest_usd?: number;
    derivative_volume_usd?: number;
    maker_fees?: number;
    taker_fees?: number;
}

interface Exchange {
    exchange_id: number;
    exchange_name: string;
    exchange_slug: string;
    rank: number;
    fiats: string[];
    num_market_pairs: number;
    traffic_score?: number;
    exchange_score?: number;
    liquidity_score?: number;
    last_updated: string;
    quotes: Quote[];
}

interface Payload {
    data: { exchanges: Exchange[] };
    status: { error_code: string | number; error_message: string | null };
}


type ApiResponse = { contetns?: Payload; contents?: Payload };

type SortKey = "rank" | "name" | "volume" | "interest" | "pairs" | "score" | "liquidity";

const REFRESH_MS = 5 * 60 * 1000;

const compactUsd = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 2,
});

const usdQuote = (e: Exchange) => e.quotes.find((q) => q.convert_symbol === "USD");
const money = (v: number | undefined) => (v === undefined ? "—" : compactUsd.format(v));
const fee = (v: number | undefined) => (v === undefined ? "—" : `${v}%`);

const SORT_VALUE: Record<Exclude<SortKey, "name">, (e: Exchange) => number> = {
    rank: (e) => e.rank,
    volume: (e) => usdQuote(e)?.derivative_volume_usd ?? 0,
    interest: (e) => usdQuote(e)?.open_interest_usd ?? 0,
    pairs: (e) => e.num_market_pairs,
    score: (e) => e.exchange_score ?? 0,
    liquidity: (e) => e.liquidity_score ?? 0,
};

const COLUMNS: { id: SortKey | "fees" | "fiats"; label: string; sortable?: boolean }[] = [
    { id: "rank", label: "Rank", sortable: true },
    { id: "name", label: "Exchange", sortable: true },
    { id: "volume", label: "Volume (24h)", sortable: true },
    { id: "interest", label: "Open interest", sortable: true },
    { id: "fees", label: "Maker / Taker" },
    { id: "pairs", label: "Pairs", sortable: true },
    { id: "score", label: "Score", sortable: true },
    { id: "liquidity", label: "Liquidity", sortable: true },
    { id: "fiats", label: "Fiats" },
];

function Summary({ label, value, note }: { label: string; value: string; note: string }) {
    return (
        <Card className="gap-1">
            <p className="text-xs text-muted">{label}</p>
            <p className="truncate text-2xl font-semibold tabular-nums">{value}</p>
            <p className="text-xs text-muted">{note}</p>
        </Card>
    );
}

function Fiats({ fiats }: { fiats: string[] }) {
    if (fiats.length === 0) return <span className="text-muted">—</span>;
    const shown = fiats.slice(0, 2);
    const rest = fiats.length - shown.length;

    return (
        <div className="flex items-center gap-1">
            {shown.map((f) => <Chip key={f} size="sm" variant="soft">{f}</Chip>)}
            {rest > 0 && (
                <Tooltip delay={200}>
                    <Button size="sm" variant="ghost" aria-label={`Show all ${fiats.length} fiat currencies`}>+{rest}</Button>
                    <Tooltip.Content className="max-w-64">{fiats.join(", ")}</Tooltip.Content>
                </Tooltip>
            )}
        </div>
    );
}

export default function Contents() {
    const [exchanges, setExchanges] = useState<Exchange[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [sort, setSort] = useState<SortDescriptor>({ column: "volume", direction: "descending" });

    const load = useCallback(async (signal?: AbortSignal) => {
        setLoading(true);
        try {
            const res = await fetch("/api/contents", { signal });
            if (!res.ok) throw new Error(`Request failed (${res.status})`);
            const json: ApiResponse = await res.json();
            const payload = json.contents ?? json.contetns;
            if (!payload?.data?.exchanges || Number(payload.status.error_code) !== 0) {
                throw new Error(payload?.status?.error_message || "Invalid data from API");
            }
            setExchanges(payload.data.exchanges);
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

    if (!exchanges) {
        return (
            <div className="w-full space-y-3 p-3">
                {error && !loading ? (
                    <Card className="items-center gap-3 py-10">
                        <p className="text-sm text-danger">{error}</p>
                        <Button size="sm" onPress={() => load()}>Try again</Button>
                    </Card>
                ) : (
                    <>
                        <Skeleton className="h-28 w-full rounded-3xl" />
                        <Skeleton className="h-96 w-full rounded-3xl" />
                    </>
                )}
            </div>
        );
    }

    const key = sort.column as SortKey;
    const sign = sort.direction === "ascending" ? 1 : -1;
    const rows = [...exchanges].sort((a, b) =>
        sign * (key === "name" ? a.exchange_name.localeCompare(b.exchange_name) : SORT_VALUE[key](a) - SORT_VALUE[key](b)),
    );

    const totalVolume = exchanges.reduce((sum, e) => sum + SORT_VALUE.volume(e), 0);
    const totalInterest = exchanges.reduce((sum, e) => sum + SORT_VALUE.interest(e), 0);
    const maxVolume = Math.max(1, ...exchanges.map(SORT_VALUE.volume));
    const leader = [...exchanges].sort((a, b) => SORT_VALUE.volume(b) - SORT_VALUE.volume(a))[0];
    const updated = exchanges.map((e) => e.last_updated).sort().at(-1);

    return (
        <section className="w-full space-y-3 p-3" aria-label="Derivatives exchanges">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="text-xl font-semibold">Derivatives Exchanges</h2>
                    <p className={`text-xs ${error ? "text-warning" : "text-muted"}`}>
                        {error ? `Refresh failed: ${error}. Showing older data. ` : ""}
                        {updated ? `Updated ${new Date(updated).toLocaleTimeString()}` : "No data"}
                    </p>
                </div>
                <Button size="sm" variant="secondary" isDisabled={loading} onPress={() => load()}>
                    {loading ? "Refreshing…" : "Refresh"}
                </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
                <Summary label="Derivatives volume (24h)" value={compactUsd.format(totalVolume)} note={`Sum of ${exchanges.length} listed exchanges`} />
                <Summary label="Open interest" value={compactUsd.format(totalInterest)} note={`Sum of ${exchanges.length} listed exchanges`} />
                <Summary label="Top by volume" value={leader?.exchange_name ?? "—"} note={leader ? money(usdQuote(leader)?.derivative_volume_usd) : ""} />
            </div>

            <Table>
                <Table.ScrollContainer>
                    <Table.Content aria-label="Derivatives exchanges" className="min-w-[1050px]" sortDescriptor={sort} onSortChange={setSort}>
                        <Table.Header>
                            {COLUMNS.map((c) => (
                                <Table.Column key={c.id} id={c.id} isRowHeader={c.id === "name"} allowsSorting={c.sortable}>
                                    {({ sortDirection }) =>
                                        c.sortable ? (
                                            <Table.SortableColumnHeader sortDirection={sortDirection}>{c.label}</Table.SortableColumnHeader>
                                        ) : c.label
                                    }
                                </Table.Column>
                            ))}
                        </Table.Header>
                        <Table.Body renderEmptyState={() => <p className="p-6 text-center text-sm text-muted">No exchanges to show.</p>}>
                            {rows.map((e) => {
                                const quote = usdQuote(e);
                                return (
                                    <Table.Row key={e.exchange_id} id={e.exchange_id}>
                                        <Table.Cell className="tabular-nums text-muted">#{e.rank}</Table.Cell>
                                        <Table.Cell>
                                            <a href={`https://coinmarketcap.com/exchanges/${e.exchange_slug}/`} target="_blank" rel="noreferrer" className="flex items-center gap-2 font-medium hover:underline">
                                                <Avatar size="sm">
                                                    <Avatar.Image alt="" src={`https://s2.coinmarketcap.com/static/img/exchanges/64x64/${e.exchange_id}.png`} />
                                                    <Avatar.Fallback>{e.exchange_name.slice(0, 2).toUpperCase()}</Avatar.Fallback>
                                                </Avatar>
                                                {e.exchange_name}
                                            </a>
                                        </Table.Cell>
                                        <Table.Cell>
                                            <div className="w-32 space-y-1">
                                                <p className="font-medium tabular-nums">{money(quote?.derivative_volume_usd)}</p>
                                                <div className="h-1 rounded-full bg-border">
                                                    <div className="h-full rounded-full bg-accent" style={{ width: `${(SORT_VALUE.volume(e) / maxVolume) * 100}%` }} />
                                                </div>
                                            </div>
                                        </Table.Cell>
                                        <Table.Cell className="tabular-nums">{money(quote?.open_interest_usd)}</Table.Cell>
                                        <Table.Cell className="tabular-nums">{fee(quote?.maker_fees)} / {fee(quote?.taker_fees)}</Table.Cell>
                                        <Table.Cell className="tabular-nums">{e.num_market_pairs.toLocaleString("en-US")}</Table.Cell>
                                        <Table.Cell>
                                            {e.exchange_score === undefined ? "—" : (
                                                <Chip size="sm" variant="soft" color={e.exchange_score >= 7 ? "success" : e.exchange_score >= 4 ? "warning" : "danger"}>
                                                    {e.exchange_score.toFixed(1)}
                                                </Chip>
                                            )}
                                        </Table.Cell>
                                        <Table.Cell className="tabular-nums">{e.liquidity_score ?? "—"}</Table.Cell>
                                        <Table.Cell><Fiats fiats={e.fiats} /></Table.Cell>
                                    </Table.Row>
                                );
                            })}
                        </Table.Body>
                    </Table.Content>
                </Table.ScrollContainer>
            </Table>
        </section>
    );
}