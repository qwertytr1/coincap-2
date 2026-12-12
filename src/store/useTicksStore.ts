import { create } from 'zustand'

interface TicksState {
  ticks: Record<string, number>
  setTicks: (batch: Record<string, number>) => void
}

export const useTicksStore = create<TicksState>((set) => ({
  ticks: {},
  setTicks: (batch) =>
    set((state) => ({
      ticks: { ...state.ticks, ...batch },
    })),
}))
