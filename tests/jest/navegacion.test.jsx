import { screen } from '@testing-library/react'
import { abrir, registrarSolicitudes } from './viajes.jsx'

test('el enlace de salto y la navegación por teclado dejan el foco en el contenido', async () => {
  const { usuario } = abrir()
  const salto = screen.getByRole('link', { name: 'Saltar al contenido' })
  const principal = screen.getByRole('main')
  const inicio = screen.getByRole('link', { name: 'Inicio', exact: true })
  const destinos = screen.getByRole('link', { name: 'Destinos', exact: true })

  expect(inicio).toHaveAttribute('aria-current', 'page')
  await usuario.tab()
  expect(salto).toHaveFocus()
  await usuario.keyboard('{Enter}')
  expect(principal).toHaveFocus()

  await usuario.click(screen.getByRole('link', { name: 'Explorar destinos' }))
  expect(await screen.findByRole('link', { name: 'Cusco' })).toBeVisible()
  expect(principal).toHaveFocus()
  expect(destinos).toHaveAttribute('aria-current', 'page')
  expect(inicio).not.toHaveAttribute('aria-current')
})

test('una ruta desconocida permite recuperar la navegación sin consultar servicios', async () => {
  const solicitudes = registrarSolicitudes()
  const { usuario } = abrir('/ruta-desconocida')
  expect(
    screen.getByRole('heading', { name: 'Página no encontrada' }),
  ).toBeVisible()
  await usuario.click(screen.getByRole('link', { name: 'Volver al inicio' }))
  expect(
    screen.getByRole('heading', { name: 'Viaja por Sudamérica' }),
  ).toBeVisible()
  expect(screen.getByRole('main')).toHaveFocus()
  expect(solicitudes.catalogo).toHaveLength(0)
  expect(solicitudes.ofertas).toHaveLength(0)
})
