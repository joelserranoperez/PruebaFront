import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { flushSync } from 'react-dom'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../app/router'

export function renderApp(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const user = userEvent.setup()
  // Same flushSync that react-router/dom wires in main.tsx; importing that entry here loads a second copy of the router.
  render(<RouterProvider router={router} flushSync={(update) => void flushSync(update)} />)
  return { router, user }
}
