import type { ProductDetail, ProductOption, ProductSummary } from './types'

/** Some fields arrive as a string for one product and as a list for another. */
type ApiText = string | string[]

export interface ApiProduct {
  id: string
  brand: string
  model: string
  price: string
  imgUrl: string
}

export interface ApiProductDetail extends ApiProduct {
  cpu: ApiText
  ram: ApiText
  os: ApiText
  displaySize: ApiText
  displayResolution: ApiText
  battery: ApiText
  primaryCamera: ApiText
  secondaryCmera: ApiText
  dimentions: ApiText
  weight: ApiText
  options: { colors: ProductOption[]; storages: ProductOption[] }
}

const RESOLUTION = /\d+\s*x\s*\d+/

function decodeEntities(value: string): string {
  return value.replace(/&#(x?)([0-9a-f]+);/gi, (_, hex: string, code: string) =>
    String.fromCodePoint(Number.parseInt(code, hex ? 16 : 10)),
  )
}

function text(value: ApiText): string {
  const parts = (Array.isArray(value) ? value : [value])
    .map((part) => decodeEntities(part.trim()))
    .filter((part) => part !== '' && part !== '-')
  return parts.join(', ')
}

function parsePrice(value: string): number | null {
  const price = Number.parseFloat(value)
  return Number.isFinite(price) ? price : null
}

export function toProductSummary(raw: ApiProduct): ProductSummary {
  return {
    id: raw.id,
    brand: raw.brand,
    model: raw.model,
    price: parsePrice(raw.price),
    imageUrl: raw.imgUrl,
  }
}

export function toProductDetail(raw: ApiProductDetail): ProductDetail {
  const size = text(raw.displaySize)
  const resolution = text(raw.displayResolution)
  // The API swaps these two fields. Telling them apart by content keeps working if they fix it.
  const [screenResolution, screenSize] = RESOLUTION.test(size) ? [size, resolution] : [resolution, size]
  const weight = text(raw.weight)

  return {
    ...toProductSummary(raw),
    cpu: text(raw.cpu),
    ram: text(raw.ram),
    os: text(raw.os),
    screenSize,
    screenResolution,
    battery: text(raw.battery),
    primaryCamera: text(raw.primaryCamera),
    secondaryCamera: text(raw.secondaryCmera),
    dimensions: text(raw.dimentions),
    weight: weight && `${weight} g`,
    colors: raw.options.colors,
    storages: raw.options.storages,
  }
}
