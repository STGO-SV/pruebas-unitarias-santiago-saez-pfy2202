import assert from 'node:assert/strict'
import { after, afterEach, before, test } from 'node:test'
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'
import { crearHandlerDestinos } from '../src/mocks/handlers/destinos.js'
import { crearCatalogo } from '../src/services/destinos.js'

const base = 'https://viajes.example/viajes-santiago-saez-pfy2202/'
const url = base + 'api/destinos'
const destinos = [
  { id: 'cusco', nombre: 'Cusco', pais: 'Perú', actividades: ['Machu Picchu'] },
]
const servidor = setupServer(crearHandlerDestinos(base))

before(() => servidor.listen({ onUnhandledFrame: 'error' }))
afterEach(() => servidor.resetHandlers())
after(() => servidor.close())

test('GET de destinos expone identificador, nombre, país y actividades', async () => {
  const { fase, datos } = await crearCatalogo(base).cargar()
  assert.equal(fase, 'lista')
  assert.equal(datos.length, 3)
  assert.deepEqual(Object.keys(datos[0]).sort(), [
    'actividades',
    'id',
    'nombre',
    'pais',
  ])
  assert.ok(datos.every(({ actividades }) => actividades.length > 0))
})

test('el catálogo acepta una lista vacía', async () => {
  servidor.use(http.get(url, () => HttpResponse.json([])))
  assert.deepEqual(await crearCatalogo(base).cargar(), {
    fase: 'lista',
    datos: [],
  })
})

test('una respuesta REST con actividades inválidas produce un error de contrato', async () => {
  servidor.use(
    http.get(url, () =>
      HttpResponse.json([{ ...destinos[0], actividades: 3 }]),
    ),
  )
  const estado = await crearCatalogo(base).cargar()
  assert.equal(estado.fase, 'error')
  assert.equal(estado.error.tipo, 'json')
})

test('un 503 del catálogo se recupera con un único reintento', async () => {
  let solicitudes = 0
  servidor.use(
    http.get(url, () => {
      solicitudes += 1
      if (solicitudes === 1) return new HttpResponse(null, { status: 503 })
      return HttpResponse.json(destinos)
    }),
  )
  const carga = crearCatalogo(base)
  const fallo = await carga.cargar()
  assert.equal(fallo.error.status, 503)
  assert.deepEqual(await carga.cargar(), { fase: 'lista', datos: destinos })
  assert.deepEqual(await carga.cargar(), { fase: 'lista', datos: destinos })
  assert.equal(solicitudes, 2)
})
