import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import products from '../test/fixtures/products.json'
import { mockApi } from '../test/mockApi'
import { renderApp } from '../test/renderApp'
import { getCartCount, setCartCount, subscribeToCart } from './cartStore'

describe('contador de la cesta', () => {
  it('empieza en 0', () => {
    expect(getCartCount()).toBe(0)
  })

  it('guarda el número y avisa a los suscriptores', () => {
    const onChange = vi.fn()
    const unsubscribe = subscribeToCart(onChange)

    setCartCount(2)

    expect(getCartCount()).toBe(2)
    expect(localStorage.getItem('cart:count')).toBe('2')
    expect(onChange).toHaveBeenCalledTimes(1)

    unsubscribe()
    setCartCount(3)
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('se sincroniza con otras pestañas', () => {
    const onChange = vi.fn()
    const unsubscribe = subscribeToCart(onChange)

    localStorage.setItem('cart:count', '3')
    window.dispatchEvent(new StorageEvent('storage', { key: 'cart:count', newValue: '3' }))

    expect(onChange).toHaveBeenCalled()
    expect(getCartCount()).toBe(3)
    unsubscribe()
  })

  it('funciona aunque localStorage falle', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Sin espacio', 'QuotaExceededError')
    })

    expect(() => setCartCount(1)).not.toThrow()
    expect(getCartCount()).toBe(0)
  })

  it('la cabecera muestra el contador guardado', async () => {
    localStorage.setItem('cart:count', '2')
    mockApi({ '/product': products })
    renderApp()

    expect(await screen.findByText('2 productos en la cesta')).toBeInTheDocument()
  })
})
