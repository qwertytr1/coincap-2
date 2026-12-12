import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Sparkline } from './SparkLine'

describe('Sparkline', () => {
  it('draws a green line when the price went up', () => {
    const { container } = render(<Sparkline data={[1, 3, 2, 5]} />)
    const line = container.querySelector('polyline')
    expect(line).toHaveAttribute('stroke', '#16c784')
    expect(line?.getAttribute('points')?.split(' ')).toHaveLength(4)
  })

  it('draws a red line when the price went down', () => {
    const { container } = render(<Sparkline data={[5, 4, 1]} />)
    expect(container.querySelector('polyline')).toHaveAttribute('stroke', '#ea3943')
  })

  it('renders an empty placeholder without enough points', () => {
    const { container } = render(<Sparkline data={[1]} />)
    expect(container.querySelector('svg')).toBeNull()
  })
})
