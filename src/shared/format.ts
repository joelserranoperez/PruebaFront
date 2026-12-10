const euros = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export function formatPrice(price: number | null): string {
  return price === null ? 'Precio no disponible' : euros.format(price)
}
