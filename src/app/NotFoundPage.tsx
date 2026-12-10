import { Link } from 'react-router'
import styles from './states.module.css'

export default function NotFoundPage() {
  return (
    <section className={styles.state}>
      <title>Página no encontrada · Móviles</title>
      <h1>Página no encontrada</h1>
      <p className={styles.hint}>Esta dirección no corresponde a ninguna página de la tienda.</p>
      <Link to="/">Volver al listado</Link>
    </section>
  )
}
