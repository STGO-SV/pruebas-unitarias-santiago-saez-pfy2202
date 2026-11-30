import { useEffect, useState } from 'react'

export function useCarga(carga) {
  const [estado, setEstado] = useState(carga.obtenerEstado)

  useEffect(() => {
    const actualizar = () => setEstado(carga.obtenerEstado())
    const dejarDeObservar = carga.observar(actualizar)
    actualizar()
    return dejarDeObservar
  }, [carga])

  return estado
}
