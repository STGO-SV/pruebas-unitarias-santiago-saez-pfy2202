import { Link, useOutletContext } from 'react-router'
import EstadoCarga from '../components/EstadoCarga.jsx'
import { useCarga } from '../hooks/useCarga.js'

export default function Destinos() {
  const catalogo = useOutletContext()
  const estado = useCarga(catalogo)

  return (
    <section aria-labelledby="titulo-destinos">
      <h1 id="titulo-destinos">Destinos</h1>
      <EstadoCarga estado={estado} reintentar={catalogo.cargar}>
        {(destinos) =>
          destinos.length === 0 ? (
            <p role="status">Todavía no hay destinos en el catálogo.</p>
          ) : (
            <ul className="catalogo">
              {destinos.map(({ id, nombre, pais, actividades }) => (
                <li key={id}>
                  <p className="pais">{pais}</p>
                  <h2>
                    <Link to={'/destinos/' + encodeURIComponent(id)}>
                      {nombre}
                    </Link>
                  </h2>
                  <h3>Actividades populares</h3>
                  <ul className="actividades">
                    {actividades.map((actividad) => (
                      <li key={actividad}>{actividad}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )
        }
      </EstadoCarga>
    </section>
  )
}
