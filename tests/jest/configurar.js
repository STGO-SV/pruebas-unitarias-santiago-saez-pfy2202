import '@testing-library/jest-dom'
import { cleanup } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { crearHandlers } from '../../src/mocks/handlers/index.js'

export const base = window.location.origin + '/'
export const servidor = setupServer(...crearHandlers(base))

let fetchInterceptado

beforeAll(() => {
  servidor.listen({ onUnhandledFrame: 'error' })
  fetchInterceptado = globalThis.fetch

  // Node requiere URL absoluta; la solicitud sigue pasando por MSW.
  globalThis.fetch = (entrada, opciones) =>
    fetchInterceptado(
      typeof entrada === 'string'
        ? new URL(entrada, window.location.href).href
        : entrada,
      opciones,
    )
})

afterEach(() => {
  cleanup()
  servidor.resetHandlers()
})

afterAll(() => {
  globalThis.fetch = fetchInterceptado
  servidor.close()
})
