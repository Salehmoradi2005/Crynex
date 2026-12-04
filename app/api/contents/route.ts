import { NextResponse } from "next/server";
import { CoinMarketCap } from "@coinmarketcap/sdk";

export async function GET(req: Request) {
    const cmc = new CoinMarketCap({
        apiKey: process.env.COINMARKET_CAP_API,
    });


    const { data : contents } = await cmc.api.derivatives.exchangeDerivativesList({
        query: { limit: 10 },
    });


    return NextResponse.json({ contetns: contents }, { status: 200 })
}