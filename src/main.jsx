import { ApolloProvider } from '@apollo/client/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router'
import App from './App.jsx'
import { crearApollo } from './services/ofertas.js'
import './styles/global.css'

const root = createRoot(document.getElementById('root'))
const base = import.meta.env.BASE_URL

async function iniciarAplicacion() {
  try {
    const { iniciarMock } = await import('./mocks/browser.js')
    await iniciarMock(base)
  } catch (error) {
    console.error('Error al iniciar Mock Service Worker:', error)
    root.render(
      <main className="contenedor contenido">
        <h1>Latitud Sur</h1>
        <p role="alert">No se pudo iniciar el servicio simulado.</p>
        <button className="accion" onClick={() => window.location.reload()}>
          Reintentar
        </button>
      </main>,
    )
    return
  }

  root.render(
    <StrictMode>
      <ApolloProvider client={crearApollo(window.location.origin + base)}>
        <HashRouter>
          <App />
        </HashRouter>
      </ApolloProvider>
    </StrictMode>,
  )
}

void iniciarAplicacion()
