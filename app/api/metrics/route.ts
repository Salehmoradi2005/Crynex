import { NextResponse } from "next/server";
import { CoinMarketCap } from "@coinmarketcap/sdk";

export async function GET(req: Request) {
    const cmc = new CoinMarketCap({
        apiKey: process.env.COINMARKET_CAP_API,
    });
    const { data: fear } = await cmc.api.globalMetrics.fearandgreedLatest({});

    const { data: quotes } = await cmc.api.globalMetrics.quotesLatest({});


    return NextResponse.json({ fear: fear  , quotes : quotes}, { status: 200 })
}