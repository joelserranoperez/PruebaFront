import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import iconia from '../test/fixtures/product-iconia.json'
import single from '../test/fixtures/product-single.json'
import products from '../test/fixtures/products.json'
import { mockApi } from '../test/mockApi'
import { renderApp } from '../test/renderApp'

const ICONIA = '/product/ZmGrkLRPXOTpxsU4jjAcv'
const SINGLE = '/product/urpRcsTH4SuKPcGrzy-pa'

// The value a <dl> shows next to one of its terms.
const spec = (term: string) => screen.getByText(term, { selector: 'dt' }).nextElementSibling

describe('detalle del producto', () => {
  it('muestra la ficha técnica', async () => {
    mockApi({ [ICONIA]: iconia })
    renderApp(ICONIA)

    expect(await screen.findByRole('heading', { level: 1, name: 'Acer Iconia Talk S' })).toBeInTheDocument()
    expect(spec('CPU')).toHaveTextContent('Quad-core 1.3 GHz Cortex-A53')
    expect(spec('Peso')).toHaveTextContent('260 g')
  })

  it('muestra un guion en los datos que faltan', async () => {
    mockApi({ [SINGLE]: single })
    renderApp(SINGLE)

    await screen.findByRole('heading', { level: 1 })
    expect(spec('Peso')).toHaveTextContent('—')
  })

  it('muestra la miga del producto', async () => {
    mockApi({ [ICONIA]: iconia })
    renderApp(ICONIA)

    await screen.findByRole('heading', { level: 1 })
    const breadcrumbs = screen.getByRole('navigation', { name: 'Migas de pan' })
    expect(within(breadcrumbs).getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '/')
    expect(within(breadcrumbs).getByText('Acer Iconia Talk S')).toHaveAttribute('aria-current', 'page')
  })

  it('al volver conserva la búsqueda', async () => {
    mockApi({ '/product': products, [ICONIA]: iconia })
    const { router, user } = renderApp('/?q=iconia')

    await user.click(await screen.findByRole('link', { name: /Iconia Talk S/ }))
    await user.click(await screen.findByRole('link', { name: 'Volver al listado' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
    expect(router.state.location.search).toBe('?q=iconia')
  })

  it('sin venir del listado vuelve a la portada', async () => {
    mockApi({ '/product': products, [ICONIA]: iconia })
    const { router, user } = renderApp(ICONIA)

    await screen.findByRole('heading', { level: 1, name: 'Acer Iconia Talk S' })
    const back = screen.getByRole('link', { name: 'Volver al listado' })
    expect(back).toHaveAttribute('href', '/')
    await user.click(back)

    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
    expect(router.state.location.search).toBe('')
  })

  it('un producto que no existe muestra el error', async () => {
    mockApi({})
    renderApp('/product/no-existe')

    expect(await screen.findByRole('heading', { name: 'No se ha podido cargar la página' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver al listado' })).toHaveAttribute('href', '/')
  })
})
