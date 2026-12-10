import { getJson } from '../shared/http'
import { cached } from '../shared/ttlCache'
import { toProductDetail, toProductSummary, type ApiProduct, type ApiProductDetail } from './mappers'
import type { ProductDetail, ProductSummary } from './types'

// The cache keeps the raw API response, so a change in the mappers never meets data in an old shape.

export async function fetchProducts(signal?: AbortSignal): Promise<ProductSummary[]> {
  const products = await cached('products', () => getJson<ApiProduct[]>('/product', signal))
  return products.map(toProductSummary)
}

export async function fetchProduct(id: string, signal?: AbortSignal): Promise<ProductDetail> {
  const product = await cached(`product:${id}`, () =>
    getJson<ApiProductDetail>(`/product/${encodeURIComponent(id)}`, signal),
  )
  return toProductDetail(product)
}
