# Latitud Sur

Latitud Sur es una aplicación de catálogo turístico. Permite explorar destinos de Sudamérica, consultar sus actividades y revisar ofertas de vuelos y hoteles con un filtro de disponibilidad. El catálogo y las ofertas utilizan datos simulados.

Actividad formativa de PFY2202, Experiencia 3, Semana 6, Forma B. Se conserva el código productivo de [Latitud Sur, Semana 5](https://github.com/STGO-SV/viajes-santiago-saez-pfy2202/tree/4ec59368021c1fd62603f60bae0464ad2fd455ed).

## Arquitectura e integraciones

- React 19 y React Router organizan el inicio, el catálogo y las fichas por destino. Las rutas se resuelven mediante fragmentos como `#/destinos/cusco`.
- El catálogo consulta `GET api/destinos` mediante Fetch. La vista muestra la carga, los resultados, el estado vacío y los errores recuperables.
- La ficha consulta `POST api/graphql` mediante Apollo Client y usa el identificador de la ruta para cargar vuelos y hoteles. El filtro de disponibilidad opera sobre los datos cargados, sin solicitudes adicionales.
- MSW intercepta ambas API con controladores compartidos. En navegador se utiliza el Service Worker incluido en `public/`. Vite compila la aplicación y configura su ruta base.

## Instalación y ejecución

Se utiliza Node.js 24 y npm. En la raíz del proyecto:

```sh
npm ci
npm run dev
```

Para compilar y abrir la vista previa de producción:

```sh
npm run build
npm run preview
```

El servidor de desarrollo utiliza la ruta raíz. La vista previa de producción utiliza `/pruebas-unitarias-santiago-saez-pfy2202/`.

## Pruebas y cobertura

Jest 30 ejecuta las pruebas de `tests/jest/` en jsdom, con Babel para JSX y React Testing Library para consultas e interacciones de usuario. MSW usa `setupServer` con los mismos controladores del navegador. El servidor restablece los controladores entre pruebas y rechaza solicitudes sin controlador. Node Test Runner ejecuta, por separado, las cuatro suites heredadas.

```sh
npm test
npm run test:legacy
npm run test:all
npm run test:coverage
npm run lint
npm run format:check
```

Se aprobaron **44 de 44 pruebas**. Las siete suites Jest suman 30 pruebas y las suites heredadas, 14. ESLint, Prettier, la compilación y la instalación desde una copia limpia con `npm ci --offline` también se verificaron.

| Métrica    | Cobertura |
| ---------- | --------: |
| Sentencias |   96,77 % |
| Funciones  |   94,44 % |
| Líneas     |   97,84 % |
| Ramas      |   97,50 % |

Se mide todo el código JavaScript y JSX de `src/`. Los informes HTML y JSON se generan en `coverage/`.

La matriz de escenarios, la cobertura por archivo y la verificación de producción en Chrome se documentan en el [informe técnico de validación](docs/validacion-semana-6.md).
