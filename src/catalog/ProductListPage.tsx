import { useLoaderData, useSearchParams } from 'react-router'
import ProductCard from './ProductCard'
import styles from './ProductListPage.module.css'
import SearchBox from './SearchBox'
import { filterProducts } from './filterProducts'
import type { ProductSummary } from './types'

export default function ProductListPage() {
  const products = useLoaderData() as ProductSummary[]
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const results = filterProducts(products, query)

  function search(value: string) {
    // replace keeps one history entry per visit, so Back leaves the list in a single step.
    // flushSync updates the URL inside the keystroke, so the input never lags behind it.
    setSearchParams(value ? { q: value } : {}, { replace: true, preventScrollReset: true, flushSync: true })
  }

  return (
    <>
      <title>Móviles</title>
      <h1 className={styles.title}>Móviles</h1>
      <SearchBox value={query} onChange={search} />
      <p role="status" className={styles.count}>
        {results.length === 1 ? '1 resultado' : `${results.length} resultados`}
      </p>
      {results.length > 0 ? (
        <ul className={styles.grid} aria-label="Productos">
          {results.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>No hay móviles que coincidan con «{query.trim()}».</p>
      )}
    </>
  )
}
