# Crynex

<p align="center">
  <img src="public/logo.png" alt="Crynex logo" width="120" />
</p>

<h3 align="center">Cryptocurrency Tracker</h3>

<p align="center">
  A modern cryptocurrency tracker built with Next.js, featuring real-time market data, interactive charts, and portfolio tracking.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-App%20Router-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-Ready-3178C6?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/HeroUI-v3-7828C8" alt="HeroUI v3" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?logo=tailwindcss" alt="Tailwind CSS v4" />
</p>

---

## Features

- **Market overview** — Track the top 250 cryptocurrencies and explore global market statistics.
- **Global search** — Find cryptocurrencies beyond the main market table with `Ctrl/Cmd + K`.
- **Interactive charts** — Explore historical price data across multiple time ranges.
- **Portfolio tracking** — Monitor holdings using average-cost accounting.
- **Cached market data** — Continue viewing cached results when the provider is unavailable or rate-limited.
- **Provider abstraction** — Designed to support additional market data providers.

## Tech Stack

| Technology | Purpose |
|---|---|
| [Next.js](https://nextjs.org/) | React framework and App Router |
| [TypeScript](https://www.typescriptlang.org/) | Type safety |
| [HeroUI v3](https://heroui.com/) | UI components |
| [Tailwind CSS v4](https://tailwindcss.com/) | Styling |
| [TanStack Query](https://tanstack.com/query) | Server-state management |
| [Zustand](https://zustand.docs.pmnd.rs/) | Client-state management |
| [Recharts](https://recharts.org/) | Charts and data visualization |
| [CoinGecko](https://www.coingecko.com/) | Cryptocurrency market data |

## Getting Started

### Requirements

- Node.js 22 or newer
- npm
- A free [CoinGecko Demo API key](https://www.coingecko.com/en/api)

### Installation

Clone the repository:

```bash
git clone https://github.com/Salehmoradi2005/Crynex.git
cd Crynex
```

Install dependencies:

```bash
npm install
```

Create your environment file:

```bash
cp .env.example .env.local
```

Add your CoinGecko Demo API key to `.env.local`:

```env
COINGECKO_API_KEY=your_api_key_here
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Available Scripts

```bash
npm run dev                      # Start development server
npm run typecheck                 # Run TypeScript checks
npm run build                     # Build for production
npm test                          # Run tests
```

## HeroUI MCP Server

Crynex includes a configured [HeroUI MCP Server](https://heroui.com/en/docs/react/getting-started/mcp-server), giving AI assistants access to live HeroUI v3 documentation, source code, styles, and theme variables.

Configuration is already included for:

- **Claude Code** — `.mcp.json`
- **Cursor** — `.cursor/mcp.json`
- **VS Code** — `.vscode/mcp.json`

### Connecting

- **Claude Code:** Restart Claude Code in the project directory, run `/mcp`, and look for `Connected` next to `heroui-react`.
- **Cursor:** Enable the server under Settings → Tools → MCP Servers.
- **VS Code:** Open `.vscode/mcp.json` and click **Start**.

Alternatively, configure it manually:

```bash
claude mcp add heroui-react -- npx -y @heroui/react-mcp@latest
```

You can then ask your AI assistant questions such as:

- "What props does the HeroUI Table have?"
- "Check my HeroUI usage in components/ against the documentation."

More information: [HeroUI MCP Server Documentation](https://heroui.com/en/docs/react/getting-started/mcp-server).

## Project Structure

```text
Crynex/
├── app/                  # Pages and API route handlers
├── components/           # Reusable UI components
├── hooks/                # Custom React hooks
├── lib/
│   ├── api/
│   │   ├── server/       # Provider interface, CoinGecko, cache
│   │   └── client.ts     # Browser API client
│   └── utils/            # Portfolio, sorting, formatting
├── store/                # Zustand stores
├── types/                # TypeScript types
└── public/               # Static assets
```

The API route handlers act as a proxy between the frontend and CoinGecko, keeping the API key on the server.

### Adding Another Data Provider

Crynex uses a provider abstraction to keep market-data integrations modular.

To add another provider:

1. Implement the `MarketDataProvider` interface.
2. Add the provider implementation under `lib/api/server/`.
3. Update `lib/api/server/index.ts` to use the new provider.

## Technical Notes

### Caching

| Data | Cache duration |
|---|---:|
| Market listings | 60 seconds |
| Global market data | 120 seconds |
| Charts | 2–60 minutes |

Cached data is served when the provider fails or returns a rate-limit response.

> **Note:** The cache is in-memory and scoped to each server instance. Multi-instance deployments should use a shared cache.

### Market Data

- The main market table displays the top 250 coins.
- Global search (`Ctrl/Cmd + K`) can find additional cryptocurrencies.
- The **All** chart range requires a CoinGecko Pro plan and paid API key.

### Portfolio Accounting

Portfolio calculations use average-cost accounting.

For cross-currency transactions, costs are converted using today's exchange rate rather than the historical rate at the time of the transaction.

### UI Architecture

HeroUI v3 does not provide a Navbar component used by this project. The header and sidebar are custom-built, while mobile navigation uses a HeroUI Drawer.

## Security

Keep your CoinGecko API key in `.env.local` and never expose it through a `NEXT_PUBLIC_` environment variable.

Next.js has announced a security release for **December 15, 2026**. Review and apply the relevant updates when they become available.

---

<p align="center">
  Built with care by <a href="https://github.com/Salehmoradi2005">Saleh Moradi</a>
</p>
