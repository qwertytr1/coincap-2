# CoinCap 2.0

A crypto market tracker: top coins by market cap with **live prices over WebSocket**, candlestick charts and a personal watchlist.

**Live demo: [coincap-2.vercel.app](https://coincap-2.vercel.app/)**

![Markets](docs/markets.png)

![Coin page](docs/coin.png)

## Features

- **Markets table**: price, 1h / 24h / 7d change, market cap, volume and a 7-day sparkline. Pages load on demand with "Load more".
- **Live prices**: a Binance WebSocket stream updates prices in real time, and the cell flashes green or red on each change.
- **Tabs**: All, Watchlist, Gainers and Losers. The active tab lives in the URL (`?tab=gainers`), so you can share a link to it or use the back button.
- **Watchlist**: star a coin to save it. The list is kept in `localStorage`.
- **Coin page**: candlestick chart (1D / 7D / 30D / 1Y) and key stats.
- **Error handling**: skeletons while loading, readable messages for "not found" and rate-limit errors, and a retry button.

## Tech stack

React 19, TypeScript, Vite, TanStack Query, Zustand, Zod, Tailwind CSS v4, shadcn/ui, lightweight-charts. Tests use Vitest and Testing Library.

## How it works

**Server data vs. live data.** Market data from CoinGecko is cached by TanStack Query (`useInfiniteQuery` for pagination, 30 s stale time). Live ticks are a separate stream and go to a small Zustand store (`useTicksStore`). The two sources are merged at render time: `tick ?? coin.current_price`.

**Updates without re-rendering the whole table.** Binance sends several messages per second. `useLivePrices` collects them in a buffer and writes to the store **once every 250 ms**. Each `CoinRow` is memoized and subscribes only to its own coin (`s.ticks[coin.id]`), so a new tick re-renders just that one row. The socket reconnects automatically if the connection drops.

**API responses are validated.** The markets response is parsed with a Zod schema, and the TypeScript types are inferred from it. If CoinGecko changes the response format, the app shows an error instead of crashing in the middle of rendering.

**Code splitting.** The coin page and `lightweight-charts` are loaded lazily, so the markets page does not download the charting library.

## Project structure

```
src/
  api/          CoinGecko client, Zod schemas, ApiError
  components/
    markets/    table, row, sparkline, tab filtering (pure function)
    coin/       candlestick chart
    ui/         shadcn/ui primitives
  hooks/        useMarkets (infinite query), useLivePrices (WebSocket)
  store/        Zustand: live ticks, persisted watchlist
  pages/        MarketsPage, CoinPage
  utils/        price and percent formatting
```

## Getting started

Requires Node.js 22 or later.

```bash
npm install
cp .env.example .env   # optional: add a free CoinGecko demo API key
npm run dev            # http://localhost:5173
```

The app also works without a key, but CoinGecko then applies stricter rate limits.

## Scripts

| Command                | What it does                   |
| ---------------------- | ------------------------------ |
| `npm run dev`          | Start the dev server           |
| `npm run build`        | Type-check and build           |
| `npm test`             | Run the tests                  |
| `npm run coverage`     | Run the tests with coverage    |
| `npm run lint`         | Run ESLint                     |
| `npm run format:check` | Check formatting with Prettier |

CI (GitHub Actions) runs lint, format check, type check, tests and build on every push and pull request.

## Data sources

- [CoinGecko API](https://www.coingecko.com/en/api): market data, coin details, OHLC
- [Binance WebSocket streams](https://developers.binance.com/docs/binance-spot-api-docs/web-socket-streams): live prices (`miniTicker`) for the major coins
