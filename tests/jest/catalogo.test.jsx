import { act, screen } from '@testing-library/react'
import { HttpResponse } from 'msw/http'
import {
  abrir,
  fueraDeServicio,
  registrarSolicitudes,
  responderCatalogo,
} from './viajes.jsx'

test('el catálogo presenta carga mientras el GET está pendiente y luego un estado vacío', async () => {
  const recibida = Promise.withResolvers()
  const liberar = Promise.withResolvers()
  responderCatalogo(async () => {
    recibida.resolve()
    await liberar.promise
    return HttpResponse.json([])
  })

  try {
    abrir('/destinos')
    await recibida.promise
    expect(screen.getByRole('status')).toHaveTextContent('Cargando')
    liberar.resolve()
    expect(
      await screen.findByText('Todavía no hay destinos en el catálogo.'),
    ).toBeVisible()
    expect(
      screen.queryByRole('link', { name: 'Cusco' }),
    ).not.toBeInTheDocument()
  } finally {
    liberar.resolve()
  }
})

test('la acción Reintentar recupera el catálogo tras un GET 503', async () => {
  let intentos = 0
  responderCatalogo(() => {
    intentos += 1
    if (intentos === 1) return fueraDeServicio()
  })

  const { usuario } = abrir('/destinos')
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'El servicio no pudo completar la solicitud.',
  )
  await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(await screen.findByRole('link', { name: 'Cusco' })).toBeVisible()
  expect(screen.getByText('Visita a Machu Picchu')).toBeVisible()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  expect(intentos).toBe(2)
})

test.each([
  [
    'un fallo de red',
    () => HttpResponse.error(),
    'No se pudo conectar con el servicio.',
  ],
  [
    'un JSON malformado',
    () => HttpResponse.text('{'),
    'El servicio devolvió una respuesta inválida.',
  ],
  [
    'un objeto en lugar de una lista',
    () => HttpResponse.json({ destinos: [] }),
    'El servicio devolvió una respuesta inválida.',
  ],
  [
    'una actividad vacía',
    () =>
      HttpResponse.json([
        { id: 'cusco', nombre: 'Cusco', pais: 'Perú', actividades: [' '] },
      ]),
    'El servicio devolvió una respuesta inválida.',
  ],
])('el catálogo informa %s', async (_caso, responder, mensaje) => {
  responderCatalogo(responder)
  abrir('/destinos')
  expect(await screen.findByRole('alert')).toHaveTextContent(mensaje)
  expect(screen.queryByRole('link', { name: 'Cusco' })).not.toBeInTheDocument()
})

test('StrictMode comparte el GET y volver al catálogo reutiliza el resultado', async () => {
  const { catalogo } = registrarSolicitudes()
  const { usuario } = abrir('/destinos')
  expect(await screen.findByRole('link', { name: 'Cusco' })).toBeVisible()
  await usuario.click(screen.getByRole('link', { name: 'Inicio', exact: true }))
  await usuario.click(screen.getByRole('link', { name: 'Explorar destinos' }))
  expect(screen.getByRole('link', { name: 'Cusco' })).toBeVisible()
  expect(catalogo).toHaveLength(1)
})

test('salir con un GET pendiente aborta la solicitud y volver descarta sus datos tardíos', async () => {
  const recibida = Promise.withResolvers()
  const liberar = Promise.withResolvers()
  const respondida = Promise.withResolvers()

  responderCatalogo(
    async ({ request }) => {
      recibida.resolve(request.signal)
      await liberar.promise
      respondida.resolve()
      return HttpResponse.json([
        { id: 'obsoleto', nombre: 'Obsoleto', pais: 'Chile', actividades: [] },
      ])
    },
    { once: true },
  )

  try {
    const { usuario } = abrir('/destinos')
    const signal = await recibida.promise
    await usuario.click(
      screen.getByRole('link', { name: 'Inicio', exact: true }),
    )
    expect(signal.aborted).toBe(true)

    await usuario.click(screen.getByRole('link', { name: 'Explorar destinos' }))
    expect(await screen.findByRole('link', { name: 'Cusco' })).toBeVisible()

    await act(async () => {
      liberar.resolve()
      await respondida.promise
    })
    expect(
      screen.queryByRole('link', { name: 'Obsoleto' }),
    ).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cusco' })).toBeVisible()
  } finally {
    liberar.resolve()
  }
})
