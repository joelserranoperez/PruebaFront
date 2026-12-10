import styles from './CartBadge.module.css'
import { useCartCount } from './cartStore'

export default function CartBadge() {
  const count = useCartCount()
  const label = count === 1 ? '1 producto en la cesta' : `${count} productos en la cesta`

  return (
    // Screen readers get the full sentence; the short visual version is hidden from them.
    <div className={styles.badge} aria-live="polite" aria-atomic="true">
      <span aria-hidden="true" className={styles.visible}>
        Cesta <span className={styles.count}>{count}</span>
      </span>
      <span className={styles.hidden}>{label}</span>
    </div>
  )
}
