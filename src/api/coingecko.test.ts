import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, fetchCoinOHLC, fetchMarkets } from './coingecko'

const mockFetch = (status: number, body: unknown) =>
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  )

const btc = {
  id: 'bitcoin',
  symbol: 'btc',
  name: 'Bitcoin',
  image: 'https://example.com/btc.png',
  current_price: 100,
  market_cap: 1000,
  market_cap_rank: 1,
  total_volume: 10,
  price_change_percentage_24h: 1.5,
}

afterEach(() => vi.restoreAllMocks())

describe('fetchMarkets', () => {
  it('requests the right page and validates the response', async () => {
    const spy = mockFetch(200, [btc])
    await expect(fetchMarkets({ page: 2, perPage: 50 })).resolves.toEqual([btc])
    expect(String(spy.mock.calls[0][0])).toContain('page=2')
    expect(String(spy.mock.calls[0][0])).toContain('per_page=50')
  })

  it('rejects a response that does not match the schema', async () => {
    mockFetch(200, [{ id: 'broken' }])
    await expect(fetchMarkets()).rejects.toThrow()
  })

  it('turns 429 into a readable ApiError', async () => {
    mockFetch(429, {})
    const error = await fetchMarkets().catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      status: 429,
      message: expect.stringContaining('Too many requests'),
    })
  })
})

describe('fetchCoinOHLC', () => {
  it('converts milliseconds to seconds for the chart', async () => {
    mockFetch(200, [[1_700_000_000_000, 1, 2, 0.5, 1.5]])
    await expect(fetchCoinOHLC('bitcoin', 7)).resolves.toEqual([
      { time: 1_700_000_000, open: 1, high: 2, low: 0.5, close: 1.5 },
    ])
  })
})
