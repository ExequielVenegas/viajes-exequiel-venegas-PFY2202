# Rumbo Viajes

Rumbo es una aplicación para explorar destinos y consultar vuelos y hoteles. Cada destino muestra su país, una descripción y actividades populares. Al elegirlo, puedes comparar las opciones de transporte y alojamiento con sus precios, fechas y disponibilidad.

[Abrir Rumbo Viajes](https://exequielvenegas.github.io/viajes-exequiel-venegas-PFY2202/)

## Cómo funciona

La pantalla principal obtiene los destinos desde una API REST. La pantalla de cada destino consulta los vuelos y hoteles mediante GraphQL con Apollo Client. Ambos servicios son simulados con MSW y funcionan en el navegador, sin un servidor externo ni una base de datos.

El esquema GraphQL define los datos disponibles y valida las consultas. Las opciones se solicitan usando el identificador del destino; la respuesta incluye únicamente los campos pedidos.

Mientras se consultan datos aparece un indicador de carga. Si una petición falla, puedes reintentar o volver al listado de destinos. Los vuelos y hoteles agotados se identifican y, cuando no hay opciones, se muestra un mensaje con una alternativa para continuar.

Apollo conserva las consultas en memoria y REST reutiliza los resultados recientes. Al recargar la página se reinician esos datos.

El catálogo es de demostración: los destinos son reales, pero los proveedores, precios, fechas y disponibilidad son ficticios. Todos los importes están expresados en pesos chilenos. Los vuelos muestran el precio de ida y vuelta por persona; los hoteles, el precio por habitación y noche y el total de cinco noches. No se realizan reservas ni pagos.

## Ejecutar

Necesitas Node.js 22.12 o superior. Desde la carpeta del proyecto:

```bash
npm ci
npm run dev
```

Abre la dirección que aparece en la terminal. Para que la API simulada funcione, utiliza localhost durante el desarrollo o HTTPS al publicar.

## Pruebas y compilación

```bash
npm test
npm run test:coverage
npm run lint
npm run test:e2e
npm run build
npm run preview
```

Las pruebas usan Jest y React Testing Library. Comprueban las tarjetas, la navegación, los estados de carga, los resultados vacíos, los errores y el reintento desde la interfaz. MSW simula todas las peticiones REST y GraphQL, sin usar servicios externos. También se prueban el esquema GraphQL, las opciones por destino y la caché de Apollo.

`npm run test:coverage` genera el reporte completo en `coverage/index.html` y un resumen en la terminal. La medición incluye todos los archivos JavaScript y JSX de `src`, incluso los que no se ejecutan en las pruebas. El comando falla si la cobertura global de sentencias, funciones o líneas queda por debajo del 90%.

Para ejecutar las pruebas al guardar cambios, utiliza `npm run test:watch`. Jest se ejecuta con soporte para los módulos ESM del proyecto; Node puede mostrar una advertencia sobre VM Modules.

La compilación genera los archivos de publicación en `dist/`.

## Pruebas E2E

`npm run test:e2e` inicia el servidor local en el puerto 5174, espera a que responda, ejecuta Cypress y detiene el servidor al terminar. El puerto debe estar libre. En la primera instalación, si falta el ejecutable de Cypress, ejecuta `npx cypress install`.

Los seis recorridos verifican:

- El catálogo de destinos con países y actividades obtenidos por REST.
- La consulta de vuelos y hoteles por GraphQL, con precios, fechas y disponibilidad.
- El regreso al listado y el cambio de destino.
- La recuperación tras un error de GraphQL mediante el botón Reintentar.
- La navegación en una pantalla móvil y un destino sin vuelos.
- La recuperación desde un destino inexistente.

Las peticiones usan MSW, igual que la aplicación. Para simular fallos durante las pruebas, los controles del mock se habilitan únicamente cuando la aplicación se ejecuta en desarrollo dentro de Cypress. Las pruebas no dependen de servicios externos ni desactivan la detección de errores del navegador.

Para abrir el ejecutor interactivo, inicia `npm run e2e:server` en una terminal y `npm run e2e:open` en otra. Con ese servidor en ejecución, también puedes probar un navegador instalado con `npm run e2e:run -- --browser chrome`.

Si una prueba falla, Cypress guarda una captura en `cypress/screenshots/`. Las capturas, los videos y los reportes generados no se incluyen en Git.

## Calidad del código

`npm run lint` comprueba el código con ESLint y falla si encuentra errores o advertencias. Revisa variables no utilizadas, identificadores no definidos, claves de listas JSX y las reglas y dependencias de los hooks de React. Los entornos de Jest, Node y Cypress tienen configuraciones propias para reconocer sus APIs.

## Estructura

- `src/pages/`: pantallas de destinos y opciones de viaje.
- `src/components/`: tarjetas y estados de carga y error.
- `src/api/queries.js`: consulta GraphQL de vuelos y hoteles.
- `src/api/apollo.js`: configuración de Apollo Client.
- `src/api/DestinationsContext.jsx`: estado compartido de destinos obtenidos por REST.
- `src/bootstrap.jsx`: inicio del servicio mock y de la aplicación, con manejo de fallos.
- `src/mocks/schema.js`: tipos GraphQL y resolución de consultas.
- `src/mocks/handlers.js`: respuestas de los servicios REST y GraphQL.
- `src/mocks/data.js`: catálogo de demostración.
- `tests/app.test.jsx`: flujos de navegación y consultas desde la interfaz.
- `tests/components.test.jsx`: estados de las peticiones y tarjetas de viaje.
- `tests/integration.test.js`: integración REST, GraphQL y caché.
- `tests/bootstrap.test.jsx`: inicio del catálogo y fallo de registro del servicio mock.
- `tests/support/`: entorno de navegador simulado, servidor MSW y utilidades de renderizado.
- `cypress/e2e/travel.cy.js`: recorridos completos de la aplicación en un navegador.
- `cypress.config.js`: servidor, resolución y opciones de Cypress.
- `eslint.config.js`: configuración de las reglas de calidad de código.

La navegación utiliza React Router con rutas que llevan `#`, compatibles con GitHub Pages.

## Tecnologías

React, React Router, JavaScript, CSS, Vite, Apollo Client, GraphQL, MSW, Jest, React Testing Library, Cypress y ESLint.
