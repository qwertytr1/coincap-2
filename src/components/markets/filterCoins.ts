import type { CoinMarket } from '../../api/schemas'

export type Tab = 'all' | 'watchlist' | 'gainers' | 'losers'

export const TABS: { value: Tab; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'watchlist', label: 'Watchlist' },
  { value: 'gainers', label: 'Gainers' },
  { value: 'losers', label: 'Losers' },
]

export function parseTab(value: string | null): Tab {
  return TABS.some((t) => t.value === value) ? (value as Tab) : 'all'
}

const change = (c: CoinMarket) => c.price_change_percentage_24h ?? 0

// Чистая функция: какие монеты и в каком порядке показать на вкладке
export function filterCoins(coins: CoinMarket[], tab: Tab, watchlist: string[]): CoinMarket[] {
  switch (tab) {
    case 'watchlist':
      return coins.filter((c) => watchlist.includes(c.id))
    case 'gainers':
      return [...coins].sort((a, b) => change(b) - change(a))
    case 'losers':
      return [...coins].sort((a, b) => change(a) - change(b))
    default:
      return coins
  }
}
