import { describe, expect, it } from 'vitest'
import entity from '../test/fixtures/product-entity.json'
import iconia from '../test/fixtures/product-iconia.json'
import noPrice from '../test/fixtures/product-no-price.json'
import products from '../test/fixtures/products.json'
import { toProductDetail, toProductSummary } from './mappers'

describe('toProductSummary', () => {
  it('traduce el producto del listado', () => {
    expect(toProductSummary(products[0])).toEqual({
      id: 'ZmGrkLRPXOTpxsU4jjAcv',
      brand: 'Acer',
      model: 'Iconia Talk S',
      price: 170,
      imageUrl: products[0].imgUrl,
    })
  })

  it('el precio vacío pasa a null', () => {
    expect(toProductSummary(products[2]).price).toBeNull()
  })
})

describe('toProductDetail', () => {
  it('intercambia el tamaño y la resolución de pantalla', () => {
    const product = toProductDetail(iconia)

    expect(product.screenResolution).toMatch(/^720 x 1280/)
    expect(product.screenSize).toMatch(/^7\.0 inches/)
  })

  it('respeta el tamaño y la resolución si llegan bien', () => {
    const product = toProductDetail({
      ...iconia,
      displaySize: iconia.displayResolution,
      displayResolution: iconia.displaySize,
    })

    expect(product.screenResolution).toMatch(/^720 x 1280/)
    expect(product.screenSize).toMatch(/^7\.0 inches/)
  })

  it('une las listas y corrige las erratas', () => {
    const product = toProductDetail(iconia)

    expect(product.primaryCamera).toBe('13 MP, autofocus')
    expect(product.secondaryCamera).toBe('2 MP, 720p')
    expect(product.dimensions).toBe(iconia.dimentions)
  })

  it('decodifica las entidades numéricas', () => {
    expect(toProductDetail(entity).os).toBe(
      'Android 4.2.2 (Jelly Bean), upgradаble to 4.4.2 (KitKat)',
    )
  })

  it('el guion y el vacío quedan como texto vacío', () => {
    const product = toProductDetail(noPrice)

    expect(product.dimensions).toBe('')
    expect(product.weight).toBe('')
  })

  it('el peso lleva unidad', () => {
    expect(toProductDetail(iconia).weight).toBe('260 g')
  })

  it('conserva las opciones de color y almacenamiento', () => {
    const product = toProductDetail(iconia)

    expect(product.colors).toEqual([{ code: 1000, name: 'Black' }])
    expect(product.storages.map((storage) => storage.code)).toEqual([2000, 2001])
  })
})
