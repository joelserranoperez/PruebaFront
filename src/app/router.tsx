import { createBrowserRouter, type RouteObject } from 'react-router'
import { fetchProducts } from '../catalog/api'
import ProductListPage from '../catalog/ProductListPage'
import Layout from './Layout'
import NotFoundPage from './NotFoundPage'
import PageLoading from './PageLoading'
import RouteError from './RouteError'

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        loader: ({ request }) => fetchProducts(request.signal),
        // Typing in the search box only changes ?q=, and the list is already loaded.
        shouldRevalidate: ({ currentUrl, nextUrl, defaultShouldRevalidate }) =>
          currentUrl.search === nextUrl.search && defaultShouldRevalidate,
        element: <ProductListPage />,
        hydrateFallbackElement: <PageLoading />,
        errorElement: <RouteError />,
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export function createAppRouter() {
  return createBrowserRouter(routes, { basename: import.meta.env.BASE_URL })
}
