import { MarketsTable } from '../components/markets/MarketsTable'
import { useLivePrices } from '../hooks/useLivePrices'

export function MarketsPage() {
  useLivePrices()

  return (
    <div className="mx-auto max-w-7xl p-6">
      <h1 className="mb-6 text-2xl font-bold text-white">Cryptocurrency prices</h1>
      <MarketsTable />
    </div>
  )
}
