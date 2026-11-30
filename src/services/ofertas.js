import { ApolloClient, HttpLink, InMemoryCache, gql } from '@apollo/client'

export const rutaGraphql = 'api/graphql'

export const consultarOfertas = gql`
  query OfertasDestino($id: ID!) {
    destino(id: $id) {
      id
      nombre
      pais
      vuelos {
        id
        aerolinea
        origen
        salida
        regreso
        precio
        moneda
        disponible
      }
      hoteles {
        id
        nombre
        entrada
        salida
        precio
        moneda
        disponible
      }
    }
  }
`

export function crearApollo(base) {
  return new ApolloClient({
    link: new HttpLink({ uri: base + rutaGraphql }),
    cache: new InMemoryCache(),
  })
}
