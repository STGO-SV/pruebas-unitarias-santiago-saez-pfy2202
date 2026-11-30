# Latitud Sur

Agencia de viajes de demostración para PFY2202, Experiencia 2, Semana 5, Forma B. El catálogo permite explorar destinos de Sudamérica y consultar actividades, vuelos y hoteles. Los datos, fechas, precios y cupos son simulados. El alcance termina en la consulta de ofertas.

## Instalación y ejecución

Se requiere Node.js 22.12 o posterior dentro de la rama 22, o Node.js 24 o posterior.

```sh
npm ci
npm run dev
```

Se abre la dirección que indica Vite, normalmente `http://localhost:5173/`. Las rutas internas son `/`, `/destinos` y `/destinos/:id`. La URL incorpora esas rutas en el fragmento mediante `HashRouter`.

```sh
npm test
npm run lint
npm run format:check
npm run build
git diff --check
git diff --cached --check
```

## Arquitectura y contratos

- `src/App.jsx` define las rutas. `LayoutPrincipal` comparte navegación, salto al contenido y caché de sesión del catálogo. Al cambiar de ruta, el contenido principal recibe el foco. Las vistas y los estados vacíos se adaptan al ancho disponible.
- `GET /api/destinos` devuelve un arreglo de objetos con `id`, `nombre`, `pais` y `actividades` como arreglo de cadenas. `useCarga` usa `useState` y `useEffect` para sincronizar la vista con el servicio. El servicio comparte la solicitud activa, conserva el resultado de una carga exitosa y cancela una petición pendiente al salir del catálogo. Una respuesta tardía de una operación cancelada se descarta.
- `POST /api/graphql` recibe `OfertasDestino($id: ID!)`. El campo `destino` devuelve `null` para un ID inexistente o un objeto con `id`, `nombre`, `pais`, `vuelos` y `hoteles`. Cada oferta tiene ID, precio entero, código de moneda y disponibilidad. Los vuelos incluyen aerolínea, origen, fechas de salida y regreso y precio por persona. Los hoteles incluyen nombre, entrada, salida y precio por noche. Las fechas usan ISO 8601 en el contrato.
- MSW ejecuta el esquema GraphQL y devuelve únicamente la selección solicitada. Apollo Client aloja la caché de las fichas por argumento `id`. La consulta se monta con una clave por destino, y la vista usa el ID de la ruta para verificar el resultado antes de mostrarlo. El filtro de disponibilidad opera sobre ambas listas ya recibidas. El detalle directo consulta GraphQL sin cargar antes el catálogo REST.
- `main.jsx` espera el arranque de MSW antes de montar React. En la compilación, los recursos, el worker y ambos endpoints quedan bajo `/viajes-santiago-saez-pfy2202/`. El worker se inicia en desarrollo y en el build de demostración.

## Código reutilizado

La referencia es el commit [`051ec09` de BukStor](https://github.com/STGO-SV/libreria-santiago-saez-pfy2202/commit/051ec093ab6dec69c07f7195d8d387470a0849a9).

| Procedencia                                                                                                                             | Aplicación en Latitud Sur                                                                                                                                          |
| --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/layouts/LayoutPrincipal.jsx`, `src/App.jsx`, `src/main.jsx`, `src/pages/NoEncontrada.jsx` y `src/styles/global.css`                | Layout accesible, composición de rutas, arranque y estilos base adaptados a la agencia.                                                                            |
| `src/hooks/useCarga.js`, `src/services/carga.js`, `src/services/http.js`, `src/components/EstadoCarga.jsx` y `src/services/catalogo.js` | Origen del hook, servicio de cargas, cliente HTTP, mensajes y validación del contrato REST. El servicio del catálogo de viajes está en `src/services/destinos.js`. |
| `src/mocks/browser.js`, `public/mockServiceWorker.js` y `vite.config.js`                                                                | Arranque de MSW, worker y configuración de Vite.                                                                                                                   |
| `package.json`, `package-lock.json`, ESLint, Prettier, `tests/msw.test.js`, `tests/navegacion.test.js` y `scripts/escenarios-chrome.js` | Infraestructura y patrones de pruebas con Node, MSW y Vite SSR. Los escenarios se adaptaron a REST y GraphQL de viajes.                                            |

## Matriz de evaluación

| Criterio                           | Puntos | Implementación                                                         | Evidencia o comprobación                                                     |
| ---------------------------------- | -----: | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 1. Interfaz funcional y responsiva |     15 | Inicio, catálogo, ficha, grillas y foco visible                        | Pruebas de la vista previa local en móvil y escritorio.                      |
| 2. API REST mock                   |     15 | Handler de destinos, cliente HTTP y catálogo                           | `tests/rest.test.js`.                                                        |
| 3. API GraphQL mock                |     15 | Esquema, operación parametrizada y ficha de vuelos y hoteles           | `tests/msw.test.js` y selección de destino en navegador.                     |
| 4. Navegación con React Router     |     10 | Rutas anidadas, enlaces activos, retorno y página 404                  | `tests/navegacion.test.js` y recarga directa de ficha.                       |
| 5. Modularidad y reutilización     |     10 | Vistas, componentes, servicio HTTP, carga y handlers                   | Tabla de procedencia y verificación de lint.                                 |
| 6. Manejo de estado                |     10 | `useState`, `useEffect`, cancelación, caché y filtro de disponibilidad | `tests/carga.test.js`, `tests/rest.test.js` y prueba del filtro.             |
| 7. Publicación y documentación     |     10 | README, base de Vite y workflow `pages.yml`                            | Documentación y workflow versionados. URL pública aún no verificada.         |
| 8. Compatibilidad de navegador     |     15 | Aplicación estática con MSW y navegación por fragmento                 | Pruebas manuales aprobadas en Chrome y Firefox, en escritorio y vista móvil. |

## Build de demostración y validación en navegador

```sh
npm run build
npm run preview -- --host 127.0.0.1 --strictPort
```

La entrada local es `http://127.0.0.1:4173/viajes-santiago-saez-pfy2202/`. El enlace directo de ejemplo es `http://127.0.0.1:4173/viajes-santiago-saez-pfy2202/#/destinos/cusco`. La vista previa sirve la compilación local.

Se repite este recorrido en Chrome y Firefox, a 390 × 844 y a 1440 × 900. Se utiliza un perfil limpio para revisar la primera activación del worker.

1. Abrir Inicio. Pulsar Tab y Enter en **Saltar al contenido**, comprobar el foco visible y abrir **Explorar destinos** por teclado. Confirmar tres destinos con país y actividades, sin desplazamiento horizontal.
2. En Red, conservar el registro y comprobar que `mockServiceWorker.js` se sirve con estado 200 desde la subruta. La consola debe mostrar la activación de MSW antes de las consultas. En la sección de service workers o con `navigator.serviceWorker.getRegistration()`, comprobar que el ámbito termina en `/viajes-santiago-saez-pfy2202/`.
3. Abrir Torres del Paine. Comprobar un GET del catálogo en esa sesión y un POST `OfertasDestino` con `id: "torres-del-paine"`. Confirmar ambas listas, fechas, moneda y disponibilidad. Activar **Solo ofertas disponibles** y comprobar que desaparecen las dos ofertas agotadas, sin llamadas adicionales.
4. Volver al catálogo, consultar Cusco y regresar a Torres del Paine. Comprobar un único POST nuevo para Cusco y la reutilización de ambas cachés. Abrir Bariloche para verificar el estado sin vuelos y el estado sin hoteles disponibles al aplicar el filtro.
5. Abrir el enlace directo de Cusco en una pestaña y recargarlo. Deben mantenerse Cusco y sus dos tipos de oferta. En una carga nueva desde ese enlace debe aparecer el POST de Cusco tras iniciar MSW. Probar también `#/destinos/inexistente` y `#/ruta-desconocida`.
6. Cambiar entre destinos, usar atrás y adelante y confirmar que cada ficha corresponde a su URL. Para forzar una respuesta tardía, se usa el escenario con demora descrito abajo.

### Fallos y respuesta tardía

Con `npm run dev`, abrir Inicio en una sesión nueva. En la consola del navegador, importar los escenarios:

```js
var escenarios = await import('/scripts/escenarios-navegador.js')
```

| Escenario                    | Pasos                                                                                                                                                                                                                                            | Resultado esperado                                                                     |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| Error REST y recuperación    | Ejecutar `escenarios.restFallaUnaVez()`, abrir Destinos y pulsar **Reintentar**.                                                                                                                                                                 | Aparece un aviso y el segundo GET recupera el catálogo.                                |
| Catálogo vacío               | Recargar Inicio, volver a importar los escenarios y ejecutar `escenarios.restVacio()` antes de abrir Destinos.                                                                                                                                   | Se informa que el catálogo está vacío.                                                 |
| Error GraphQL y recuperación | Con un destino sin visitar, ejecutar `escenarios.graphqlFallaUnaVez()`, abrir la ficha y pulsar **Reintentar**.                                                                                                                                  | Aparece un aviso y el segundo POST recupera las dos listas.                            |
| Cambio durante el POST       | Con una sesión nueva, ejecutar `var liberar = escenarios.demorarDestino('torres-del-paine')`. Abrir Torres del Paine, esperar el indicador de carga, volver al catálogo y abrir Cusco. Ejecutar `liberar()` y `escenarios.restaurar()` al final. | Cusco conserva sus vuelos y hoteles cuando se libera la respuesta de Torres del Paine. |

### Registro de ejecución local

| Verificación                                     | Resultado                                                                                                                                                                              |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm ci`                                         | Instalación limpia de los 202 paquetes del archivo de bloqueo.                                                                                                                         |
| `npm test`                                       | 14 pruebas aprobadas, incluidas REST, GraphQL y navegación. En el entorno de validación se usó `NODE_USE_ENV_PROXY=0` para que Node no aplicara el proxy a las pruebas con MSW.        |
| `npm run lint` y `npm run format:check`          | Aprobadas.                                                                                                                                                                             |
| `npm run build`                                  | Aprobada. Vite advierte que el módulo compilado del mock supera 500 kB. La vista previa devuelve HTTP 200 para HTML, JavaScript, CSS y el archivo del worker bajo la subruta de Pages. |
| `git diff --check` y `git diff --cached --check` | Aprobadas tras revisar y preparar los archivos del commit inicial.                                                                                                                     |

| Navegador | Vista      | Escenarios aprobados en la prueba manual                                                                                                                                                                                                   |
| --------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Chrome    | Escritorio | Recarga directa de Torres del Paine. Un POST de GraphQL al visitar Cusco y ninguno al volver a Torres del Paine. Respuesta de GraphQL desde el Service Worker, estados vacíos y filtro local en Bariloche, destino inexistente y ruta 404. |
| Chrome    | 390 × 844  | Inicio, catálogo, ficha de Torres del Paine, filtro de disponibilidad y regreso al catálogo sin desplazamiento horizontal.                                                                                                                 |
| Firefox   | Escritorio | Apertura directa y recarga de Cusco con sus listas de vuelos y hoteles.                                                                                                                                                                    |
| Firefox   | 390 × 844  | Inicio, catálogo, ficha de Torres del Paine, filtro de disponibilidad y regreso al catálogo sin desplazamiento horizontal.                                                                                                                 |

En Chrome, con el servidor de desarrollo, se verificaron la recuperación de un fallo REST (GET 503 seguido de GET 200), el catálogo vacío (GET 200 con un arreglo vacío), la recuperación de un error GraphQL (respuesta con `errors` y respuesta de reintento con las ofertas de Cusco) y la navegación a Cusco durante una consulta demorada de Torres del Paine. Al liberar la respuesta demorada se conservaron los datos de Cusco.

Un fallo de red en una solicitud a la página no se reprodujo al recargar el catálogo con el registro limpio. La advertencia `FeatureLifecycle:sentence-player` se identificó como proveniente de una extensión de Chrome.
