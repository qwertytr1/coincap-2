import { beforeEach, describe, expect, it } from 'vitest'
import { useWatchListStore } from './useWatchListStore'

describe('useWatchListStore', () => {
  beforeEach(() => useWatchListStore.setState({ ids: [] }))

  it('adds and removes a coin', () => {
    const { toggle } = useWatchListStore.getState()
    toggle('bitcoin')
    expect(useWatchListStore.getState().has('bitcoin')).toBe(true)
    toggle('bitcoin')
    expect(useWatchListStore.getState().has('bitcoin')).toBe(false)
  })

  it('persists the list to localStorage', () => {
    useWatchListStore.getState().toggle('ethereum')
    const saved = JSON.parse(localStorage.getItem('coincap-watchlist') ?? '{}')
    expect(saved.state.ids).toEqual(['ethereum'])
  })
})
