# Tienda de móviles

[![CI](https://github.com/joelserranoperez/PruebaFront/actions/workflows/ci.yml/badge.svg)](https://github.com/joelserranoperez/PruebaFront/actions/workflows/ci.yml)

Solución a la prueba técnica de frontend. Es una SPA en React que lista los móviles del API de la prueba, permite buscarlos por marca y modelo, enseña la ficha de cada uno y los añade a la cesta.

Demo: https://joelserranoperez.github.io/PruebaFront/

El API está en el plan gratuito de Render y se duerme cuando pasa un rato sin uso, así que la primera carga puede tardar cerca de un minuto. La aplicación lo avisa a los pocos segundos.

## Qué hace

- **Listado** (`/`): rejilla de una a cuatro columnas según el ancho, con imagen, marca, modelo y precio. El buscador filtra mientras se escribe y deja la búsqueda en la URL (`/?q=iconia`), así que se mantiene al recargar y al volver desde el detalle.
- **Detalle** (`/product/:id`): imagen, ficha técnica, selectores de almacenamiento y color, y el botón para añadir a la cesta.
- **Cabecera**: el nombre de la tienda enlazado al listado, las migas de pan y el número de productos en la cesta, que se conserva entre recargas y se sincroniza entre pestañas.
- Estados de carga, de error con reintento y página 404.

## Cómo arrancarlo

Hace falta Node 24, que es la versión de `.nvmrc` (`package.json` también admite Node 22.22.2 o superior).

```bash
npm ci
npm start
```

Vite levanta la aplicación en http://localhost:5173.

Otros scripts:

```bash
npm run build      # comprueba los tipos y genera dist/
npm run preview    # sirve dist/ en local
npm test           # tests
npm run coverage   # tests con informe de cobertura en coverage/
npm run lint       # ESLint
```

## Stack

React 19, React Router 7 en modo datos (loaders y `errorElement`), Vite, TypeScript, Vitest con Testing Library, ESLint y CSS Modules. No hay librerías de componentes ni de estado: en producción solo se usan `react`, `react-dom` y `react-router`.

```
src/
  app/       rutas, layout, cabecera, migas y páginas de carga, error y 404
  catalog/   listado, buscador, detalle, llamadas al API y mappers
  cart/      contador de la cesta, formulario y POST /cart
  shared/    cliente HTTP, caché con caducidad y formato de precios
  test/      configuración de los tests, helpers y respuestas reales del API recortadas
```

Cada test está junto al código que prueba.

## Decisiones

### Datos: loaders y caché de una hora

Cada ruta pide sus datos en un loader de React Router, de modo que una página nunca se pinta a medias. Al abrir un detalle se mantiene el listado con una barra de progreso hasta que llegan los datos, y si el API falla, la ruta enseña el error con un botón para reintentar.

Las respuestas se guardan en `localStorage` durante una hora (`src/shared/ttlCache.ts`). Se guarda la respuesta tal como llega y se transforma al leerla, para que un cambio en los mappers no se encuentre datos viejos con otra forma. Si `localStorage` falla o está lleno, la aplicación sigue funcionando sin caché.

### Mappers: las rarezas del API

Los componentes no usan el JSON del API: `src/catalog/mappers.ts` lo pasa a un modelo propio (`src/catalog/types.ts`) y ahí se resuelve todo esto:

- Campos con erratas: `dimentions` y `secondaryCmera`.
- `displaySize` y `displayResolution` vienen intercambiados. Se distinguen por el contenido (la resolución tiene la forma `720 x 1280`), así que seguiría funcionando si lo corrigen.
- Hay campos que llegan unas veces como texto y otras como lista.
- Alguna entidad HTML suelta, como `&#1072;` en el sistema operativo.
- Precios vacíos. Esos móviles se muestran con «Precio no disponible» y no se pueden comprar.
- Valores vacíos o con un `-`, que la ficha muestra como «—».
- El peso viene sin unidad y se muestra en gramos.

Además, un id que no existe devuelve un 500 y no un 404. El detalle no puede distinguir «no existe» de «ha fallado», así que en los dos casos enseña el mismo error con reintento.

### Cesta

El contador se guarda en `localStorage` y se lee con `useSyncExternalStore` (`src/cart/cartStore.ts`). Así la cabecera se actualiza al añadir, se mantiene al recargar y se sincroniza entre pestañas con el evento `storage`. Muestra el número que devuelve `POST /cart`; el API de la prueba no guarda la cesta y siempre responde `1`.

El formulario usa `useActionState`. Si solo hay una opción de almacenamiento o de color, ya viene marcada. Mientras no se pueda comprar, el botón dice por qué (falta elegir, o el producto no tiene precio) y usa `aria-disabled` en lugar de `disabled`, para que siga recibiendo el foco y el lector de pantalla lea el motivo.

### Búsqueda en la URL

La búsqueda va en `?q=` y se escribe con `replace`, para no dejar una entrada en el historial por cada letra. No distingue mayúsculas ni acentos, y cada palabra tiene que aparecer en la marca o en el modelo: «acer talk» encuentra el Iconia Talk S.

### Detalle

Si se llega desde el listado, «Volver al listado» va atrás en el historial y recupera la búsqueda y el scroll. Si se entra con un enlace directo, lleva a la portada. El título de la pestaña lleva el nombre del móvil.

### Versiones

TypeScript 6 y no 7 porque typescript-eslint aún no admite TypeScript 7. React Router 7 y no 8 porque es la versión que pide el enunciado.

## Tests

Vitest con Testing Library y jsdom. La mayoría de los tests montan la aplicación entera con un router en memoria (`src/test/renderApp.tsx`) y un `fetch` falso que responde con datos reales del API recortados (`src/test/fixtures`). Prueban lo que ve el usuario: el listado, la búsqueda, el detalle, la cesta, la carga lenta, los errores y la 404.

## CI/CD

`.github/workflows/ci.yml` pasa el lint, los tests con cobertura y el build en cada pull request y en cada push a `main`. El porcentaje de cobertura queda en el resumen de la ejecución y el informe completo, como artefacto.

En `main`, además, publica la demo en GitHub Pages. Pages no conoce las rutas de la SPA, así que el build copia `index.html` a `404.html` para que los enlaces directos a un detalle funcionen.

## Mejoras pendientes

- Tests end-to-end con Playwright contra el API real.
- Stale-while-revalidate: enseñar lo que hay en caché y refrescarlo en segundo plano, en vez de esperar al API cuando caduca.
- Borrar de `localStorage` las entradas caducadas. Ahora solo se ignoran.
