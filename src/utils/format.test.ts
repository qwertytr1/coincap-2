import { describe, expect, it } from 'vitest'
import { formatCompact, formatPercent, formatPrice, percentColor } from './format'

describe('formatPrice', () => {
  it('shows two decimals for prices from $1', () => {
    expect(formatPrice(98420.154)).toBe('$98,420.15')
  })
  it('keeps more decimals for cheap coins', () => {
    expect(formatPrice(0.000123)).toBe('$0.000123')
  })
  it('renders a dash for missing values', () => {
    expect(formatPrice(null)).toBe('—')
    expect(formatPrice(undefined)).toBe('—')
  })
})

describe('formatCompact', () => {
  it('uses compact notation', () => {
    expect(formatCompact(1_950_000_000_000)).toBe('$1.95T')
    expect(formatCompact(410_300_000_000)).toBe('$410.3B')
  })
})

describe('formatPercent / percentColor', () => {
  it('adds an arrow by sign', () => {
    expect(formatPercent(1.843)).toBe('▲ 1.84%')
    expect(formatPercent(-0.5)).toBe('▼ 0.50%')
  })
  it('picks green for growth and red for decline', () => {
    expect(percentColor(2)).toBe('#16c784')
    expect(percentColor(-2)).toBe('#ea3943')
    expect(percentColor(null)).toBe('#8b8f99')
  })
})
