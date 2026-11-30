import { act, screen, within } from '@testing-library/react'
import { HttpResponse } from 'msw/http'
import {
  abrir,
  fueraDeServicio,
  registrarSolicitudes,
  responderOfertas,
} from './viajes.jsx'

test('el acceso directo a Cusco muestra sus monedas y sus fechas sin GET del catálogo', async () => {
  const solicitudes = registrarSolicitudes()
  abrir('/destinos/cusco')
  expect(
    await screen.findByRole('heading', { name: 'Cusco', level: 1 }),
  ).toBeVisible()
  const vuelos = within(screen.getByRole('region', { name: 'Vuelos' }))
  const hoteles = within(screen.getByRole('region', { name: 'Hoteles' }))
  expect(vuelos.getByText(/USD.*280.*por persona/)).toBeVisible()
  expect(hoteles.getByText(/PEN.*240.*por noche/)).toBeVisible()
  const fecha = new Intl.DateTimeFormat('es-CL', {
    dateStyle: 'medium',
    timeZone: 'UTC',
  }).format(new Date('2027-04-10'))
  expect(vuelos.getByText(fecha)).toHaveAttribute('datetime', '2027-04-10')
  expect(solicitudes.catalogo).toHaveLength(0)
  expect(solicitudes.ofertas).toEqual(['cusco'])
})

test('filtrar las ofertas de Torres del Paine oculta y restaura los agotados sin otro POST', async () => {
  const solicitudes = registrarSolicitudes()
  const { usuario } = abrir('/destinos/torres-del-paine')
  expect(
    await screen.findByRole('heading', { name: 'Torres del Paine', level: 1 }),
  ).toBeVisible()
  const filtro = screen.getByRole('checkbox', {
    name: 'Solo ofertas disponibles',
  })
  const agotadoVuelo = { name: 'Cielo Patagón' }
  const agotadoHotel = { name: 'Refugio Lago Azul' }

  expect(screen.getByRole('heading', agotadoVuelo)).toBeVisible()
  expect(screen.getByRole('heading', agotadoHotel)).toBeVisible()
  await usuario.click(filtro)
  expect(filtro).toBeChecked()
  expect(screen.queryByRole('heading', agotadoVuelo)).not.toBeInTheDocument()
  expect(screen.queryByRole('heading', agotadoHotel)).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Austral Vuelos' })).toBeVisible()
  expect(
    screen.getByRole('heading', { name: 'Lodge Viento Sur' }),
  ).toBeVisible()
  await usuario.click(filtro)
  expect(filtro).not.toBeChecked()
  expect(screen.getByRole('heading', agotadoVuelo)).toBeVisible()
  expect(screen.getByRole('heading', agotadoHotel)).toBeVisible()
  expect(solicitudes.ofertas).toEqual(['torres-del-paine'])
})

test('Bariloche distingue una colección vacía de ofertas agotadas al filtrar', async () => {
  const { usuario } = abrir('/destinos/bariloche')
  expect(
    await screen.findByRole('heading', { name: 'Bariloche', level: 1 }),
  ).toBeVisible()
  const vuelos = within(screen.getByRole('region', { name: 'Vuelos' }))
  const hoteles = within(screen.getByRole('region', { name: 'Hoteles' }))
  expect(vuelos.getByRole('status')).toHaveTextContent(
    'No hay vuelos para este destino.',
  )
  expect(hoteles.getByText(/ARS.*72/)).toBeVisible()
  await usuario.click(
    screen.getByRole('checkbox', { name: 'Solo ofertas disponibles' }),
  )
  expect(vuelos.getByRole('status')).toHaveTextContent(
    'No hay vuelos disponibles.',
  )
  expect(hoteles.getByRole('status')).toHaveTextContent(
    'No hay hoteles disponibles.',
  )
})

test.each([
  ['un destino inexistente', '/destinos/inexistente', undefined],
  [
    'un ID ajeno al solicitado',
    '/destinos/cusco',
    () =>
      HttpResponse.json({
        data: {
          destino: {
            id: 'bariloche',
            nombre: 'Bariloche',
            pais: 'Argentina',
            vuelos: [],
            hoteles: [],
          },
        },
      }),
  ],
])(
  'la ficha maneja %s sin mostrar una oferta de otro destino',
  async (_caso, ruta, responder) => {
    if (responder) responderOfertas(responder)
    abrir(ruta)
    expect(
      await screen.findByRole('heading', { name: 'Destino inexistente' }),
    ).toBeVisible()
    expect(screen.getByRole('status')).toHaveTextContent(
      'No se encontró el destino solicitado.',
    )
    expect(
      screen.queryByRole('region', { name: 'Hoteles' }),
    ).not.toBeInTheDocument()
  },
)

test.each([
  [
    'un error GraphQL con HTTP 200',
    () => HttpResponse.json({ errors: [{ message: 'Temporal' }] }),
  ],
  ['un fallo de transporte HTTP 503', fueraDeServicio],
])('la ficha se recupera de %s al reintentar', async (_caso, responder) => {
  let intentos = 0
  responderOfertas(() => {
    intentos += 1
    if (intentos === 1) return responder()
  })
  const { usuario } = abrir('/destinos/cusco')

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'El servicio no pudo completar la solicitud.',
  )
  await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(
    await screen.findByRole('heading', { name: 'Andes del Sol' }),
  ).toBeVisible()
  expect(
    screen.getByRole('heading', { name: 'Posada del Valle' }),
  ).toBeVisible()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  expect(intentos).toBe(2)
})

test('una ficha tardía no reemplaza al destino que se abrió después', async () => {
  const recibida = Promise.withResolvers()
  const liberar = Promise.withResolvers()
  const respondida = Promise.withResolvers()

  responderOfertas(async ({ variables }) => {
    if (variables.id !== 'torres-del-paine') return
    recibida.resolve()
    await liberar.promise
    respondida.resolve()
    return HttpResponse.json({
      data: {
        destino: {
          id: 'torres-del-paine',
          nombre: 'Torres del Paine',
          pais: 'Chile',
          vuelos: [],
          hoteles: [],
        },
      },
    })
  })

  try {
    const { usuario } = abrir('/destinos')
    await usuario.click(
      await screen.findByRole('link', { name: 'Torres del Paine' }),
    )
    await recibida.promise
    expect(screen.getByRole('status')).toHaveTextContent('Cargando')
    await usuario.click(
      screen.getByRole('link', { name: /Volver al catálogo/ }),
    )
    await usuario.click(screen.getByRole('link', { name: 'Cusco' }))
    expect(
      await screen.findByRole('heading', { name: 'Andes del Sol' }),
    ).toBeVisible()

    await act(async () => {
      liberar.resolve()
      await respondida.promise
    })
    expect(
      screen.getByRole('heading', { name: 'Cusco', level: 1 }),
    ).toBeVisible()
    expect(
      screen.getByRole('heading', { name: 'Posada del Valle' }),
    ).toBeVisible()
    expect(
      screen.queryByRole('heading', { name: 'Torres del Paine' }),
    ).not.toBeInTheDocument()
  } finally {
    liberar.resolve()
  }
})

test('regresar a dos fichas en la misma sesión reutiliza sus cachés sin cruzar las ofertas', async () => {
  const solicitudes = registrarSolicitudes()
  const { usuario } = abrir('/destinos')

  for (const [destino, hotel] of [
    ['Torres del Paine', 'Lodge Viento Sur'],
    ['Cusco', 'Posada del Valle'],
    ['Torres del Paine', 'Lodge Viento Sur'],
    ['Cusco', 'Posada del Valle'],
  ]) {
    await usuario.click(await screen.findByRole('link', { name: destino }))
    expect(
      await screen.findByRole('heading', { name: destino, level: 1 }),
    ).toBeVisible()
    expect(screen.getByRole('heading', { name: hotel })).toBeVisible()
    expect(
      within(screen.getByRole('region', { name: 'Hoteles' })).getAllByRole(
        'heading',
        { level: 3 },
      ),
    ).toHaveLength(destino === 'Cusco' ? 1 : 2)
    await usuario.click(
      screen.getByRole('link', { name: /Volver al catálogo/ }),
    )
  }

  expect(solicitudes.catalogo).toHaveLength(1)
  expect(solicitudes.ofertas).toEqual(['torres-del-paine', 'cusco'])
})
