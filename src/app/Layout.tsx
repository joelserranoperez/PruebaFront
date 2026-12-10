import { Outlet, ScrollRestoration, useNavigation } from 'react-router'
import Header from './Header'
import styles from './Layout.module.css'

export default function Layout() {
  const navigation = useNavigation()

  return (
    <>
      <Header />
      {navigation.state === 'loading' && (
        <div className={styles.progress} role="progressbar" aria-label="Cargando la página" />
      )}
      <main className={styles.main}>
        <Outlet />
      </main>
      <ScrollRestoration />
    </>
  )
}
