import { http, HttpResponse } from 'msw/http'
import { rutaDestinos } from '../../services/http.js'
import { destinos } from '../data/viajes.js'

export function crearHandlerDestinos(base) {
  return http.get(base + rutaDestinos, () => HttpResponse.json(destinos))
}
