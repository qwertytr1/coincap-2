import { useSearchParams } from 'react-router-dom'
import { useMarkets } from '../../hooks/useMarkets'
import { useWatchListStore } from '../../store/useWatchListStore'
import { CoinRow } from './CoinRow'
import { filterCoins, parseTab, TABS } from './filterCoins'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const COLUMNS = ['1H', '24H', '7D', 'Market cap', 'Volume 24H']

export function MarketsTable() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = parseTab(searchParams.get('tab'))
  const watchlist = useWatchListStore((s) => s.ids)

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useMarkets()

  const coins = data?.pages.flat() ?? []
  const displayed = filterCoins(coins, activeTab, watchlist)

  return (
    <div className="w-full">
      <Tabs value={activeTab} onValueChange={(v) => setSearchParams(v === 'all' ? {} : { tab: v })}>
        <TabsList className="mb-4 rounded-full border border-neutral-700/50 bg-neutral-800/50 p-1">
          {TABS.map((t) => (
            <TabsTrigger
              key={t.value}
              value={t.value}
              className="rounded-full px-5 py-1.5 text-neutral-400 data-active:bg-neutral-700 data-active:text-white"
            >
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : isError ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-border bg-card p-12">
          <p className="mb-4 text-red-500">Failed to load markets: {error.message}</p>
          <Button onClick={() => refetch()} variant="outline">
            Try again
          </Button>
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-xl border border-neutral-800 bg-card">
            <Table>
              <TableHeader>
                <TableRow className="border-neutral-800 hover:bg-transparent">
                  <TableHead className="w-[60px] pl-4 text-neutral-500">#</TableHead>
                  <TableHead className="text-neutral-500">Name</TableHead>
                  <TableHead className="text-right text-neutral-500">Price</TableHead>
                  {COLUMNS.map((c) => (
                    <TableHead key={c} className="text-right text-neutral-500">
                      {c}
                    </TableHead>
                  ))}
                  <TableHead className="pr-4 text-right text-neutral-500">Last 7 days</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayed.map((coin) => (
                  <CoinRow key={coin.id} coin={coin} />
                ))}
              </TableBody>
            </Table>
            {activeTab === 'watchlist' && displayed.length === 0 && (
              <p className="p-10 text-center text-neutral-500">
                Your watchlist is empty. Tap the star next to a coin to add it.
              </p>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between px-2 text-sm text-neutral-500">
            <span>Showing {coins.length} coins</span>
            {hasNextPage && (
              <Button
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="rounded-full border-0 bg-blue-600 px-6 text-white hover:bg-blue-700"
              >
                {isFetchingNextPage ? 'Loading…' : 'Load more'}
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
