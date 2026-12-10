import { act, cleanup, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SLOW_HINT_DELAY } from '../app/PageLoading'
import products from '../test/fixtures/products.json'
import { mockApi } from '../test/mockApi'
import { renderApp } from '../test/renderApp'

describe('listado de productos', () => {
  it('muestra todos los productos del API', async () => {
    mockApi({ '/product': products })
    renderApp()

    const list = await screen.findByRole('list', { name: 'Productos' })
    expect(within(list).getAllByRole('link')).toHaveLength(3)
    expect(within(list).getByRole('link', { name: /Acer Iconia Talk S/ })).toHaveTextContent(/170\s€/)
    expect(within(list).getByRole('link', { name: /alcatel Flash \(2017\)/ })).toHaveTextContent(
      'Precio no disponible',
    )
  })

  it('avisa de que el servidor puede tardar si la carga se alarga', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    renderApp()

    expect(await screen.findByText('Cargando…')).toBeInTheDocument()
    expect(screen.queryByText(/puede tardar hasta un minuto/)).not.toBeInTheDocument()

    await act(() => vi.advanceTimersByTimeAsync(SLOW_HINT_DELAY))

    expect(screen.getByText(/puede tardar hasta un minuto/)).toBeInTheDocument()
  })

  it('muestra un error y se recupera al reintentar', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response('{}', { status: 500 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(products), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const { user } = renderApp()

    await user.click(await screen.findByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByRole('link', { name: /Acer Iconia Talk S/ })).toBeInTheDocument()
  })

  it('no vuelve a pedir el listado dentro de la hora', async () => {
    const fetchMock = mockApi({ '/product': products })
    renderApp()
    await screen.findByRole('link', { name: /Acer Iconia Talk S/ })
    cleanup()

    renderApp()

    expect(await screen.findByRole('link', { name: /Acer Iconia Talk S/ })).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('muestra la página 404 en rutas desconocidas', async () => {
    renderApp('/no-existe')

    expect(await screen.findByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument()
  })
})

describe('búsqueda', () => {
  it('filtra mientras se escribe y guarda la búsqueda en la URL', async () => {
    mockApi({ '/product': products })
    const { router, user } = renderApp()

    await user.type(await screen.findByRole('searchbox', { name: 'Buscar por marca o modelo' }), 'iconia')

    expect(within(screen.getByRole('list', { name: 'Productos' })).getAllByRole('link')).toHaveLength(1)
    expect(screen.getByRole('status')).toHaveTextContent('1 resultado')
    expect(router.state.location.search).toBe('?q=iconia')
  })

  it('restaura la búsqueda desde la URL', async () => {
    mockApi({ '/product': products })
    renderApp('/?q=alcatel')

    const list = await screen.findByRole('list', { name: 'Productos' })
    expect(within(list).getAllByRole('link')).toHaveLength(1)
    expect(within(list).getByRole('link', { name: /Flash \(2017\)/ })).toBeInTheDocument()
    expect(screen.getByRole('searchbox')).toHaveValue('alcatel')
  })

  it('avisa cuando nada coincide', async () => {
    mockApi({ '/product': products })
    renderApp('/?q=nokia')

    expect(await screen.findByText('No hay móviles que coincidan con «nokia».')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('0 resultados')
  })
})
