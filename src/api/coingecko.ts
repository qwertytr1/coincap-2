import { marketsResponseSchema, type CoinMarket } from './schemas'
import type { UTCTimestamp, CandlestickData } from 'lightweight-charts'
const BASE_URL = 'https://api.coingecko.com/api/v3'

// Ошибка API с HTTP-статусом, чтобы UI мог отличить «не найдено» от лимита запросов
export class ApiError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function toApiError(status: number): ApiError {
  if (status === 404) return new ApiError(status, 'Not found')
  if (status === 429)
    return new ApiError(status, 'Too many requests to CoinGecko, try again in a minute')
  return new ApiError(status, `CoinGecko error ${status}`)
}

const getHeaders = (): Record<string, string> => {
  const key = import.meta.env.VITE_COINGECKO_API_KEY
  return key ? { 'x-cg-demo-api-key': key } : {}
}

export async function fetchMarkets({
  page = 1,
  perPage = 20,
}: { page?: number; perPage?: number } = {}): Promise<CoinMarket[]> {
  const url = `${BASE_URL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${perPage}&page=${page}&sparkline=true&price_change_percentage=1h,24h,7d`

  const res = await fetch(url, { headers: getHeaders() })

  if (!res.ok) throw toApiError(res.status)

  const json = await res.json()
  return marketsResponseSchema.parse(json)
}
// Детали монеты
export async function fetchCoinDetail(id: string) {
  const url = `${BASE_URL}/coins/${id}?localization=false&tickers=false&community_data=false&developer_data=false`
  const res = await fetch(url, { headers: getHeaders() })
  if (!res.ok) throw toApiError(res.status)
  return res.json()
}

// OHLC для свечей (Demo API)
export async function fetchCoinOHLC(id: string, days: number): Promise<CandlestickData[]> {
  const url = `${BASE_URL}/coins/${id}/ohlc?vs_currency=usd&days=${days}`
  const res = await fetch(url, { headers: getHeaders() })
  if (!res.ok) throw toApiError(res.status)

  const raw: number[][] = await res.json()

  return raw.map(([time, open, high, low, close]) => ({
    time: (time / 1000) as UTCTimestamp,
    open,
    high,
    low,
    close,
  }))
}

// market_chart для area-графика (цена + объём)
export async function fetchCoinMarketChart(id: string, days: number) {
  const url = `${BASE_URL}/coins/${id}/market_chart?vs_currency=usd&days=${days}`
  const res = await fetch(url, { headers: getHeaders() })
  if (!res.ok) throw toApiError(res.status)
  return res.json()
}
