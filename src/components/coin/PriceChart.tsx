import { useEffect, useRef, useState } from 'react'
import { createChart, CandlestickSeries, type IChartApi, type ISeriesApi } from 'lightweight-charts'
import { useQuery } from '@tanstack/react-query'
import { fetchCoinOHLC } from '../../api/coingecko'
import { Button } from '@/components/ui/button'

const TIMEFRAMES = [
  { label: '1D', days: 1 },
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '1Y', days: 365 },
]

export function PriceChart({ coinId }: { coinId: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const [days, setDays] = useState(7)

  const { data, isLoading, error } = useQuery({
    queryKey: ['ohlc', coinId, days],
    queryFn: () => fetchCoinOHLC(coinId, days),
    staleTime: 60_000,
  })

  // Создание графика один раз
  useEffect(() => {
    if (!containerRef.current) return

    const chart = createChart(containerRef.current, {
      layout: { background: { color: 'transparent' }, textColor: '#8b8f99' },
      grid: { vertLines: { color: '#1f2430' }, horzLines: { color: '#1f2430' } },
      rightPriceScale: { borderColor: '#2a2d35' },
      timeScale: { borderColor: '#2a2d35', timeVisible: true },
      autoSize: true,
    })

    const series = chart.addSeries(CandlestickSeries, {
      upColor: '#16c784',
      downColor: '#ea3943',
      borderUpColor: '#16c784',
      borderDownColor: '#ea3943',
      wickUpColor: '#16c784',
      wickDownColor: '#ea3943',
    })

    chartRef.current = chart
    seriesRef.current = series

    return () => {
      chart.remove()
      chartRef.current = null
      seriesRef.current = null
    }
  }, [])

  // Обновление данных
  useEffect(() => {
    if (!data || !seriesRef.current || !chartRef.current) return

    // data уже типизирована из API как CandlestickData[]
    seriesRef.current.setData(data)
    chartRef.current.timeScale().fitContent()
  }, [data])

  return (
    <div>
      <div className="mb-3 flex gap-2">
        {TIMEFRAMES.map((tf) => (
          <Button
            key={tf.label}
            variant={days === tf.days ? 'default' : 'outline'}
            size="sm"
            onClick={() => setDays(tf.days)}
          >
            {tf.label}
          </Button>
        ))}
      </div>
      {isLoading && <p className="text-[#8b8f99]">Loading chart…</p>}
      {error && <p className="text-red-500">{error.message}</p>}
      <div ref={containerRef} className="h-[400px]" />
    </div>
  )
}
