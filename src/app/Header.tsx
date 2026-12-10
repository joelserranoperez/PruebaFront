import { Link } from 'react-router'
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
      </div>
    </header>
  )
}
