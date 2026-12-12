import { useInfiniteQuery } from '@tanstack/react-query'
import { fetchMarkets } from '../api/coingecko'

const PER_PAGE = 20

export function useMarkets() {
  return useInfiniteQuery({
    queryKey: ['markets'],
    queryFn: ({ pageParam }) => fetchMarkets({ page: pageParam, perPage: PER_PAGE }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      // Если последняя страница пустая — больше не грузим
      if (lastPage.length < PER_PAGE) return undefined
      return allPages.length + 1
    },
    staleTime: 30 * 1000,
  })
}
