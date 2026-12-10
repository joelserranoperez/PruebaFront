import { describe, expect, it } from 'vitest'
import { formatPrice } from './format'

describe('formatPrice', () => {
  it('muestra el precio en euros', () => {
    expect(formatPrice(170)).toMatch(/^170\s€$/)
  })

  it('avisa cuando no hay precio', () => {
    expect(formatPrice(null)).toBe('Precio no disponible')
  })
})
