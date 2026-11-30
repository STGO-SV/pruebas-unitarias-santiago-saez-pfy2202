import { Link } from 'react-router'

export default function Inicio() {
  return (
    <section className="portada" aria-labelledby="titulo-inicio">
      <div className="portada-texto">
        <h1 id="titulo-inicio">Viaja por Sudamérica</h1>
        <p>
          Explora destinos en Chile, Perú y Argentina. Consulta actividades,
          vuelos y hoteles para cada lugar.
        </p>
        <Link className="accion" to="/destinos">
          Explorar destinos
        </Link>
      </div>
    </section>
  )
}
