import { useEffect, useState } from 'react'
import styles from './states.module.css'

/** After this long the user is told the free API server may still be waking up. */
export const SLOW_HINT_DELAY = 3000

export default function PageLoading() {
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_HINT_DELAY)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className={styles.state} role="status">
      <p>Cargando…</p>
      {slow && (
        <p className={styles.hint}>
          El servidor de pruebas está arrancando y la primera carga puede tardar hasta un minuto.
        </p>
      )}
    </div>
  )
}
