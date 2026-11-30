import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'

import { crearCatalogo } from '../services/destinos.js'

export default function LayoutPrincipal() {
  const contenido = useRef(null)
  const [catalogo] = useState(() => crearCatalogo(import.meta.env.BASE_URL))

  const { pathname } = useLocation()
  const rutaAnterior = useRef(pathname)

  useEffect(() => {
    if (rutaAnterior.current !== pathname) {
      rutaAnterior.current = pathname
      contenido.current?.focus()
    }
  }, [pathname])

  function enfocarContenido(evento) {
    if (!contenido.current) return
    evento.preventDefault()
    contenido.current.focus()
  }

  return (
    <>
      <a
        className="salto"
        href="#contenido-principal"
        onClick={enfocarContenido}
      >
        Saltar al contenido
      </a>
      <header className="encabezado">
        <div className="contenedor barra">
          <Link className="marca" to="/" aria-label="Latitud Sur, inicio">
            Latitud Sur
          </Link>
          <nav aria-label="Navegación principal">
            <ul className="menu">
              <li>
                <NavLink to="/" end>
                  Inicio
                </NavLink>
              </li>
              <li>
                <NavLink to="/destinos">Destinos</NavLink>
              </li>
            </ul>
          </nav>
        </div>
      </header>
      <main
        className="contenedor contenido"
        id="contenido-principal"
        ref={contenido}
        tabIndex={-1}
      >
        <Outlet context={catalogo} />
      </main>
      <footer className="pie">
        <div className="contenedor">Datos simulados para fines académicos.</div>
      </footer>
    </>
  )
}
