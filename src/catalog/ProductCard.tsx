import { Link } from 'react-router'
import { formatPrice } from '../shared/format'
import styles from './ProductCard.module.css'
import type { ProductSummary } from './types'

export default function ProductCard({ product }: { product: ProductSummary }) {
  return (
    <Link to={`/product/${product.id}`} state={{ fromList: true }} className={styles.card}>
      {/* The brand and model below already name the link, so the image is decorative here. */}
      <img src={product.imageUrl} alt="" loading="lazy" className={styles.image} />
      {/* Explicit spaces keep the link's accessible name readable: "Acer Iconia Talk S 170 €". */}
      <span className={styles.brand}>{product.brand}</span>{' '}
      <span className={styles.model}>{product.model}</span>{' '}
      <span className={styles.price}>{formatPrice(product.price)}</span>
    </Link>
  )
}
