import { describe, expect, it } from 'vitest'
import products from '../test/fixtures/products.json'
import { filterProducts } from './filterProducts'
import { toProductSummary } from './mappers'

const catalog = products.map(toProductSummary)
const models = (query: string) => filterProducts(catalog, query).map((product) => product.model)

describe('filterProducts', () => {
  it('vacía devuelve todo', () => {
    expect(models('')).toHaveLength(3)
    expect(models('   ')).toHaveLength(3)
  })

  it('busca en marca y modelo sin mayúsculas', () => {
    expect(models('ACER talk')).toEqual(['Iconia Talk S'])
  })

  it('ignora los acentos', () => {
    expect(models('alcátel')).toEqual(['Flash (2017)'])
  })

  it('sin coincidencias devuelve []', () => {
    expect(models('nokia')).toEqual([])
  })
})
