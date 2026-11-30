import { crearCarga } from './carga.js'
import { ErrorPeticion, obtenerJson, rutaDestinos } from './http.js'

function textoValido(valor) {
  return typeof valor === 'string' && valor.trim().length > 0
}

function destinoValido(destino) {
  return (
    destino &&
    textoValido(destino.id) &&
    textoValido(destino.nombre) &&
    textoValido(destino.pais) &&
    Array.isArray(destino.actividades) &&
    destino.actividades.every(textoValido)
  )
}

export function crearCatalogo(base = '/') {
  return crearCarga(async (signal) => {
    const destinos = await obtenerJson(base + rutaDestinos, { signal })
    if (!Array.isArray(destinos) || !destinos.every(destinoValido)) {
      throw new ErrorPeticion('json')
    }
    return destinos
  })
}
