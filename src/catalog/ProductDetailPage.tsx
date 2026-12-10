import { Link, useLoaderData, useLocation, useNavigate } from 'react-router'
import AddToCartForm from '../cart/AddToCartForm'
import { formatPrice } from '../shared/format'
import styles from './ProductDetailPage.module.css'
import ProductSpecs from './ProductSpecs'
import type { ProductDetail } from './types'

export default function ProductDetailPage() {
  const product = useLoaderData() as ProductDetail
  const location = useLocation()
  const navigate = useNavigate()
  const name = `${product.brand} ${product.model}`
  const fromList = (location.state as { fromList?: boolean } | null)?.fromList === true

  return (
    <>
      <title>{`${name} · Móviles`}</title>
      <Link
        to="/"
        className={styles.back}
        onClick={(event) => {
          // Going back in history restores the search and the scroll position; modified clicks keep the plain link.
          if (fromList && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) {
            event.preventDefault()
            navigate(-1)
          }
        }}
      >
        Volver al listado
      </Link>
      <article className={styles.detail}>
        <img src={product.imageUrl} alt={name} className={styles.image} />
        <div>
          <h1 className={styles.title}>{name}</h1>
          <p className={styles.price}>{formatPrice(product.price)}</p>
          <AddToCartForm key={product.id} product={product} />
          <ProductSpecs product={product} />
        </div>
      </article>
    </>
  )
}
