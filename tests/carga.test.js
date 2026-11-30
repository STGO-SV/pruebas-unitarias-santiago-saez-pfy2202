import assert from 'node:assert/strict'
import { setImmediate } from 'node:timers/promises'
import { test } from 'node:test'
import { crearCarga } from '../src/services/carga.js'

test('la resuscripción inmediata comparte la carga y el regreso conserva el resultado', async () => {
  let llamadas = 0
  const carga = crearCarga(async () => {
    llamadas += 1
    return ['destino']
  })
  const dejarDeObservar = carga.observar(() => {})
  dejarDeObservar()
  const dejarDeObservarOtraVez = carga.observar(() => {})
  assert.deepEqual(await carga.cargar(), { fase: 'lista', datos: ['destino'] })
  dejarDeObservarOtraVez()
  await setImmediate()
  const dejarDeObservarAlVolver = carga.observar(() => {})
  assert.deepEqual(carga.obtenerEstado(), { fase: 'lista', datos: ['destino'] })
  assert.equal(llamadas, 1)
  dejarDeObservarAlVolver()
})

test('al desmontar se cancela la carga y se descarta una respuesta tardía', async () => {
  const respuesta = Promise.withResolvers()
  const comenzada = Promise.withResolvers()
  const carga = crearCarga((signal) => {
    comenzada.resolve(signal)
    return respuesta.promise
  })
  const dejarDeObservar = carga.observar(() => {})
  const pendiente = carga.cargar()
  const señal = await comenzada.promise
  dejarDeObservar()
  await setImmediate()
  assert.equal(señal.aborted, true)
  assert.deepEqual(carga.obtenerEstado(), { fase: 'inicial' })
  respuesta.resolve(['dato obsoleto'])
  assert.deepEqual(await pendiente, { fase: 'cancelada' })
  assert.deepEqual(carga.obtenerEstado(), { fase: 'inicial' })
})
