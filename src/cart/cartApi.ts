import { postJson } from '../shared/http'

export interface CartItem {
  id: string
  colorCode: number
  storageCode: number
}

export async function addToCart(item: CartItem): Promise<number> {
  const { count } = await postJson<{ count: number }>('/cart', item)
  return count
}
