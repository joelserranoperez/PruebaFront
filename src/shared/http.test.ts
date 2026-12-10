import { describe, expect, it, vi } from 'vitest'
import { API_URL, getJson, postJson } from './http'

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('getJson', () => {
  it('devuelve el JSON de la respuesta', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([{ id: '1' }]))
    vi.stubGlobal('fetch', fetchMock)

    await expect(getJson('/product')).resolves.toEqual([{ id: '1' }])
    expect(fetchMock).toHaveBeenCalledWith(`${API_URL}/product`, expect.anything())
  })

  it('lanza ApiError con el código si la respuesta falla', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ message: 'Error' }, 500)))

    await expect(getJson('/product/x')).rejects.toMatchObject({ name: 'ApiError', status: 500 })
  })

  it('convierte un fallo de red en ApiError con status 0', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(getJson('/product')).rejects.toMatchObject({ name: 'ApiError', status: 0 })
  })

  it('no convierte la cancelación en un error del API', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new DOMException('Aborted', 'AbortError')))

    await expect(getJson('/product')).rejects.toMatchObject({ name: 'AbortError' })
  })
})

describe('postJson', () => {
  it('envía JSON en las peticiones POST', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ count: 1 }))
    vi.stubGlobal('fetch', fetchMock)
    const item = { id: 'a', colorCode: 1000, storageCode: 2000 }

    await expect(postJson('/cart', item)).resolves.toEqual({ count: 1 })
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/cart`,
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      }),
    )
  })
})
