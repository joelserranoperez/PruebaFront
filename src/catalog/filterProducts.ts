import type { ProductSummary } from './types'

// NFD splits "á" into "a" plus a combining mark, so dropping the marks makes the search accent-blind.
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function filterProducts(products: ProductSummary[], query: string): ProductSummary[] {
  const words = fold(query).split(/\s+/).filter(Boolean)
  return products.filter((product) => {
    const name = fold(`${product.brand} ${product.model}`)
    return words.every((word) => name.includes(word))
  })
}
