import { ApolloProvider } from '@apollo/client/react'
import { cleanup, render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { graphql } from 'msw/graphql'
import { HttpResponse, http } from 'msw/http'
import { StrictMode } from 'react'
import { MemoryRouter } from 'react-router'
import App from '../../src/App.jsx'
import { rutaDestinos } from '../../src/services/http.js'
import { crearApollo, rutaGraphql } from '../../src/services/ofertas.js'
import { base, servidor } from './configurar.js'

const clientes = new Set()
export const urlCatalogo = base + rutaDestinos
export const apiOfertas = graphql.link(base + rutaGraphql)

afterEach(() => {
  cleanup()
  for (const cliente of clientes) cliente.stop()
  clientes.clear()
})

export function abrir(ruta = '/') {
  const cliente = crearApollo(base)
  clientes.add(cliente)
  const usuario = userEvent.setup()
  const vista = render(
    <StrictMode>
      <ApolloProvider client={cliente}>
        <MemoryRouter initialEntries={[ruta]}>
          <App />
        </MemoryRouter>
      </ApolloProvider>
    </StrictMode>,
  )
  return { usuario, vista }
}

export function registrarSolicitudes() {
  const catalogo = []
  const ofertas = []
  servidor.use(
    http.get(urlCatalogo, ({ request }) => {
      catalogo.push(request)
    }),
    apiOfertas.query('OfertasDestino', ({ variables }) => {
      ofertas.push(variables.id)
    }),
  )
  return { catalogo, ofertas }
}

export function responderCatalogo(responder, opciones) {
  servidor.use(http.get(urlCatalogo, responder, opciones))
}

export function responderOfertas(responder, opciones) {
  servidor.use(apiOfertas.query('OfertasDestino', responder, opciones))
}

export function fueraDeServicio() {
  return new HttpResponse(null, { status: 503 })
}
