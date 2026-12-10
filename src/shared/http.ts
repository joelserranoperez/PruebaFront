export const API_URL = 'https://itx-frontend-test.onrender.com/api'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, init)
  } catch (error) {
    // The router aborts loaders when the user navigates away; that is not an API failure.
    if ((error as { name?: string }).name === 'AbortError') throw error
    throw new ApiError(0, 'No se ha podido conectar con el servidor')
  }

  if (!response.ok) {
    throw new ApiError(response.status, `El servidor ha respondido con un error ${response.status}`)
  }
  return (await response.json()) as T
}

export function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  return request<T>(path, { signal })
}

export function postJson<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}
