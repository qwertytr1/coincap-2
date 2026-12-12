// Цена: $98,420.15 или $0.3921 (мелкие — больше знаков)
export function formatPrice(value: number | null | undefined): string {
  if (value == null) return '—'
  if (value >= 1) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(value)
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 6,
  }).format(value)
}

// Компактно: $1.95T, $410.3B, $27.9B
export function formatCompact(value: number | null | undefined): string {
  if (value == null) return '—'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(value)
}

// Процент: 1.84% с цветом и стрелкой
export function formatPercent(value: number | null | undefined): string {
  if (value == null) return '—'
  return `${value >= 0 ? '▲' : '▼'} ${Math.abs(value).toFixed(2)}%`
}

export function percentColor(value: number | null | undefined): string {
  if (value == null) return '#8b8f99'
  return value >= 0 ? '#16c784' : '#ea3943'
}
