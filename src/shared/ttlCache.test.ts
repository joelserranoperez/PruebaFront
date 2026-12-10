import { describe, expect, it, vi } from 'vitest'
import { ONE_HOUR, cached } from './ttlCache'

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value)
    },
  }
}

describe('cached', () => {
  it('sirve lo guardado durante la primera hora', async () => {
    const storage = memoryStorage()
    const load = vi.fn().mockResolvedValue('datos')
    let now = 0

    await cached('k', load, { storage, now: () => now })
    now = ONE_HOUR - 1

    await expect(cached('k', load, { storage, now: () => now })).resolves.toBe('datos')
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('vuelve a pedir al cumplirse la hora', async () => {
    const storage = memoryStorage()
    const load = vi.fn().mockResolvedValueOnce('viejo').mockResolvedValueOnce('nuevo')
    let now = 0

    await cached('k', load, { storage, now: () => now })
    now = ONE_HOUR

    await expect(cached('k', load, { storage, now: () => now })).resolves.toBe('nuevo')
    expect(load).toHaveBeenCalledTimes(2)
    expect(JSON.parse(storage.data.get('cache:k')!)).toEqual({ savedAt: ONE_HOUR, data: 'nuevo' })
  })

  it('no guarda las cargas que fallan', async () => {
    const storage = memoryStorage()
    const load = vi.fn().mockRejectedValueOnce(new Error('caído')).mockResolvedValueOnce('datos')
    const options = { storage, now: () => 0 }

    await expect(cached('k', load, options)).rejects.toThrow('caído')
    await expect(cached('k', load, options)).resolves.toBe('datos')
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('descarta entradas corruptas', async () => {
    const storage = memoryStorage({ 'cache:k': '{no json' })
    const load = vi.fn().mockResolvedValue('datos')

    await expect(cached('k', load, { storage, now: () => 0 })).resolves.toBe('datos')
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('descarta entradas con fecha futura', async () => {
    const storage = memoryStorage({
      'cache:k': JSON.stringify({ savedAt: 1000, data: 'del futuro' }),
    })
    const load = vi.fn().mockResolvedValue('datos')

    await expect(cached('k', load, { storage, now: () => 0 })).resolves.toBe('datos')
  })

  it('funciona si el almacenamiento lanza excepciones', async () => {
    const storage = {
      getItem: () => {
        throw new Error('SecurityError')
      },
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    }
    const load = vi.fn().mockResolvedValue('datos')
    const options = { storage, now: () => 0 }

    await expect(cached('k', load, options)).resolves.toBe('datos')
    await expect(cached('k', load, options)).resolves.toBe('datos')
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('usa localStorage por defecto', async () => {
    const load = vi.fn().mockResolvedValue({ id: '1' })

    await cached('k', load)

    expect(JSON.parse(localStorage.getItem('cache:k')!).data).toEqual({ id: '1' })
  })
})
