import { graphql } from 'msw/graphql'
import { http, HttpResponse } from 'msw/http'
import { worker } from '../src/mocks/browser.js'
import { rutaDestinos } from '../src/services/http.js'
import { rutaGraphql } from '../src/services/ofertas.js'

const base = window.location.origin + import.meta.env.BASE_URL
const api = graphql.link(base + rutaGraphql)

export function restFallaUnaVez() {
  worker.use(
    http.get(
      base + rutaDestinos,
      () => new HttpResponse(null, { status: 503 }),
      { once: true },
    ),
  )
}

export function restVacio() {
  worker.use(
    http.get(base + rutaDestinos, () => HttpResponse.json([]), { once: true }),
  )
}

export function graphqlFallaUnaVez() {
  worker.use(
    api.query(
      'OfertasDestino',
      () =>
        HttpResponse.json({
          errors: [{ message: 'Indisponibilidad de prueba' }],
        }),
      { once: true },
    ),
  )
}

export function demorarDestino(id) {
  const pendiente = Promise.withResolvers()
  worker.use(
    api.query('OfertasDestino', async ({ variables }) => {
      if (variables.id === id) await pendiente.promise
    }),
  )
  return pendiente.resolve
}

export function restaurar() {
  worker.resetHandlers()
}
