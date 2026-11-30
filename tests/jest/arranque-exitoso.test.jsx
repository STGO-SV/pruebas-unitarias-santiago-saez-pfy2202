import { act, screen } from '@testing-library/react'
import { probarArranque } from './arranque.jsx'

test('la aplicación monta Inicio después de inicializar el worker', async () => {
  await probarArranque(async (worker) => {
    await act(async () => worker.resolve())
    expect(
      screen.getByRole('heading', { name: 'Viaja por Sudamérica' }),
    ).toBeVisible()
    expect(
      screen.getByRole('link', { name: 'Explorar destinos' }),
    ).toHaveAttribute('href', '#/destinos')
  })
})
