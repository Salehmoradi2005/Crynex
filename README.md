# Crynex: cryptocurrency tracker

Next.js (App Router) · TypeScript · HeroUI v3 · Tailwind CSS v4 · TanStack Query · Zustand · Recharts · CoinGecko

## Run it

Requires Node.js 22 or newer.

```bash
npm install
cp .env.example .env.local   # add a free CoinGecko Demo API key
npm run dev                  # http://localhost:3000
npm run typecheck && npm run build
npm test
```

Without a key the CoinGecko public API allows only about 5 calls per minute, so expect rate-limit messages.

## HeroUI MCP Server

Gives your AI assistant live HeroUI v3 docs, source, styles and theme variables.
Already configured for Claude Code (`.mcp.json`), Cursor (`.cursor/mcp.json`) and VS Code (`.vscode/mcp.json`).

- Claude Code: restart in this folder, run `/mcp`, and look for **Connected** next to `heroui-react`.
- Cursor: enable it under Settings → Tools → MCP Servers.
- VS Code: open `.vscode/mcp.json` and click **Start**.

Equivalent manual command: `claude mcp add heroui-react -- npx -y @heroui/react-mcp@latest`

Try: "What props does the HeroUI Table have?" or "Check my HeroUI usage in components/ against the docs".

Docs: https://heroui.com/en/docs/react/getting-started/mcp-server

## Structure

- `app/`: pages and `/api` route handlers (the proxy; the API key stays on the server)
- `lib/api/server/`: provider interface, CoinGecko implementation, cache
- `lib/api/client.ts`: browser client
- `lib/utils/`: portfolio accounting, sorting, formatting
- `components/`, `hooks/`, `store/`, `types/`

To add another data source, implement `MarketDataProvider` and change `lib/api/server/index.ts`.

## Behaviour notes

- Caching: markets 60s, global 120s, charts 2 to 60 minutes. Cached data is served if the provider fails or rate-limits.
- The cache is in memory, per server instance. Use a shared cache for multi-instance deployments.
- The table covers the top 250 coins; global search (Ctrl/Cmd+K) reaches the rest.
- The "All" chart range requires `COINGECKO_PLAN=pro` with a paid key.
- Portfolio uses average-cost accounting. Cross-currency costs are converted at today's rate, not the historical one.
- HeroUI v3 has no Navbar component here, so the header and sidebar are custom, with a HeroUI Drawer on mobile.
- Next.js has announced a security release for 15 December 2026. Upgrade when it ships.
