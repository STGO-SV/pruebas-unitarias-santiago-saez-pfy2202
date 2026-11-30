import assert from 'node:assert/strict'
import { after, afterEach, before, test } from 'node:test'
import { gql } from '@apollo/client'
import { graphql } from 'msw/graphql'
import { HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'
import { crearHandlers } from '../src/mocks/handlers/index.js'
import {
  consultarOfertas,
  crearApollo,
  rutaGraphql,
} from '../src/services/ofertas.js'

const base = 'https://viajes.example/viajes-santiago-saez-pfy2202/'
const servidor = setupServer(...crearHandlers(base))
const api = graphql.link(base + rutaGraphql)

before(() => servidor.listen({ onUnhandledFrame: 'error' }))
afterEach(() => servidor.resetHandlers())
after(() => servidor.close())

test('una operación GraphQL entrega ambas colecciones para el identificador seleccionado', async () => {
  const cliente = crearApollo(base)
  const consultar = (id) =>
    cliente.query({ query: consultarOfertas, variables: { id } })
  const operaciones = []
  servidor.use(
    api.query('OfertasDestino', ({ variables }) => {
      operaciones.push(variables.id)
    }),
  )

  const {
    data: { destino },
  } = await consultar('torres-del-paine')
  assert.equal(destino.id, 'torres-del-paine')
  assert.deepEqual(
    destino.vuelos.map(({ disponible }) => disponible),
    [true, false],
  )
  assert.deepEqual(
    destino.hoteles.map(({ disponible }) => disponible),
    [true, false],
  )
  assert.equal(destino.vuelos[0].moneda, 'CLP')
  assert.equal(destino.vuelos[0].regreso, '2027-01-17')
  assert.equal(destino.hoteles[0].entrada, '2027-01-12')
  assert.equal(destino.hoteles[0].precio, 87000)

  const resultadoCusco = await consultar('cusco')
  assert.equal(resultadoCusco.data.destino.vuelos[0].moneda, 'USD')
  assert.equal(resultadoCusco.data.destino.hoteles[0].moneda, 'PEN')
  assert.equal(
    (await consultar('torres-del-paine')).data.destino.id,
    destino.id,
  )
  assert.deepEqual(operaciones, ['torres-del-paine', 'cusco'])
})

test('GraphQL devuelve null para un destino inexistente y una lista vacía donde corresponde', async () => {
  const cliente = crearApollo(base)
  const consultar = (id) =>
    cliente.query({ query: consultarOfertas, variables: { id } })
  assert.equal((await consultar('inexistente')).data.destino, null)
  assert.deepEqual((await consultar('bariloche')).data.destino.vuelos, [])
})

test('el esquema GraphQL rechaza un campo fuera del contrato', async () => {
  await assert.rejects(
    crearApollo(base).query({
      query: gql`
        query Invalida {
          destino(id: "cusco") {
            inventado
          }
        }
      `,
    }),
    /Cannot query field "inventado"/,
  )
})

test('un error de GraphQL permite recuperar las ofertas al reintentar', async () => {
  servidor.use(
    api.query(
      'OfertasDestino',
      () =>
        HttpResponse.json({
          errors: [{ message: 'Servicio temporalmente no disponible' }],
        }),
      { once: true },
    ),
  )
  const cliente = crearApollo(base)
  const opciones = { query: consultarOfertas, variables: { id: 'cusco' } }
  await assert.rejects(
    cliente.query(opciones),
    /Servicio temporalmente no disponible/,
  )
  assert.equal((await cliente.query(opciones)).data.destino.id, 'cusco')
})
