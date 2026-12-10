import { Link, useMatches } from 'react-router'
import styles from './Breadcrumbs.module.css'

type CrumbHandle = { crumb?: (data: unknown) => string } | undefined

export default function Breadcrumbs() {
  const matches = useMatches()
  const { pathname, handle, loaderData } = matches[matches.length - 1]
  const crumb = (handle as CrumbHandle)?.crumb
  // While the page is still loading, or if it failed, there is nothing to name yet.
  const label = crumb && loaderData ? crumb(loaderData) : null

  return (
    <nav aria-label="Migas de pan" className={styles.breadcrumbs}>
      <ol className={styles.list}>
        <li>{pathname === '/' ? <span aria-current="page">Inicio</span> : <Link to="/">Inicio</Link>}</li>
        {label && (
          <li>
            <span aria-current="page">{label}</span>
          </li>
        )}
      </ol>
    </nav>
  )
}
