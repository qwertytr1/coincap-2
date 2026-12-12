import { z } from 'zod'

export const coinMarketSchema = z.object({
  id: z.string(),
  symbol: z.string(),
  name: z.string(),
  image: z.string().url(),
  current_price: z.number().nullable(),
  market_cap: z.number().nullable(),
  market_cap_rank: z.number().nullable(),
  total_volume: z.number().nullable(),
  price_change_percentage_24h: z.number().nullable(),
  price_change_percentage_1h_in_currency: z.number().nullable().optional(),
  price_change_percentage_24h_in_currency: z.number().nullable().optional(),
  price_change_percentage_7d_in_currency: z.number().nullable().optional(),
  sparkline_in_7d: z.object({ price: z.array(z.number()) }).optional(),
})

export const marketsResponseSchema = z.array(coinMarketSchema)

// Тип выводим из схемы — никаких ручных interface
export type CoinMarket = z.infer<typeof coinMarketSchema>
