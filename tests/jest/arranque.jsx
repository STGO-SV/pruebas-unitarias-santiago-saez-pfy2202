import { jest } from '@jest/globals'
import { act } from '@testing-library/react'
import { createRoot } from 'react-dom/client'

export async function probarArranque(comprobar) {
  const inicioWorker = Promise.withResolvers()
  const workerLlamado = Promise.withResolvers()
  const contenedor = document.createElement('div')
  contenedor.id = 'root'
  document.body.append(contenedor)

  let root
  jest.unstable_mockModule('react-dom/client', () => ({
    createRoot(elemento) {
      root = createRoot(elemento)
      return root
    },
  }))
  jest.unstable_mockModule('../../src/mocks/browser.js', () => ({
    iniciarMock(base) {
      workerLlamado.resolve(base)
      return inicioWorker.promise
    },
  }))

  try {
    await act(async () => {
      await import('../../src/main.jsx')
    })
    expect(await workerLlamado.promise).toBe('/')
    expect(contenedor).toBeEmptyDOMElement()
    await comprobar(inicioWorker)
  } finally {
    await act(async () => {
      inicioWorker.resolve()
      root?.unmount()
    })
    contenedor.remove()
  }
}
