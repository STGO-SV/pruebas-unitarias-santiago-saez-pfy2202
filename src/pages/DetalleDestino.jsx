import { useQuery } from '@apollo/client/react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import EstadoCarga from '../components/EstadoCarga.jsx'
import ListaOfertas from '../components/ListaOfertas.jsx'
import { consultarOfertas } from '../services/ofertas.js'

function FichaDestino({ destino }) {
  const [soloDisponibles, setSoloDisponibles] = useState(false)

  return (
    <>
      <p className="pais">{destino.pais}</p>
      <h1>{destino.nombre}</h1>
      <p>Vuelos, hoteles y precios simulados.</p>
      <label className="filtro">
        <input
          type="checkbox"
          checked={soloDisponibles}
          onChange={(evento) => setSoloDisponibles(evento.target.checked)}
        />
        Solo ofertas disponibles
      </label>
      <div className="ofertas">
        <ListaOfertas
          tipo="vuelos"
          ofertas={destino.vuelos}
          soloDisponibles={soloDisponibles}
        />
        <ListaOfertas
          tipo="hoteles"
          ofertas={destino.hoteles}
          soloDisponibles={soloDisponibles}
        />
      </div>
    </>
  )
}

function CargaDestino({ id }) {
  const { loading, error, data, refetch } = useQuery(consultarOfertas, {
    variables: { id },
  })
  let estado = { fase: 'cargando' }

  if (!loading && error) estado = { fase: 'error', error }
  if (!loading && data && !error)
    estado = { fase: 'lista', datos: data.destino }

  return (
    <>
      {estado.fase !== 'lista' && <h1>Detalle del destino</h1>}
      <EstadoCarga
        estado={estado}
        reintentar={() => {
          void refetch().catch(() => {})
        }}
      >
        {(destino) =>
          destino?.id === id ? (
            <FichaDestino destino={destino} />
          ) : (
            <>
              <h1>Destino inexistente</h1>
              <p role="status">No se encontró el destino solicitado.</p>
            </>
          )
        }
      </EstadoCarga>
    </>
  )
}

export default function DetalleDestino() {
  const { id } = useParams()

  return (
    <>
      <Link className="volver" to="/destinos">
        ← Volver al catálogo
      </Link>
      <CargaDestino key={id} id={id} />
    </>
  )
}
