import { describe, expect, it } from 'vitest'
import type { CoinMarket } from '../../api/schemas'
import { filterCoins, parseTab } from './filterCoins'

const coin = (id: string, change: number | null): CoinMarket => ({
  id,
  symbol: id,
  name: id,
  image: `https://example.com/${id}.png`,
  current_price: 1,
  market_cap: 1,
  market_cap_rank: 1,
  total_volume: 1,
  price_change_percentage_24h: change,
})

const coins = [coin('btc', 1), coin('eth', -3), coin('sol', 5), coin('doge', null)]
const ids = (list: CoinMarket[]) => list.map((c) => c.id)

describe('filterCoins', () => {
  it('returns coins as is on the "all" tab', () => {
    expect(filterCoins(coins, 'all', [])).toBe(coins)
  })
  it('sorts gainers by 24h change, highest first', () => {
    expect(ids(filterCoins(coins, 'gainers', []))).toEqual(['sol', 'btc', 'doge', 'eth'])
  })
  it('sorts losers by 24h change, lowest first', () => {
    expect(ids(filterCoins(coins, 'losers', []))).toEqual(['eth', 'doge', 'btc', 'sol'])
  })
  it('keeps only watched coins on the watchlist tab', () => {
    expect(ids(filterCoins(coins, 'watchlist', ['sol', 'btc']))).toEqual(['btc', 'sol'])
  })
  it('does not mutate the source array', () => {
    filterCoins(coins, 'gainers', [])
    expect(ids(coins)).toEqual(['btc', 'eth', 'sol', 'doge'])
  })
})

describe('parseTab', () => {
  it('falls back to "all" for unknown values', () => {
    expect(parseTab('gainers')).toBe('gainers')
    expect(parseTab('hack')).toBe('all')
    expect(parseTab(null)).toBe('all')
  })
})
