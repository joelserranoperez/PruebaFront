import { Link } from 'react-router'
import CartBadge from '../cart/CartBadge'
import Breadcrumbs from './Breadcrumbs'
import styles from './Header.module.css'

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.content}>
        <Link to="/" className={styles.brand}>
          Móviles
        </Link>
        <Breadcrumbs />
        <CartBadge />
      </div>
    </header>
  )
}
