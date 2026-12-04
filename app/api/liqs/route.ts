import { NextResponse } from "next/server";
import { CoinMarketCap } from "@coinmarketcap/sdk";

export async function GET(req: Request) {
    const cmc = new CoinMarketCap({
        apiKey: process.env.COINMARKET_CAP_API,
    });

    const { data } = await cmc.api.derivatives.liquidationsCryptocurrencyListLatest({
        query: { crypto_id: "1,1027" },
    });


    return NextResponse.json({ contetns: data }, { status: 200 })
}