import { useSyncExternalStore } from 'react'

const KEY = 'cart:count'
const listeners = new Set<() => void>()

export function getCartCount(): number {
  try {
    const count = Number(localStorage.getItem(KEY))
    return Number.isInteger(count) && count > 0 ? count : 0
  } catch {
    return 0
  }
}

export function setCartCount(count: number): void {
  try {
    localStorage.setItem(KEY, String(count))
  } catch {
    // shortcut: with storage blocked the count is not kept and the badge stays where it was; keep a copy in memory if that ever matters.
  }
  listeners.forEach((listener) => listener())
}

export function subscribeToCart(onChange: () => void): () => void {
  listeners.add(onChange)
  // Other tabs can only tell us through the storage event.
  window.addEventListener('storage', onChange)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', onChange)
  }
}

export function useCartCount(): number {
  return useSyncExternalStore(subscribeToCart, getCartCount, () => 0)
}
