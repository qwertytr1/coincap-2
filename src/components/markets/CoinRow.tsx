import { memo, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import type { CoinMarket } from '../../api/schemas'
import { formatCompact, formatPercent, formatPrice } from '../../utils/format'
import { useTicksStore } from '../../store/useTicksStore'
import { useWatchListStore } from '../../store/useWatchListStore'
import { Sparkline } from './SparkLine'
import { TableCell, TableRow } from '@/components/ui/table'

// memo + точечная подписка на стор: при новом тике перерисовывается только строка этой монеты
export const CoinRow = memo(function CoinRow({ coin }: { coin: CoinMarket }) {
  const tick = useTicksStore((s) => s.ticks[coin.id])
  const price = tick ?? coin.current_price
  const flash = usePriceFlash(tick)

  const starred = useWatchListStore((s) => s.ids.includes(coin.id))
  const toggle = useWatchListStore((s) => s.toggle)

  return (
    <TableRow className="border-neutral-800/50 transition-colors hover:bg-neutral-800/30">
      <TableCell className="pl-4 text-sm text-neutral-400">{coin.market_cap_rank ?? '—'}</TableCell>

      <TableCell>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => toggle(coin.id)}
            aria-label={
              starred ? `Remove ${coin.name} from watchlist` : `Add ${coin.name} to watchlist`
            }
            aria-pressed={starred}
            className="text-neutral-600 transition-colors hover:text-yellow-500"
          >
            <Star className={`h-4 w-4 ${starred ? 'fill-yellow-500 text-yellow-500' : ''}`} />
          </button>
          <Link to={`/coin/${coin.id}`} className="flex items-center gap-3 text-white no-underline">
            <img src={coin.image} width={24} height={24} alt="" className="rounded-full" />
            <span className="text-sm font-semibold">{coin.name}</span>
            <span className="rounded bg-neutral-800 px-1.5 py-0.5 text-xs font-medium text-neutral-500">
              {coin.symbol.toUpperCase()}
            </span>
          </Link>
        </div>
      </TableCell>

      <TableCell
        className={`text-right text-sm font-medium transition-colors ${
          flash === 'up' ? 'text-green-400' : flash === 'down' ? 'text-red-400' : 'text-white'
        }`}
      >
        {formatPrice(price)}
      </TableCell>

      <TableCell className="text-right">
        <PercentCell value={coin.price_change_percentage_1h_in_currency} />
      </TableCell>
      <TableCell className="text-right">
        <PercentCell value={coin.price_change_percentage_24h} />
      </TableCell>
      <TableCell className="text-right">
        <PercentCell value={coin.price_change_percentage_7d_in_currency} />
      </TableCell>

      <TableCell className="text-right text-sm text-neutral-300">
        {formatCompact(coin.market_cap)}
      </TableCell>
      <TableCell className="text-right text-sm text-neutral-300">
        {formatCompact(coin.total_volume)}
      </TableCell>

      <TableCell className="pr-4 text-right">
        <div className="flex justify-end">
          <Sparkline data={coin.sparkline_in_7d?.price ?? []} />
        </div>
      </TableCell>
    </TableRow>
  )
})

// Подсветка цены зелёным/красным на 400 мс, когда пришёл новый тик
function usePriceFlash(tick: number | undefined) {
  const prevRef = useRef<number | null>(null)
  const [flash, setFlash] = useState<'up' | 'down' | null>(null)

  useEffect(() => {
    if (tick == null) return
    const prev = prevRef.current
    prevRef.current = tick
    if (prev === null || tick === prev) return
    setFlash(tick > prev ? 'up' : 'down')
    const t = setTimeout(() => setFlash(null), 400)
    return () => clearTimeout(t)
  }, [tick])

  return flash
}

function PercentCell({ value }: { value: number | null | undefined }) {
  if (value == null) return <span className="text-neutral-500">—</span>
  return (
    <span className={`text-xs font-medium ${value >= 0 ? 'text-green-400' : 'text-red-400'}`}>
      {formatPercent(value)}
    </span>
  )
}
