import { jest } from '@jest/globals'
import { ApolloProvider } from '@apollo/client/react'
import { gql } from '@apollo/client'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import App from '../../src/App.jsx'
import { crearApollo } from '../../src/services/ofertas.js'
import { base } from './configurar.js'

test('navega al catálogo REST y abre la ficha GraphQL del mismo destino', async () => {
  const cliente = crearApollo(base)
  const usuario = userEvent.setup()

  try {
    render(
      <ApolloProvider client={cliente}>
        <MemoryRouter>
          <App />
        </MemoryRouter>
      </ApolloProvider>,
    )

    await usuario.click(screen.getByRole('link', { name: 'Explorar destinos' }))
    await usuario.click(await screen.findByRole('link', { name: 'Cusco' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Cusco' }),
    ).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Andes del Sol' })).toBeVisible()
    expect(
      screen.getByRole('heading', { name: 'Posada del Valle' }),
    ).toBeVisible()
  } finally {
    cleanup()
    cliente.stop()
  }
})

test('el esquema GraphQL rechaza campos ajenos a su contrato', async () => {
  const cliente = crearApollo(base)

  try {
    await expect(
      cliente.query({
        query: gql`
          query Invalida {
            destino(id: "cusco") {
              inventado
            }
          }
        `,
      }),
    ).rejects.toThrow(/Cannot query field "inventado"/)
  } finally {
    cliente.stop()
  }
})

test('MSW rechaza la solicitud a una ruta sin handler', async () => {
  const diagnostico = jest.spyOn(console, 'error').mockImplementation(() => {})
  try {
    await expect(fetch(base + 'api/sin-handler')).rejects.toThrow()
    expect(diagnostico).toHaveBeenCalledTimes(1)
    expect(diagnostico.mock.calls[0][0]).toMatch(/GET .*\/api\/sin-handler/)
  } finally {
    diagnostico.mockRestore()
  }
})
