import { jest } from '@jest/globals'
import { act, screen } from '@testing-library/react'
import { probarArranque } from './arranque.jsx'

test('un fallo al iniciar el worker muestra una alerta y permite reintentar la carga', async () => {
  const fallo = new Error('Error de activación simulado')
  const diagnostico = jest.spyOn(console, 'error').mockImplementation(() => {})

  try {
    await probarArranque(async (worker) => {
      await act(async () => worker.reject(fallo))
      expect(screen.getByRole('alert')).toHaveTextContent(
        'No se pudo iniciar el servicio simulado.',
      )
      expect(screen.getByRole('button', { name: 'Reintentar' })).toBeEnabled()
      expect(diagnostico).toHaveBeenCalledTimes(1)
      expect(diagnostico).toHaveBeenCalledWith(
        'Error al iniciar Mock Service Worker:',
        fallo,
      )
    })
  } finally {
    diagnostico.mockRestore()
  }
})
