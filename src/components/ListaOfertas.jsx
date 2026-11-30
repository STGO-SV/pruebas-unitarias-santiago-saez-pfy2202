const formatoFecha = new Intl.DateTimeFormat('es-CL', {
  dateStyle: 'medium',
  timeZone: 'UTC',
})

function Fechas({ desde, hasta }) {
  return (
    <>
      <time dateTime={desde}>{formatoFecha.format(new Date(desde))}</time>
      {' al '}
      <time dateTime={hasta}>{formatoFecha.format(new Date(hasta))}</time>
    </>
  )
}

export default function ListaOfertas({ tipo, ofertas, soloDisponibles }) {
  const sonVuelos = tipo === 'vuelos'
  const visibles = soloDisponibles
    ? ofertas.filter((oferta) => oferta.disponible)
    : ofertas

  return (
    <section aria-labelledby={tipo}>
      <h2 id={tipo}>{sonVuelos ? 'Vuelos' : 'Hoteles'}</h2>
      {visibles.length === 0 ? (
        <p role="status">
          No hay {tipo}
          {soloDisponibles ? ' disponibles' : ' para este destino'}.
        </p>
      ) : (
        <ul className="lista-ofertas">
          {visibles.map((oferta) => (
            <li key={oferta.id}>
              <h3>{sonVuelos ? oferta.aerolinea : oferta.nombre}</h3>
              {sonVuelos && <p>Desde {oferta.origen}</p>}
              <p>
                <Fechas
                  desde={sonVuelos ? oferta.salida : oferta.entrada}
                  hasta={sonVuelos ? oferta.regreso : oferta.salida}
                />
              </p>
              <p className="precio">
                {new Intl.NumberFormat('es-CL', {
                  style: 'currency',
                  currency: oferta.moneda,
                  currencyDisplay: 'code',
                  maximumFractionDigits: 0,
                }).format(oferta.precio)}
                {sonVuelos ? ' por persona, ida y vuelta' : ' por noche'}
              </p>
              <p className={oferta.disponible ? 'disponible' : 'agotada'}>
                {oferta.disponible ? 'Disponible' : 'Sin disponibilidad'}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
