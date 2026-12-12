import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface WatchListState {
  ids: string[]
  toggle: (id: string) => void
  has: (id: string) => boolean
}

// Избранные монеты хранятся в localStorage и переживают перезагрузку страницы
export const useWatchListStore = create<WatchListState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) =>
        set((state) => ({
          ids: state.ids.includes(id) ? state.ids.filter((x) => x !== id) : [...state.ids, id],
        })),
      has: (id) => get().ids.includes(id),
    }),
    { name: 'coincap-watchlist' }
  )
)
