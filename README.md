# Entrevecinos

**Crédito comunitario, gestión de fondos rotativos y reportes de microfinanzas para América Latina**

Queremos que Entrevecinos sea la herramienta digital preferida de las **fundaciones, entidades financieras, cooperativas, fondos de empleados y programas sociales** que administran crédito rotativo en América Latina. La meta es que cada organización pueda seguir el recorrido de sus recursos, invitar a inversionistas privados y rendir cuentas sobre sus programas de microfinanzas y el financiamiento de micro, pequeñas y medianas empresas (mipymes).

**V14 · Fondos rotativos.** Gestiona fondos separados por institución, registra créditos sin interés y recaudos, reserva caja, solicita una segunda aprobación y genera un cierre mensual. El MVP opera con datos ficticios en COP. La vinculación de inversionistas privados y la operación regional siguen en la [hoja de ruta](#hoja-de-ruta).

[Guía V14 y permisos](docs/visual/v14/README.md) · [Informe para junta](docs/visual/v14/informe.pdf) · [Libro Excel](docs/visual/v14/fondo.xlsx) · [Vista móvil](docs/visual/v14/movil.png)

[![Fondos rotativos con caja disponible, cartera, recuperación y diagrama del capital](docs/visual/v14/fondos.png)](docs/visual/v14/fondos.png)

**V13 · Portal de aliados.** Diseña programas, explora escenarios de financiación y presenta el informe de impacto.

[Guía visual en PDF](docs/visual/v13/guia.pdf) · [Informe de impacto en PDF](docs/visual/v13/informe.pdf) · [Comprobante de cuota en PDF](docs/visual/v13/comprobante.pdf)

[![Portal institucional de Fundación Raíces con el programa Emprendedoras del valle y sus indicadores simulados](docs/visual/v13/portal.jpg)](docs/visual/v13/portal.jpg)

[Recorrido visual](#recorrido-visual) · [Inicio rápido](#inicio-rápido) · [Guía por perfil](#guía-por-perfil) · [Stack tecnológico](#stack-tecnológico) · [Pruebas](#pruebas) · [Documentación](#documentación)

## Cómo funciona un fondo rotativo

Una fundación destina **$100 millones** a crédito para pequeños negocios. Desembolsa $60 millones y conserva $40 millones en caja. Al recuperar $12 millones de capital, tendría $52 millones en caja y $48 millones de capital pendiente. Si vuelve a prestar $10 millones, habrá desembolsado $70 millones en total con el mismo fondo.

| Movimiento ilustrativo | Caja del fondo | Capital pendiente | Desembolsos acumulados |
| --- | ---: | ---: | ---: |
| Aporte inicial | $100 M | $0 | $0 |
| Primera colocación | $40 M | $60 M | $60 M |
| Recuperación de capital | $52 M | $48 M | $60 M |
| Nueva colocación | $42 M | $58 M | $70 M |

En la V14, hay $4 millones de reserva al iniciar el ejercicio. Por eso, de los $52 millones en caja solo $48 millones están disponibles antes de la nueva colocación.

El ejemplo de la tabla supone que no hay intereses, gastos, restricciones ni pérdidas. El objetivo es distinguir **cuánto dinero queda disponible, cuánto está prestado y cuánto se ha movilizado**. Una reserva de primera pérdida como la que simula la V13 cubre pérdidas de capital bajo ciertas condiciones y se administra por separado de la caja para prestar.

## Recorrido visual

Las capturas provienen de la V13. Abre cada sección para ampliarlas o consulta la [guía de seis páginas](docs/visual/v13/guia.pdf) sin instalar el proyecto.

<details>
<summary><strong>1. Fundación o entidad financiera · Elegir territorio y diseñar un programa</strong></summary>

Selecciona la población, el área de intervención y la duración. El mapa muestra demanda ficticia agregada. Ajusta el presupuesto para ver cuánto se aplicaría y cuánto quedaría disponible.

![Mapa esquemático del Valle de Aburrá con filtros de municipio y población](docs/visual/v13/territorios.jpg)

![Diseñador del programa con identidad compartida y resumen del presupuesto](docs/visual/v13/programa.jpg)

</details>

<details>
<summary><strong>2. Operador · Revisar cartera, mora, seguimiento y liquidez</strong></summary>

El resumen permite localizar casos prioritarios. En Cartera se puede abrir un crédito y simular el registro de una cuota.

![Centro de operaciones con evolución de cartera, estado de cuotas y prioridades](docs/visual/v13/operaciones.jpg)

![Listado ficticio de cartera con filtros de mora y seguimiento](docs/visual/v13/cartera.jpg)

</details>

<details>
<summary><strong>3. Vecino · Consultar un préstamo, revisar un pago y explorar metas</strong></summary>

| Inicio | Comprobante | Jardín financiero |
| --- | --- | --- |
| ![Inicio de Diana](docs/visual/v13/inicio.jpg) | ![Cuota simulada con desglose de capital e interés](docs/visual/v13/comprobante.jpg) | ![Panel de progreso y metas](docs/visual/v13/progreso.jpg) |

[Ver el comprobante en PDF](docs/visual/v13/comprobante.pdf). Es una muestra sin validez bancaria.

</details>

<details>
<summary><strong>4. Aportante y operador · Explorar fuentes de financiación</strong></summary>

Compara deuda y participación patrimonial a 36 meses. Prueba después qué ocurre si se agota una cobertura o se pierde un contrato B2B. Los resultados son escenarios hipotéticos.

![Simulador de aportes al operador con escenarios y flujos mensuales](docs/visual/v13/inversion.jpg)

![Financiación mixta con aportes institucionales, primera pérdida y licencias](docs/visual/v13/mixta.jpg)

</details>

<details>
<summary><strong>5. Equipo de programa · Comparar alternativas y cotizar el servicio</strong></summary>

Compara el apoyo por crédito con la primera pérdida. Revisa por separado la factura que pagaría el aliado por plataforma y uso.

![Comparación de modalidades de cobertura](docs/visual/v13/impacto.jpg)

![Planes Semilla, Comunidad y Territorio con tarifas editables](docs/visual/v13/planes.jpg)

</details>

<details>
<summary><strong>6. Dirección y junta · Revisar la ejecución y presentar resultados</strong></summary>

[Consulta el informe institucional en PDF](docs/visual/v13/informe.pdf). En el ejemplo, el fondo aplica $9.232.360 y la factura B2B suma $24.192.000. El gasto conjunto estimado es $33.424.360. Los $648 millones desembolsados corresponden al volumen de créditos simulados, no al gasto del aliado.

![Informe de impacto con evolución mensual y alcance estimado](docs/visual/v13/informe.jpg)

![Detalle mensual de ejecución, saldo y costos institucionales](docs/visual/v13/confianza.jpg)

</details>

## Hoja de ruta

Estas son prioridades propuestas para evolucionar desde la demostración hacia una plataforma regional. Cada etapa tiene una pregunta que debe poder responder una institución.

| Etapa propuesta | Pregunta de la institución | Capacidad por construir |
| --- | --- | --- |
| 1. Fondos rotativos · MVP V14 | ¿Qué capital puedo volver a prestar hoy? | Ya hay separación institucional y conciliación manual. Faltan usuarios individuales, conciliación bancaria automática y controles para operar con recursos reales. |
| 2. Reportes de microfinanzas | ¿Puedo explicar cada cifra del cierre mensual? | La V14 entrega indicadores y cortes por fondo. Quedan pendientes la consolidación entre fondos, las pérdidas realizadas y un historial comparable entre períodos. |
| 3. Finanzas de mipymes | ¿Cómo evoluciona el negocio que recibe el crédito? | Con autorización, registrar ventas, costos, flujo de caja, deuda y destino del crédito. Separar la información del hogar y del negocio. Distinguir empresas únicas de créditos repetidos. |
| 4. Inversionistas privados | ¿Qué puedo compartir con un aportante y cómo rindo cuentas? | Invitar por programa, limitar el acceso, presentar riesgos y escenarios, distinguir el compromiso del dinero recibido y generar estados de cuenta. Validar la estructura de cada país antes de habilitar operaciones reales. |
| 5. Expansión en Latinoamérica | ¿Cómo comparar programas de distintos países? | Configurar monedas, calendarios, formatos, idiomas y reglas locales versionadas. Mantener la moneda original y documentar la conversión usada en reportes consolidados. |

**Prueba institucional sugerida para la V14.** Trabajar con una fundación y dos fondos separados. Reproducir un cierre mensual con datos de prueba, registrar una recuperación parcial, corregir un pago y volver a colocar capital. El piloto tendría que demostrar que cada saldo se explica con sus movimientos y que los permisos impiden consultar datos de otra organización.

## Qué versión abrir

| Entorno | Para qué sirve | Acceso y datos |
| --- | --- | --- |
| [V14 · Fondos](docs/visual/v14/README.md) | Probar operaciones, cartera, aprobaciones e informes | Servidor local SQLite con clave por perfil, o HTML autónomo de demostración con almacenamiento del navegador. |
| [V13 · ui-next](ui-next/README.md) | Demostrar la experiencia del vecino y los paneles de gestión, inversión y alianzas | HTML autónomos con datos ficticios. Los perfiles son simulados y la sesión se guarda en el navegador. |
| [Demo original](docs/product/guia-demo.md) | Recorrer la solicitud, la votación, el desembolso y los pagos del MVP | Servidor local en `/`. Las reglas se ejecutan en el navegador. |
| [Piloto web](docs/technical/piloto-web.md) | Probar invitaciones, solicitudes ficticias y comentarios con una cohorte de hasta diez participantes | Ruta `/piloto` en el entorno configurado. Utiliza correo verificado, sesiones de servidor y PostgreSQL. |

**Usa datos ficticios en las demos.** Los selectores de perfil permiten representar distintos roles sin autenticar al usuario. Ningún recorrido mueve dinero. Las cotizaciones, los planes comerciales y las proyecciones son ejemplos editables. El portal institucional no crea contratos ni conecta cuentas de terceros.

## Inicio rápido

### V14 y servidor de fondos

Desde la raíz con Node.js 24 ejecuta

```sh
cd ui-next
npm ci
npm run build:funds
npm run fondos
```

Abre [el panel de fondos](http://127.0.0.1:8140/). La terminal muestra claves de prueba por organización y perfil que se renuevan en cada arranque. Para probar la doble aprobación, usa dos pestañas con Administración y Dirección de la misma entidad. La base SQLite se guarda en la carpeta local de ejecución. Quien controla la terminal puede representar todos los perfiles.

Para una visita rápida abre `ui-next/dist/Fondos.html` tras compilar. En ese archivo los roles son simulados y los registros se guardan localmente sin sincronización con el servidor. Sigue el [ejercicio de cierre](docs/visual/v14/README.md) con los importes del ejemplo.

### V13 y portal de aliados

Usa Node.js 24 y npm para el conjunto completo, incluido el servidor de fondos. Desde la raíz del repositorio ejecuta

```sh
cd ui-next
npm ci
npm run build
```

Abre **`ui-next/dist/Aliados.html`** en Chrome para la demostración institucional. Los archivos de la tabla se generan durante la compilación. Una vez compilados, puedes abrirlos sin conexión.

| Archivo dentro de `ui-next/dist/` | Punto de entrada |
| --- | --- |
| `Fondos.html` | Fondos rotativos V14 en modo autónomo |
| `index.html` | Aplicación del vecino y del círculo |
| `Operaciones.html` | Centro de administración |
| `Inversionistas.html` | Comparación de deuda y participación |
| `Mixta.html` | Financiación mixta y pruebas de resistencia |
| `Aliados.html` | Portal institucional y diseñador de programas |
| `Marca-Entrevecinos.html` y `Modelo-Entrevecinos.html` | Guía visual y herramienta de análisis económico |

Para desarrollar, ejecuta `npm run dev` en `ui-next` y abre la URL que indique Vite. Para entrar al portal desde la app, usa el perfil de Diana y sigue **Actividad → Centro de operaciones → Portal de aliados**. Abre los paneles dentro de una misma sesión si quieres conservar los cambios durante la presentación. Los HTML abiertos por separado pueden tener sesiones independientes.

### Demo original y piloto

Desde la raíz, en otra terminal, ejecuta

```sh
npm ci
npm start
```

Abre [la demo local](http://127.0.0.1:8000/) y elige **Simular un préstamo**. Para saltar al último voto, entra en **Controles de demo → Iniciar demo**. Puedes cambiar el puerto con `node serve.mjs 8001`. Este servidor entrega la interfaz de [frontend/](frontend/). La compilación de la V13 se realiza por separado.

El piloto requiere la [configuración de la cohorte, la base de datos y el correo](docs/technical/piloto-web.md). Una persona invitada abre `/piloto`, verifica su correo con el código recibido, acepta el aviso y registra su nombre visible. Puede crear un círculo, invitar a otra cuenta registrada, responder invitaciones desde la aplicación y valorar la experiencia. El equipo administra la cohorte según la guía del piloto.

## Guía por perfil

### Vecino que solicita crédito

1. En `index.html`, entra como Diana y abre **Simular mi préstamo**. Selecciona el destino, el monto, el plazo y el motivo. Revisa las cuotas y el costo antes de compartir la solicitud.
2. Reúne los respaldos. Cambia al perfil de Luz para confirmar su invitación y vuelve a Diana para enviar la solicitud al círculo.
3. Después de los cinco votos favorables del ejemplo, vuelve a Diana para simular el desembolso. En **Mi crédito**, registra una cuota y abre el comprobante. **Cuota pendiente y ayuda** permite ensayar una solicitud privada de apoyo sin enviar mensajes ni modificar el calendario.
4. Explora **Progreso** para crear metas y ver las etapas del jardín financiero. Sus recuerdos no alteran las decisiones de crédito. Para repetir el recorrido usa **Actividad → Reiniciar demo**.

### Invitado, integrante del círculo o votante

Desde **Crear círculo de confianza**, personaliza la portada y el mensaje de cada invitación. Selecciona un retrato para aceptar o declinar desde el perfil invitado. En la solicitud de ejemplo, cambia entre Ana, Camilo, Elena, José y Luz para revisar y votar. Prueba también una respuesta negativa para explorar el acompañamiento.

En **Vida del círculo** puedes consultar avisos y reconocimientos. En **Proyectos**, prueba como Ana, propone una iniciativa y compara el saldo colectivo antes y después del giro simulado. Los permisos del proyecto de ejemplo son independientes de las invitaciones al nuevo círculo.

### Administrador u operador

Abre `Operaciones.html`. En **Cartera** busca por código o barrio, abre un registro y marca seguimiento o confirma un pago simulado. Revisa el efecto sobre la caja en **Liquidez** y explora la mora en **Riesgo**. **Rentabilidad** e **Impacto social** muestran indicadores del escenario.

En **Proyección** modifica demanda, pérdidas, costos y fondeo a 36 meses. En **Financiación mixta** o `Mixta.html`, configura la reserva de primera pérdida, el presupuesto institucional y las licencias B2B. Usa **Resistencia** para comparar el retiro de apoyos y los cambios de tarifa. La cartera de ejemplo y la proyección de una operación nueva son ejercicios independientes.

### Inversionista

Abre `Inversionistas.html`, ajusta el aporte y compara un préstamo al operador con una participación patrimonial. Revisa el efectivo recibido, el saldo pendiente y el valor patrimonial estimado. Activa o desactiva la financiación mixta y exporta el CSV para revisar los flujos mensuales de ambas modalidades. La valoración patrimonial no equivale a dinero recibido. Los escenarios pueden arrojar pérdidas.

### Aliado institucional

En `Aliados.html` elige fundación, empresa, fondo de empleados, caja de compensación, cooperativa o entidad territorial. Para presentar el ejemplo inicial, conserva **Fundación Raíces** y recorre las siete secciones.

| Sección | Acción y resultado |
| --- | --- |
| Inicio | Revisa la marca compartida, el programa, el capital proyectado y el costo por persona. |
| Territorios | Filtra por municipio y población. El mapa esquemático representa solicitudes ficticias agregadas en seis sectores del Valle de Aburrá. |
| Programa | Edita los nombres, el territorio, la duración y el presupuesto. Elige primera pérdida o apoyo por desembolso. |
| Impacto | Compara el gasto y la exposición sin cubrir bajo la misma demanda. |
| Planes | Selecciona Semilla, Comunidad o Territorio. Ajusta la suscripción mensual y el valor por crédito para revisar la factura y el margen directo. |
| Informe | Selecciona un mes para ver la ejecución y la huella acumulada. Exporta el CSV o usa **Imprimir / PDF** para guardar el informe. |
| Confianza | Comprueba los movimientos mensuales, las responsabilidades y los supuestos. Usa **Restablecer demo** para recuperar el ejemplo. |

**Cómo leer el informe.** El costo del aliado suma el fondo aplicado y la factura B2B. El saldo reservado sin ejecutar queda fuera del gasto. La tarifa variable se cobra al aliado por crédito desembolsado. El simulador supone un crédito por persona y demanda mensual constante. Las personas estimadas no son identidades verificadas ni una medición causal de impacto. El portal modela un programa y un cliente a la vez.

## Stack tecnológico

| Capa | Tecnologías y función |
| --- | --- |
| Entorno y dependencias | Node.js, npm y archivos de bloqueo independientes para la [raíz](package.json) y [ui-next](ui-next/package.json). JavaScript en módulos ES y scripts de compilación en ESM y CommonJS. |
| Interfaz V13 | React 19 y React DOM para componentes, estado y navegación por vistas. TypeScript 7 con TSX en modo estricto y módulos JavaScript para cálculos. |
| Estilos y accesibilidad | Tailwind CSS 4 con `@tailwindcss/vite`, CSS propio, variables de diseño, Grid y Flexbox. Superficies translúcidas, foco visible, preferencias de movimiento reducido y estilos de impresión. |
| Identidad e interacción | Fontsource Variable integra Manrope y Fraunces. Lucide React aporta iconos. Motion para React, animaciones CSS y SVG dan movimiento a transiciones, ilustraciones, mapas y gráficos. [Figma y sistema de diseño](design-system/README.md) documentan los fundamentos visuales. |
| Compilación | TypeScript comprueba tipos con `tsc --noEmit`. Vite 8 y `vite-plugin-singlefile` empaquetan la aplicación. [entradas.mjs](ui-next/entradas.mjs), [brand.cjs](ui-next/brand.cjs) y [modelo.mjs](ui-next/modelo.mjs) generan las vistas y materiales complementarios. |
| Demo original | HTML, CSS y JavaScript modular en [frontend/](frontend/). El servidor HTTP de Node.js usa [serve.mjs](serve.mjs) y [backend/server.mjs](backend/server.mjs). |
| Reglas y simulación | [backend/domain/](backend/domain/) contiene reglas compartidas de crédito, pagos y comunidad. [proyeccion.mjs](ui-next/proyeccion.mjs), [mixta.mjs](ui-next/mixta.mjs) y [convenios.mjs](ui-next/convenios.mjs) calculan los flujos, coberturas y facturas. |
| Estado y exportación | `sessionStorage` mantiene los escenarios locales por pestaña. Las API del navegador generan archivos CSV y la impresión permite guardar PDF. |
| Gestión de fondos V14 | [Servidor Node.js](backend/fondos-server.mjs), SQLite local mediante `node:sqlite`, [reglas de fondos](backend/domain/fondos.mjs), React con JSX y Vite. [Exportación Excel](ui-next/fondos-xlsx.mjs) en Open XML con fflate. |
| Servicios del piloto | [backend/pilot.mjs](backend/pilot.mjs) atiende `/api/pilot/`. Supabase Auth y SMTP gestionan códigos por correo. PostgreSQL, SQL y el cliente `pg` almacenan los datos del piloto. Node.js aporta las utilidades criptográficas de sesión. |
| Pruebas y mantenimiento | `node:test`, `node:assert` y navegadores Chromium para la raíz. Playwright Core con Chrome para las vistas de `ui-next`, APCA mediante `apca-w3` para contrastes seleccionados y Prettier para formato. |
| Integración y despliegue | Git, GitHub y [GitHub Actions](.github/workflows/ci.yml). El [Dockerfile](Dockerfile) usa Node 24 sobre Debian. [Render](render.yaml) configura el servicio de pruebas con revisión de salud en `/healthz`. Ambos apuntan a la demo original y el piloto. La V13 se distribuye por separado como HTML estático. |

**Alcance financiero.** Ambos simuladores usan el motor V10 y el catálogo de demostración de diciembre de 2026. La fecha de Colombia determina la vigencia. Si falta la referencia o no se puede clasificar el destino, la cotización queda bloqueada. La aplicación no descarga tasas en línea. Consulta los [supuestos, límites y fórmulas](ui-next/README.md) antes de interpretar los resultados.

## Pruebas

Ejecuta cada comando en la carpeta indicada después de instalar sus dependencias con `npm ci`.

| Carpeta | Comando | Cobertura |
| --- | --- | --- |
| Raíz | `npm test` | Reglas de dominio y servidor con el ejecutor de Node.js. |
| Raíz | `npm run test:e2e` | Recorridos de la demo original. Usa Chrome, Edge o Chromium. Define `BROWSER_PATH` si la instalación está fuera de las rutas habituales. |
| Raíz | `npm run test:pilot` | Piloto con navegador y base PostgreSQL de pruebas mediante `PILOT_TEST_DATABASE_URL`. Consulta la [guía del piloto](docs/technical/piloto-web.md). |
| `ui-next` | `npm test` | Compilación y pruebas de interfaz, escenarios financieros, exportaciones, navegación, transiciones y contraste. Requiere Chrome instalado. |
| `ui-next` | `npm run test:funds` | Después de compilar, prueba permisos, concurrencia y persistencia con SQLite y el recorrido en Chrome. |
| `ui-next` | `node aliados-check.mjs` | Después de compilar, comprueba el portal sin conexión, cinco anchos de pantalla y los archivos de informe. |

El flujo actual de GitHub Actions ejecuta las tres suites de la raíz con Node 24 y PostgreSQL 16. La suite de `ui-next` se ejecuta por separado.

## Documentación

- [Guía funcional y técnica de la V13](ui-next/README.md) y [guía de la demo original](docs/product/guia-demo.md).
- [Producto y alcance](docs/product/README.md), [arquitectura y verificación](docs/technical/README.md) y [traspaso del prototipo](docs/technical/traspaso-prototipo.md).
- [Entorno HTTPS de pruebas](docs/technical/adr/004-entorno-web-de-pruebas.md), [preparación del piloto](docs/technical/piloto-web.md) e [historias y planes BMAD](_bmad-output/).

## Pull requests

Cuando un PR depende de otro abierto, apunta a la rama de su predecesor para aislar los cambios. Para la pila #1–#12, empieza por #1 y sigue el orden de dependencias. Consulta la [guía de revisión e integración](docs/technical/contribucion.md).
