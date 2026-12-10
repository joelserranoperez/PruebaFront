import { createBrowserRouter, type RouteObject } from 'react-router'
import { fetchProduct, fetchProducts } from '../catalog/api'
import ProductDetailPage from '../catalog/ProductDetailPage'
import ProductListPage from '../catalog/ProductListPage'
import type { ProductDetail } from '../catalog/types'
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
      {
        path: 'product/:id',
        loader: ({ params, request }) => fetchProduct(params.id!, request.signal),
        handle: { crumb: (product: ProductDetail) => `${product.brand} ${product.model}` },
        element: <ProductDetailPage />,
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
