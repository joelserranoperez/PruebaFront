import { vi } from 'vitest'
import { API_URL } from '../shared/http'

/** Answers each API path with its JSON. Any other path gets a 500, as the real API does for unknown ids. */
export function mockApi(responses: Record<string, unknown>) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const path = String(input).replace(API_URL, '')
    if (path in responses) {
      return new Response(JSON.stringify(responses[path]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    return new Response(JSON.stringify({ message: 'An Unexpected Error Occurred', code: 0 }), {
      status: 500,
    })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}
