import { buildSchema, graphql as ejecutarGraphql } from 'graphql'
import { graphql } from 'msw/graphql'
import { HttpResponse } from 'msw/http'
import { crearHandlerDestinos } from './destinos.js'
import { rutaGraphql } from '../../services/ofertas.js'
import { destinos, ofertas } from '../data/viajes.js'

const esquema = buildSchema(`
  type Query {
    destino(id: ID!): Destino
  }

  type Destino {
    id: ID!
    nombre: String!
    pais: String!
    vuelos: [Vuelo!]!
    hoteles: [Hotel!]!
  }

  type Vuelo {
    id: ID!
    aerolinea: String!
    origen: String!
    salida: String!
    regreso: String!
    precio: Int!
    moneda: String!
    disponible: Boolean!
  }

  type Hotel {
    id: ID!
    nombre: String!
    entrada: String!
    salida: String!
    precio: Int!
    moneda: String!
    disponible: Boolean!
  }
`)

const resolver = {
  destino({ id }) {
    const destino = destinos.find((item) => item.id === id)
    return destino
      ? { ...destino, vuelos: [], hoteles: [], ...ofertas[id] }
      : null
  },
}

export function crearHandlers(base) {
  return [
    crearHandlerDestinos(base),
    graphql
      .link(base + rutaGraphql)
      .operation(async ({ query, variables, operationName }) => {
        const resultado = await ejecutarGraphql({
          schema: esquema,
          source: query,
          rootValue: resolver,
          variableValues: variables,
          operationName,
        })
        return HttpResponse.json(resultado)
      }),
  ]
}
