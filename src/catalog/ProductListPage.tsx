import { useLoaderData } from 'react-router'
import ProductCard from './ProductCard'
import styles from './ProductListPage.module.css'
import type { ProductSummary } from './types'

export default function ProductListPage() {
  const products = useLoaderData() as ProductSummary[]

  return (
    <>
      <title>Móviles</title>
      <h1 className={styles.title}>Móviles</h1>
      <ul className={styles.grid} aria-label="Productos">
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </>
  )
}
