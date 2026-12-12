import { useEffect, useRef } from 'react'
import { useTicksStore } from '../store/useTicksStore'

// id монеты в CoinGecko → торговая пара Binance (нижний регистр)
export const SYMBOL_MAP: Record<string, string> = {
  bitcoin: 'btcusdt',
  ethereum: 'ethusdt',
  solana: 'solusdt',
  binancecoin: 'bnbusdt',
  ripple: 'xrpusdt',
  dogecoin: 'dogeusdt',
  cardano: 'adausdt',
  'avalanche-2': 'avaxusdt',
  tron: 'trxusdt',
  chainlink: 'linkusdt',
  polkadot: 'dotusdt',
  litecoin: 'ltcusdt',
}

// Обратная карта, чтобы не искать id перебором на каждом сообщении
const ID_BY_SYMBOL: Record<string, string> = Object.fromEntries(
  Object.entries(SYMBOL_MAP).map(([id, symbol]) => [symbol, id])
)

const FLUSH_INTERVAL_MS = 250
const RECONNECT_DELAY_MS = 3000

/**
 * Подписывается на miniTicker Binance по WebSocket и складывает цены в стор.
 * Тики копятся в буфере и сбрасываются раз в 250 мс, чтобы таблица
 * не перерисовывалась на каждое сообщение.
 */
export function useLivePrices() {
  const setTicks = useTicksStore((s) => s.setTicks)
  const bufferRef = useRef<Record<string, number>>({})

  useEffect(() => {
    const streams = Object.values(SYMBOL_MAP)
      .map((s) => `${s}@miniTicker`)
      .join('/')
    const url = `wss://stream.binance.com:9443/stream?streams=${streams}`

    let ws: WebSocket | null = null
    let reconnectTimer: number | undefined
    let disposed = false

    const connect = () => {
      ws = new WebSocket(url)
      ws.onmessage = (event) => {
        try {
          const { data } = JSON.parse(event.data)
          const id = data?.s ? ID_BY_SYMBOL[String(data.s).toLowerCase()] : undefined
          if (id && data.c) bufferRef.current[id] = parseFloat(data.c)
        } catch {
          // битое сообщение просто пропускаем
        }
      }
      ws.onclose = () => {
        if (!disposed) reconnectTimer = window.setTimeout(connect, RECONNECT_DELAY_MS)
      }
    }

    connect()

    const flushTimer = window.setInterval(() => {
      const batch = bufferRef.current
      if (Object.keys(batch).length > 0) {
        setTicks(batch)
        bufferRef.current = {}
      }
    }, FLUSH_INTERVAL_MS)

    return () => {
      disposed = true
      window.clearTimeout(reconnectTimer)
      window.clearInterval(flushTimer)
      ws?.close()
    }
  }, [setTicks])
}
