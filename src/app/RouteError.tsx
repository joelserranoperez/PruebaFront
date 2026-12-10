import { Link, useLocation, useRevalidator, useRouteError } from 'react-router'
import { ApiError } from '../shared/http'
import styles from './states.module.css'

export default function RouteError() {
  const error = useRouteError()
  const { revalidate } = useRevalidator()
  const { pathname } = useLocation()
  const offline = error instanceof ApiError && error.status === 0

  return (
    <section className={styles.state}>
      <title>Error · Móviles</title>
      <h1>No se ha podido cargar la página</h1>
      <p className={styles.hint}>
        {offline
          ? 'No hay conexión con el servidor. Comprueba tu conexión a internet.'
          : 'Puede que el servidor de pruebas esté arrancando o tenga un problema temporal.'}
      </p>
      <button type="button" className={styles.button} onClick={() => revalidate()}>
        Reintentar
      </button>
      {pathname !== '/' && <Link to="/">Volver al listado</Link>}
    </section>
  )
}
