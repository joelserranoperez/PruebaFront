import { formatPrice } from '../shared/format'
import styles from './ProductSpecs.module.css'
import type { ProductDetail } from './types'

export default function ProductSpecs({ product }: { product: ProductDetail }) {
  const specs: [term: string, value: string][] = [
    ['Marca', product.brand],
    ['Modelo', product.model],
    ['Precio', formatPrice(product.price)],
    ['CPU', product.cpu],
    ['RAM', product.ram],
    ['Sistema operativo', product.os],
    ['Pantalla', product.screenSize],
    ['Resolución', product.screenResolution],
    ['Batería', product.battery],
    ['Cámara principal', product.primaryCamera],
    ['Cámara frontal', product.secondaryCamera],
    ['Dimensiones', product.dimensions],
    ['Peso', product.weight],
  ]

  return (
    <dl className={styles.specs}>
      {specs.map(([term, value]) => (
        <div key={term} className={styles.row}>
          <dt>{term}</dt>
          <dd>{value || '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
