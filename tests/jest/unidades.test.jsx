import { jest } from '@jest/globals'
import { act, render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EstadoCarga from '../../src/components/EstadoCarga.jsx'
import ListaOfertas from '../../src/components/ListaOfertas.jsx'
import { useCarga } from '../../src/hooks/useCarga.js'
import { ofertas } from '../../src/mocks/data/viajes.js'
import { crearCarga } from '../../src/services/carga.js'
import { crearCatalogo } from '../../src/services/destinos.js'
import { obtenerJson } from '../../src/services/http.js'
import { fueraDeServicio, responderCatalogo, urlCatalogo } from './viajes.jsx'

test('EstadoCarga delega la acción Reintentar al consumidor', async () => {
  const reintentar = jest.fn()
  const usuario = userEvent.setup()
  render(
    <EstadoCarga
      estado={{ fase: 'error', error: { tipo: 'http' } }}
      reintentar={reintentar}
    >
      {() => <p>Resultado</p>}
    </EstadoCarga>,
  )
  expect(screen.getByRole('alert')).toBeVisible()
  expect(screen.queryByText('Resultado')).not.toBeInTheDocument()
  await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(reintentar).toHaveBeenCalledTimes(1)
})

test('ListaOfertas presenta el subconjunto disponible y su modalidad de precio', () => {
  const { hoteles } = ofertas['torres-del-paine']
  render(<ListaOfertas tipo="hoteles" ofertas={hoteles} soloDisponibles />)
  expect(
    screen.getByRole('heading', { name: 'Lodge Viento Sur' }),
  ).toBeVisible()
  expect(screen.getByText(/CLP.*87.*por noche/)).toBeVisible()
  expect(
    screen.queryByRole('heading', { name: 'Refugio Lago Azul' }),
  ).not.toBeInTheDocument()
})

test('useCarga se suscribe al nuevo servicio y recibe su resultado al cambiar la fuente', async () => {
  const primera = Promise.withResolvers()
  const segunda = Promise.withResolvers()
  const anterior = crearCarga(() => primera.promise)
  const siguiente = crearCarga(() => segunda.promise)
  const { result, rerender } = renderHook(({ carga }) => useCarga(carga), {
    initialProps: { carga: anterior },
  })

  expect(result.current.fase).toBe('cargando')
  const pendiente = anterior.cargar()
  rerender({ carga: siguiente })

  await act(async () => {
    segunda.resolve(['Cusco'])
    await siguiente.cargar()
    primera.resolve(['Dato anterior'])
    expect(await pendiente).toEqual({ fase: 'cancelada' })
  })
  expect(result.current).toEqual({ fase: 'lista', datos: ['Cusco'] })
})

test('cancelar antes de iniciar la solicitud permite cargar una operación nueva', async () => {
  const solicitar = jest.fn(async () => ['Cusco'])
  const carga = crearCarga(solicitar)
  const pendiente = carga.cargar()
  carga.cancelar()
  expect(carga.obtenerEstado()).toEqual({ fase: 'inicial' })
  expect(await pendiente).toEqual({ fase: 'cancelada' })
  expect(solicitar).not.toHaveBeenCalled()
  expect(await carga.cargar()).toEqual({ fase: 'lista', datos: ['Cusco'] })
  expect(solicitar).toHaveBeenCalledTimes(1)
})

test('crearCatalogo usa la base de la aplicación cuando no se proporciona una', async () => {
  const estado = await crearCatalogo().cargar()
  expect(estado.fase).toBe('lista')
  expect(estado.datos.map(({ id }) => id)).toEqual([
    'torres-del-paine',
    'cusco',
    'bariloche',
  ])
})

test('obtenerJson conserva el estado HTTP y distingue la cancelación de un error de red', async () => {
  responderCatalogo(fueraDeServicio, { once: true })
  await expect(obtenerJson(urlCatalogo)).rejects.toMatchObject({
    name: 'ErrorPeticion',
    tipo: 'http',
    status: 503,
  })

  const controlador = new AbortController()
  controlador.abort()
  await expect(
    obtenerJson(urlCatalogo, { signal: controlador.signal }),
  ).rejects.toBe(controlador.signal.reason)
})
