import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { API_URL } from '../shared/http'
import iconia from '../test/fixtures/product-iconia.json'
import noPrice from '../test/fixtures/product-no-price.json'
import single from '../test/fixtures/product-single.json'
import products from '../test/fixtures/products.json'
import { mockApi } from '../test/mockApi'
import { renderApp } from '../test/renderApp'

const ICONIA = '/product/ZmGrkLRPXOTpxsU4jjAcv'
const SINGLE = '/product/urpRcsTH4SuKPcGrzy-pa'
const NO_PRICE = '/product/pMZMhe_ZaAPZoaCCtlDrg'

const addButton = () => screen.findByRole('button', { name: /Añadir a la cesta|Añadiendo…/ })

describe('añadir a la cesta', () => {
  it('con una sola opción viene seleccionada', async () => {
    mockApi({ [SINGLE]: single })
    renderApp(SINGLE)

    const button = await addButton()
    expect(screen.getByRole('radio', { name: 'Black' })).toBeChecked()
    expect(screen.getByRole('radio', { name: '16 GB' })).toBeChecked()
    expect(button).not.toHaveAttribute('aria-disabled', 'true')
  })

  it('pide elegir cuando hay varias opciones', async () => {
    mockApi({ [ICONIA]: iconia })
    const { user } = renderApp(ICONIA)

    const button = await addButton()
    const storage = screen.getByRole('group', { name: 'Almacenamiento' })
    expect(screen.getByRole('radio', { name: 'Black' })).toBeChecked()
    expect(within(storage).getAllByRole('radio').filter((radio) => (radio as HTMLInputElement).checked)).toHaveLength(0)
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(button).toHaveAccessibleDescription('Elige almacenamiento y color.')

    await user.click(screen.getByRole('radio', { name: '32 GB' }))

    expect(button).not.toHaveAttribute('aria-disabled', 'true')
  })

  it('no deja comprar un producto sin precio', async () => {
    mockApi({ [NO_PRICE]: noPrice })
    renderApp(NO_PRICE)

    const button = await addButton()
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(button).toHaveAccessibleDescription('Este producto no tiene precio y no se puede comprar.')
  })

  it('añade a la cesta y actualiza la cabecera', async () => {
    mockApi({ '/product': products, [ICONIA]: iconia, '/cart': { count: 1 } })
    const { user } = renderApp()

    await user.click(await screen.findByRole('link', { name: /Iconia Talk S/ }))
    await user.click(await screen.findByRole('radio', { name: '32 GB' }))
    await user.click(await addButton())

    expect(await screen.findByText('Añadido a la cesta.')).toBeInTheDocument()
    expect(screen.getByText('1 producto en la cesta')).toBeInTheDocument()
    const [, init] = vi.mocked(fetch).mock.calls.find(([url]) => String(url) === `${API_URL}/cart`) ?? []
    expect(init).toMatchObject({ method: 'POST' })
    expect(JSON.parse(String(init?.body))).toEqual({ id: 'ZmGrkLRPXOTpxsU4jjAcv', colorCode: 1000, storageCode: 2001 })
  })

  it('mientras añade avisa y el botón conserva el foco', async () => {
    let answer: (response: Response) => void = () => {}
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) =>
        String(input).endsWith('/cart')
          ? new Promise<Response>((resolve) => {
              answer = resolve
            })
          : Promise.resolve(new Response(JSON.stringify(iconia), { status: 200 })),
      ),
    )
    const { user } = renderApp(ICONIA)

    await user.click(await screen.findByRole('radio', { name: '32 GB' }))
    await user.click(await addButton())

    const button = await screen.findByRole('button', { name: 'Añadiendo…' })
    expect(button).toHaveFocus()
    expect(button).toHaveAttribute('aria-disabled', 'true')

    // React holds every later transition until this action ends, so it must not be left hanging.
    answer(new Response(JSON.stringify({ count: 1 }), { status: 200 }))
    expect(await screen.findByText('Añadido a la cesta.')).toBeInTheDocument()
  })

  it('si el API falla no cambia el contador', async () => {
    mockApi({ [ICONIA]: iconia })
    const { user } = renderApp(ICONIA)

    await user.click(await screen.findByRole('radio', { name: '32 GB' }))
    await user.click(await addButton())

    expect(await screen.findByRole('alert')).toHaveTextContent('No se ha podido añadir. Inténtalo de nuevo.')
    expect(screen.getByText('0 productos en la cesta')).toBeInTheDocument()
  })
})
