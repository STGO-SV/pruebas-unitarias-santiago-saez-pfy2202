# Validación de Semana 6

PFY2202 · Experiencia 3 · Forma B

## Procedencia y alcance

Latitud Sur se importó mediante `git archive` desde el commit `4ec59368021c1fd62603f60bae0464ad2fd455ed` de Semana 5. La importación quedó en el commit independiente `ec423db`. La identidad del paquete y la subruta de Vite corresponden a `pruebas-unitarias-santiago-saez-pfy2202`. Se conservaron sin cambios los archivos de `src/` y las cuatro suites heredadas. No se publicaron cambios.

## Dependencias y entorno

| Grupo                  | Versiones verificadas                                         |
| ---------------------- | ------------------------------------------------------------- |
| Plataforma             | Node.js 24.11.0, npm 11.20.0                                  |
| Frontend y compilación | React y React DOM 19.3.1, React Router 8.5.0, Vite 8.3.5      |
| Servicios simulados    | Apollo Client 4.2.8, GraphQL 16.14.0, MSW 3.0.5               |
| Ejecución Jest         | Jest, jest-environment-jsdom y babel-jest 30.5.2              |
| Transformación         | @babel/core 7.29.16, @babel/preset-react 7.29.7               |
| Testing Library        | React 16.3.3, DOM 10.4.2, jest-dom 6.9.1 y user-event 14.6.13 |
| Calidad                | ESLint 10.13.0, Prettier 3.9.10                               |

La instalación inicial se completó desde PowerShell directo en Windows, según evidencia aportada por el usuario. Se verificaron las versiones con `npm ls --depth=0`. `babel-jest` ya estaba instalado como dependencia transitiva de Jest y se declaró explícitamente en el manifiesto y el lockfile porque `jest.config.cjs` lo selecciona como transformador. Se mantuvo la versión instalada. `@babel/preset-env` no se requiere porque Node ejecuta el ESM y el JavaScript moderno, y Babel transforma el JSX con `@babel/preset-react`.

Jest se ejecuta en modo ESM con `--experimental-vm-modules`. El entorno jsdom usa un origen reservado y las condiciones de exportación de Node para cargar `msw/node`. El transformador reemplaza únicamente `import.meta.env.BASE_URL` y CSS se resuelve a un módulo vacío en pruebas. El entorno incorpora las API de Node necesarias para Fetch, codificación, streams, cancelación y BroadcastChannel. `setupServer` reutiliza los handlers de la aplicación, rechaza tráfico sin handler mediante `onUnhandledFrame: 'error'`, restablece handlers entre pruebas y se cierra al terminar. Los renders integrados emplean el router, los servicios y Apollo reales. La prueba de tráfico no interceptado comprueba el diagnóstico de MSW con un espía local que se restaura al finalizar.

## Matriz y resultados

| Suite                                    | Pruebas aprobadas | Comportamiento verificado                                                                                                                                                                                        |
| ---------------------------------------- | ----------------: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Jest · entorno                           |                 3 | Navegación desde REST a la ficha GraphQL del mismo destino con RTL/user-event, rechazo de campo ajeno al esquema, rechazo y diagnóstico de URL sin handler                                                       |
| Jest · navegación                        |                 2 | Inicio, navegación de catálogo, enlaces activos, foco, salto con teclado y recuperación desde 404                                                                                                                |
| Jest · catálogo                          |                 8 | Carga, vacío, actividades y destinos, GET 503 con reintento, error de red, JSON inválido, contrato inválido, caché bajo StrictMode, abortado y descarte al desmontar                                             |
| Jest · fichas                            |                 9 | Cusco directo sin GET, monedas y fechas, Torres del Paine y filtro reversible sin POST adicional, vacíos de Bariloche, ID nulo/ajeno, fallos GraphQL y HTTP con reintento, respuesta tardía y cachés por destino |
| Jest · unidades                          |                 6 | Callback de EstadoCarga, ListaOfertas aislada, resuscripción del hook, cancelación de crearCarga, base predeterminada del catálogo y clasificación HTTP/abort                                                    |
| Jest · arranque exitoso                  |                 1 | Espera la inicialización simulada del worker y monta la ruta de inicio                                                                                                                                           |
| Jest · arranque fallido                  |                 1 | Registra el error de inicialización y muestra alerta y control de reintento                                                                                                                                      |
| Node · carga, REST, GraphQL y navegación |                14 | 2 + 4 + 4 + 4 pruebas de regresión conservadas sin cambios                                                                                                                                                       |
| **Total**                                |            **44** | **30 Jest y 14 Node**                                                                                                                                                                                            |

Para asincronía se utilizaron promesas controladas y se comprobó el resultado visible después de liberar la respuesta. La cancelación REST se comprobó además mediante la señal de la solicitud. Las pruebas de arranque sustituyen la frontera que inicializa el worker y verifican el resultado en la aplicación.

## Cobertura global

| Métrica    | Línea base · 3 pruebas | Final · 30 pruebas | Requisito académico | Meta técnica |
| ---------- | ---------------------: | -----------------: | ------------------: | -----------: |
| Sentencias |                69,03 % |  96,77 % (150/155) |              > 50 % |       ≥ 90 % |
| Ramas      |                65,00 % |    97,50 % (78/80) |                   — |       ≥ 80 % |
| Funciones  |                79,62 % |    94,44 % (51/54) |              > 50 % |       ≥ 90 % |
| Líneas     |                69,78 % |  97,84 % (136/139) |              > 50 % |       ≥ 90 % |

La línea base fue aportada desde PowerShell directo y reproducida en este entorno antes de la ampliación. El denominador incluye todos los archivos JS/JSX de `src/`, incluidos bootstrap y módulos de simulación. El Service Worker generado de `public/` está fuera de ese ámbito. Se mantuvo el umbral de 51 % para sentencias, funciones y líneas. Como umbrales de regresión futuros se proponen 95 % en sentencias y líneas, 92 % en funciones y 95 % en ramas. Los reportes se generan en consola y en `coverage/` como HTML y JSON.

## Cobertura por archivo

| Archivo                           | Sentencias |    Ramas | Funciones |   Líneas |
| --------------------------------- | ---------: | -------: | --------: | -------: |
| `src/App.jsx`                     |   100,00 % |        — |  100,00 % | 100,00 % |
| `src/main.jsx`                    |    90,90 % |        — |   50,00 % |  90,90 % |
| `src/components/EstadoCarga.jsx`  |   100,00 % | 100,00 % |  100,00 % | 100,00 % |
| `src/components/ListaOfertas.jsx` |   100,00 % | 100,00 % |  100,00 % | 100,00 % |
| `src/hooks/useCarga.js`           |   100,00 % |        — |  100,00 % | 100,00 % |
| `src/layouts/LayoutPrincipal.jsx` |    92,85 % |  75,00 % |  100,00 % | 100,00 % |
| `src/mocks/browser.js`            |     0,00 % |        — |    0,00 % |   0,00 % |
| `src/mocks/data/viajes.js`        |   100,00 % |        — |         — | 100,00 % |
| `src/mocks/handlers/destinos.js`  |   100,00 % |        — |  100,00 % | 100,00 % |
| `src/mocks/handlers/index.js`     |   100,00 % | 100,00 % |  100,00 % | 100,00 % |
| `src/pages/Destinos.jsx`          |   100,00 % | 100,00 % |  100,00 % | 100,00 % |
| `src/pages/DetalleDestino.jsx`    |   100,00 % | 100,00 % |   85,71 % | 100,00 % |
| `src/pages/Inicio.jsx`            |   100,00 % |        — |  100,00 % | 100,00 % |
| `src/pages/NoEncontrada.jsx`      |   100,00 % |        — |  100,00 % | 100,00 % |
| `src/services/carga.js`           |    97,61 % |  91,66 % |  100,00 % | 100,00 % |
| `src/services/destinos.js`        |   100,00 % | 100,00 % |  100,00 % | 100,00 % |
| `src/services/http.js`            |   100,00 % | 100,00 % |  100,00 % | 100,00 % |
| `src/services/ofertas.js`         |   100,00 % |        — |  100,00 % | 100,00 % |

La cobertura de `mocks/browser.js` corresponde a la medición en Jest y permanece en cero. El comportamiento del worker real se comprobó en Chrome. Las pruebas de arranque comprueban que se presenta el botón de reintento. Las ramas restantes incluyen defensas de foco y de cancelación.

## Ejecuciones

| Comando                           | Salida y resultado                                                                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `npm run test:legacy`             | 0 · 14/14                                                                                                                |
| `npm test`                        | 0 · 30/30, siete suites                                                                                                  |
| `npm run test:coverage`           | 0 · 30/30, siete suites, cuatro métricas sobre las metas                                                                 |
| `npm run test:all`                | 0 · 14 Node y 30 Jest                                                                                                    |
| `npm run lint`                    | 0                                                                                                                        |
| `npm run format:check`            | 0                                                                                                                        |
| `npm run build`                   | 0 · build bajo la nueva subruta                                                                                          |
| `git diff --check` y `git status` | 0 · cambios locales de Semana 6, sin remoto                                                                              |
| `npm ci` independiente            | 0 · 513 paquetes instalados desde caché offline en una copia limpia. Luego `test:all` y `build` terminaron con código 0. |

Una primera copia en la carpeta temporal del entorno quedó bajo una ruta con `#`, que Vite no pudo usar para las pruebas SSR heredadas. La comprobación completa se repitió con éxito en una ruta sin ese carácter.

En el cierre se ejecutaron las pruebas con `NODE_USE_ENV_PROXY=0` en el proceso de verificación. Con el proxy de entorno activo se observaron demoras en las consultas GraphQL simuladas. npm también avisó que la variable de configuración `http-proxy` del entorno ya no se reconoce.

La advertencia experimental de VM Modules es esperada en la configuración ESM. Vite informó un chunk de MSW de 520,95 kB minificado. npm notificó dependencias transitivas descontinuadas y un aviso de script de instalación de @parcel/watcher durante la instalación limpia. No se hicieron actualizaciones generales para eliminar estos avisos. No se detectaron defectos funcionales que exigieran modificar `src/`.

## Validación en navegador

La comprobación manual se realizó directamente por el usuario en Chrome, con la vista previa de producción bajo `/pruebas-unitarias-santiago-saez-pfy2202/`.

| Comprobación                  | Resultado observado                                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Entrada a la aplicación       | Se cargó la página de inicio bajo la subruta definitiva.                                                                        |
| Service Worker                | Se comprobó su registro, activación y alcance bajo la subruta.                                                                  |
| Catálogo REST y ficha GraphQL | Se interceptaron el GET del catálogo y el POST de la ficha. Todas las solicitudes funcionales comprobadas devolvieron HTTP 200. |
| Datos y filtro                | Los datos correspondieron al destino seleccionado. El filtro de disponibilidad no generó solicitudes adicionales.               |
| Enlace directo y consola      | Se abrió directamente la ficha del destino. Tras recargar la aplicación, la consola no presentó errores.                        |

En la primera inspección se observó un fallo transitorio de `fetch` en el mecanismo `passthrough` del Service Worker sobre el documento raíz. El fallo no se reprodujo después de recargar ni afectó las comprobaciones posteriores. Su causa exacta no se determinó. Se conservaron el Service Worker y el código productivo.

La verificación automatizada confirmó de forma independiente que el HTML compilado referencia JS y CSS bajo la subruta y que el build contiene `mockServiceWorker.js`. El intento de conexión local desde el entorno automatizado devolvió históricamente `EACCES`. La evidencia de Chrome corresponde a la ejecución manual.

## Auditoría previa a la publicación

El conjunto de archivos incorpora código fuente, suites Jest y Node, configuración de Jest, Babel, Vite, ESLint y MSW, Service Worker generado, manifiestos npm, workflow de GitHub Actions y documentación. Los directorios de dependencias, compilación y cobertura quedan excluidos del repositorio.

El workflow se ejecuta mediante activación manual. Con Node.js 24 instala las dependencias, ejecuta las suites heredadas, verifica la cobertura Jest, revisa ESLint y Prettier, compila y empaqueta `dist/`. El trabajo de despliegue depende de esa compilación y se limita a `main`. La revisión del workflow se realizó localmente.
