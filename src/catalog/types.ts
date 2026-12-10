export interface ProductSummary {
  id: string
  brand: string
  model: string
  /** `null` when the API sends no price. */
  price: number | null
  imageUrl: string
}

export interface ProductOption {
  code: number
  name: string
}

/** Text fields are '' when the API has no value for them. */
export interface ProductDetail extends ProductSummary {
  cpu: string
  ram: string
  os: string
  screenSize: string
  screenResolution: string
  battery: string
  primaryCamera: string
  secondaryCamera: string
  dimensions: string
  weight: string
  colors: ProductOption[]
  storages: ProductOption[]
}
