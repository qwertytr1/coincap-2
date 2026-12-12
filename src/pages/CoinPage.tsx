import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import { ApiError, fetchCoinDetail } from '../api/coingecko'
import { PriceChart } from '../components/coin/PriceChart'
import { formatCompact, formatPercent, formatPrice } from '../utils/format'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default function CoinPage() {
  const { id = '' } = useParams<{ id: string }>()
  const {
    data: coin,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['coin', id],
    queryFn: () => fetchCoinDetail(id),
    enabled: id !== '',
    staleTime: 60_000,
  })

  if (isLoading) return <div className="p-10 text-neutral-500">Loading…</div>
  if (error instanceof ApiError && error.status === 404)
    return <div className="p-10 text-red-500">Coin not found</div>
  if (error || !coin)
    return (
      <div className="p-10">
        <p className="mb-4 text-red-500">{error?.message ?? 'Failed to load coin'}</p>
        <Button variant="outline" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    )

  const market = coin.market_data
  const change24h: number | undefined = market?.price_change_percentage_24h

  return (
    <div className="mx-auto max-w-7xl p-6">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm text-neutral-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> Markets
      </Link>

      <div className="mb-2 flex items-center gap-4">
        <img src={coin.image?.large} width={32} height={32} alt="" className="rounded-full" />
        <h1 className="text-2xl font-bold text-white">{coin.name}</h1>
        <span className="text-lg font-medium text-neutral-500">{coin.symbol?.toUpperCase()}</span>
        <span className="rounded bg-neutral-800 px-2 py-1 text-xs text-neutral-400">
          Rank #{coin.market_cap_rank}
        </span>
      </div>

      <div className="mb-8 flex items-baseline gap-4">
        <span className="text-5xl font-bold tracking-tight text-white">
          {formatPrice(market?.current_price?.usd)}
        </span>
        <span
          className={`text-lg font-medium ${(change24h ?? 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}
        >
          {formatPercent(change24h)} (24h)
        </span>
      </div>

      <Card className="mb-6 border-neutral-800 bg-card">
        <CardContent className="p-6">
          <PriceChart coinId={id} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Market cap" value={formatCompact(market?.market_cap?.usd)} />
        <StatCard title="Volume 24h" value={formatCompact(market?.total_volume?.usd)} />
        <StatCard
          title="Circulating supply"
          value={
            market?.circulating_supply != null
              ? new Intl.NumberFormat('en-US', { notation: 'compact' }).format(
                  market.circulating_supply
                )
              : '—'
          }
        />
        <StatCard
          title="24h high / low"
          value={`${formatPrice(market?.high_24h?.usd)} / ${formatPrice(market?.low_24h?.usd)}`}
        />
      </div>
    </div>
  )
}

function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <Card className="border-neutral-800 bg-card">
      <CardContent className="p-5">
        <p className="mb-1 text-sm text-neutral-500">{title}</p>
        <p className="text-lg font-bold text-white">{value}</p>
      </CardContent>
    </Card>
  )
}
