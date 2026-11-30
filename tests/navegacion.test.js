import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { createServer } from 'vite'

let vite

before(async () => {
  vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
  })
})

async function renderizar(ruta) {
  const { default: App } = await vite.ssrLoadModule('/src/App.jsx')
  return renderToStaticMarkup(
    createElement(MemoryRouter, { initialEntries: [ruta] }, createElement(App)),
  )
}

after(async () => {
  await vite?.close()
})

test('inicio enlaza con el catálogo y marca el enlace activo', async () => {
  const html = await renderizar('/')
  assert.match(html, /Viaja por Sudamérica/)
  assert.match(html, /aria-current="page"[^>]*href="\/"/)
  assert.match(html, /href="\/destinos"[^>]*>Explorar destinos/)
})

test('catálogo muestra la carga inicial y un destino de salto enfocable', async () => {
  const html = await renderizar('/destinos')
  assert.match(html, /<h1 id="titulo-destinos">Destinos/)
  assert.match(html, /aria-current="page"[^>]*href="\/destinos"/)
  assert.match(html, /href="#contenido-principal">Saltar al contenido/)
  assert.match(html, /<main[^>]*id="contenido-principal"[^>]*tabindex="-1"/)
  assert.match(html, /role="status">Cargando/)
})

test('una ruta desconocida ofrece regresar al inicio', async () => {
  const html = await renderizar('/ruta-desconocida')
  assert.match(html, /Página no encontrada/)
  assert.match(html, /href="\/"[^>]*>Volver al inicio/)
})

test('el filtro retira ofertas agotadas y conserva fechas y moneda de las disponibles', async () => {
  const { default: ListaOfertas } = await vite.ssrLoadModule(
    '/src/components/ListaOfertas.jsx',
  )
  const { ofertas } = await vite.ssrLoadModule('/src/mocks/data/viajes.js')
  for (const tipo of ['vuelos', 'hoteles']) {
    const renderizarLista = (soloDisponibles) =>
      renderToStaticMarkup(
        createElement(ListaOfertas, {
          tipo,
          ofertas: ofertas['torres-del-paine'][tipo],
          soloDisponibles,
        }),
      )
    assert.match(renderizarLista(false), /Sin disponibilidad/)
    const filtrada = renderizarLista(true)
    assert.doesNotMatch(filtrada, /Sin disponibilidad/)
    assert.match(filtrada, /CLP/)
    assert.match(filtrada, /datetime="2027-01-12"/i)
  }
})
