# Entrevecinos

**Fondos rotativos, microfinanzas y financiamiento de mipymes en América Latina (LATAM)**

Nuestra meta es que Entrevecinos sea la herramienta digital preferida de las **fundaciones, entidades financieras, cooperativas y programas sociales** que administran crédito rotativo en Latinoamérica. Queremos que cada institución pueda saber cuánto capital puede volver a prestar, invitar a inversionistas privados y explicar a su junta cómo se usan los recursos y a quiénes llegan.

[Visión LATAM](#visión-latam) · [Recorrido visual](#recorrido-visual) · [Guía por perfil](#guía-por-perfil) · [Stack tecnológico](#stack-tecnológico) · [Ejecutar la demo](#arranque-local)

[![Entrevecinos V14. Fondos rotativos, capital disponible, cartera y movimientos de Fundación Raíces](docs/visual/v14/fondos.png)](docs/visual/v14/fondos.png)

*Vista del MVP V14 con datos de prueba. De $52 millones en caja, el fondo reserva $4 millones y dispone de $48 millones para nuevas colocaciones.*

**Qué se puede probar hoy**

| Versión | Qué incluye | Dónde empezar |
| --- | --- | --- |
| Demo en esta rama | Solicitud, respaldos, votación, desembolso y pagos ficticios en Medellín | [Arranque local](#arranque-local) y [guía de la demo](docs/product/guia-demo.md) |
| V13 · Portal de aliados | Diseño de programas, financiación mixta y proyecciones de impacto | [PR #24](https://github.com/AlejoRoldan/social-credit-score/pull/24) · [Código y guía de V13](https://github.com/AlejoRoldan/social-credit-score/blob/61a22eef0c6b3a349c501679d25a2947aa9d631f/ui-next/README.md) |
| V14 · Fondos rotativos | MVP local con instituciones separadas, créditos sin interés, conciliación, segunda aprobación y cierre mensual | [Guía de la V14](docs/visual/v14/README.md) · [Vista móvil](docs/visual/v14/movil.png) |

Esta actualización de portada incorpora la documentación y los ejemplos visuales. Las aplicaciones V13 y V14 se desarrollan por separado. Las cifras son simuladas en pesos colombianos (COP). La captación de recursos, las invitaciones reales a inversionistas y la operación multinacional siguen fuera del alcance de la demo.

### PDF y Excel de ejemplo

| Documento | Qué puedes revisar |
| --- | --- |
| [Guía visual · PDF de seis páginas](docs/visual/v13/guia.pdf) | Recorrido por los módulos de comunidad, operación, financiación y alianzas. |
| [Informe de impacto · PDF](docs/visual/v13/informe.pdf) | Ejecución de un programa, costo del servicio y alcance estimado. |
| [Informe para junta · PDF](docs/visual/v14/informe.pdf) | Caja, cartera, reservas e indicadores del fondo al corte. |
| [Libro del fondo · Excel](docs/visual/v14/fondo.xlsx) | Resumen, indicadores y detalle de los movimientos para comprobar los saldos. |
| [Comprobante de cuota · PDF](docs/visual/v13/comprobante.pdf) | Abono a capital, interés y saldo pendiente en el simulador V13. |

## Visión LATAM

La primera experiencia se diseñó para Medellín, Colombia. La expansión regional plantea cuatro necesidades que una organización debería poder resolver desde la misma plataforma.

| Necesidad | Objetivo regional |
| --- | --- |
| Administrar fondos rotativos | Separar los recursos de cada institución, programa y aportante. Seguir cada peso desde el desembolso hasta su recuperación y nueva colocación. |
| Invitar a inversionistas privados | Dar acceso por invitación, compartir escenarios de riesgo y distinguir compromisos, aportes recibidos y distribuciones. Validar el modelo en cada jurisdicción antes de operar. |
| Reportar microfinanzas | Comparar cartera, morosidad, recuperación, rotación y alcance entre fondos y períodos con definiciones comunes y movimientos verificables. |
| Acompañar a las mipymes | Registrar, con autorización, ventas, costos, flujo de caja y deuda de micro, pequeñas y medianas empresas. Distinguir negocios únicos de créditos repetidos. |

Para comparar países habrá que conservar la moneda original, documentar la conversión de cada reporte y adaptar calendarios, idioma y reglas de crédito al contexto local.

[![Portal de aliados de Entrevecinos. Programa Emprendedoras del valle en Manrique, Medellín](docs/visual/v13/portal.jpg)](docs/visual/v13/portal.jpg)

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

## Guía por perfil

Los siguientes recorridos corresponden a la [V13](https://github.com/AlejoRoldan/social-credit-score/blob/61a22eef0c6b3a349c501679d25a2947aa9d631f/ui-next/README.md). Para los roles de Tesorería, Dirección y Auditoría del MVP V14 consulta la [guía de permisos y cierre](docs/visual/v14/README.md).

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

La demo de esta rama usa HTML, CSS, JavaScript modular y Node.js. El cuadro también documenta las tecnologías del piloto y las versiones en desarrollo. Los enlaces del piloto y la V13 apuntan a una revisión fija de su código.

| Capa | Tecnologías y función |
| --- | --- |
| Entorno y dependencias | Node.js, npm y archivos de bloqueo independientes para la [raíz](https://github.com/AlejoRoldan/social-credit-score/blob/61a22eef0c6b3a349c501679d25a2947aa9d631f/package.json) y [ui-next](https://github.com/AlejoRoldan/social-credit-score/blob/61a22eef0c6b3a349c501679d25a2947aa9d631f/ui-next/package.json). JavaScript en módulos ES y scripts de compilación en ESM y CommonJS. |
| Interfaz V13 | React 19 y React DOM para componentes, estado y navegación por vistas. TypeScript 7 con TSX en modo estricto y módulos JavaScript para cálculos. |
| Estilos y accesibilidad | Tailwind CSS 4 con `@tailwindcss/vite`, CSS propio, variables de diseño, Grid y Flexbox. Superficies translúcidas, foco visible, preferencias de movimiento reducido y estilos de impresión. |
| Identidad e interacción | Fontsource Variable integra Manrope y Fraunces. Lucide React aporta iconos. Motion para React, animaciones CSS y SVG dan movimiento a transiciones, ilustraciones, mapas y gráficos. [Figma y sistema de diseño](design-system/README.md) documentan los fundamentos visuales. |
| Compilación | TypeScript comprueba tipos con `tsc --noEmit`. Vite 8 y `vite-plugin-singlefile` empaquetan la aplicación. [entradas.mjs](https://github.com/AlejoRoldan/social-credit-score/blob/61a22eef0c6b3a349c501679d25a2947aa9d631f/ui-next/entradas.mjs), [brand.cjs](https://github.com/AlejoRoldan/social-credit-score/blob/61a22eef0c6b3a349c501679d25a2947aa9d631f/ui-next/brand.cjs) y [modelo.mjs](https://github.com/AlejoRoldan/social-credit-score/blob/61a22eef0c6b3a349c501679d25a2947aa9d631f/ui-next/modelo.mjs) generan las vistas y materiales complementarios. |
| Demo original | HTML, CSS y JavaScript modular en [frontend/](frontend/). El servidor HTTP de Node.js usa [serve.mjs](serve.mjs) y [backend/server.mjs](backend/server.mjs). |
| Reglas y simulación | [backend/domain/](backend/domain/) contiene reglas compartidas de crédito, pagos y comunidad. [proyeccion.mjs](https://github.com/AlejoRoldan/social-credit-score/blob/61a22eef0c6b3a349c501679d25a2947aa9d631f/ui-next/proyeccion.mjs), [mixta.mjs](https://github.com/AlejoRoldan/social-credit-score/blob/61a22eef0c6b3a349c501679d25a2947aa9d631f/ui-next/mixta.mjs) y [convenios.mjs](https://github.com/AlejoRoldan/social-credit-score/blob/61a22eef0c6b3a349c501679d25a2947aa9d631f/ui-next/convenios.mjs) calculan los flujos, coberturas y facturas. |
| Estado y exportación | `sessionStorage` mantiene los escenarios locales por pestaña. Las API del navegador generan archivos CSV y la impresión permite guardar PDF. |
| Gestión de fondos V14 | Servidor HTTP Node.js con SQLite local, reglas de aprobación por perfil y React con JSX. Exportación de PDF por impresión y Excel con Open XML y fflate. [Arquitectura y límites](docs/visual/v14/README.md). |
| Servicios del piloto | [backend/pilot.mjs](https://github.com/AlejoRoldan/social-credit-score/blob/61a22eef0c6b3a349c501679d25a2947aa9d631f/backend/pilot.mjs) atiende `/api/pilot/`. Supabase Auth y SMTP gestionan códigos por correo. PostgreSQL, SQL y el cliente `pg` almacenan los datos del piloto. Node.js aporta las utilidades criptográficas de sesión. |
| Pruebas y mantenimiento | `node:test`, `node:assert` y navegadores Chromium para la raíz. Playwright Core con Chrome para las vistas de `ui-next`, APCA mediante `apca-w3` para contrastes seleccionados y Prettier para formato. |
| Integración y despliegue | Git, GitHub y [GitHub Actions](https://github.com/AlejoRoldan/social-credit-score/blob/61a22eef0c6b3a349c501679d25a2947aa9d631f/.github/workflows/ci.yml). El [Dockerfile](https://github.com/AlejoRoldan/social-credit-score/blob/61a22eef0c6b3a349c501679d25a2947aa9d631f/Dockerfile) usa Node 24 sobre Debian. [Render](https://github.com/AlejoRoldan/social-credit-score/blob/61a22eef0c6b3a349c501679d25a2947aa9d631f/render.yaml) configura el servicio de pruebas con revisión de salud en `/healthz`. Ambos apuntan a la demo original y el piloto. La V13 se distribuye por separado como HTML estático. |

**Alcance financiero.** El escenario de crédito de la V13 reutiliza el catálogo de demostración de diciembre de 2026 y un reloj de prueba. No consulta tasas vigentes en línea. Si no puede clasificar el destino, deja la cotización pendiente. Consulta los [supuestos, límites y fórmulas](https://github.com/AlejoRoldan/social-credit-score/blob/61a22eef0c6b3a349c501679d25a2947aa9d631f/ui-next/README.md) antes de interpretar los resultados.

## Arranque local

Para ejecutar la demo original de Medellín usa Node.js 22 o posterior desde la raíz del repositorio.

```sh
node serve.mjs
```

Abre [Entrevecinos](http://127.0.0.1:8000/). **Simular un préstamo** abre el recorrido completo. En **Controles de demo**, elige **Iniciar demo** para saltar al último voto. Tras el desembolso, **Mi crédito** muestra las cuotas, los comprobantes y la ayuda privada. Para elegir otro puerto, ejecuta `node serve.mjs 8001` y abre la dirección impresa en la terminal.

## Estructura

| Carpeta | Contenido |
| --- | --- |
| [frontend/](frontend/) | Pantallas HTML, estilos de la interfaz y controlador de navegación y sesión. |
| [backend/](backend/) | Servidor HTTP local, reglas del dominio del simulador y pruebas de reglas. |
| [design-system/](design-system/README.md) | Tokens CSS y correspondencia de componentes con Figma. |
| [docs/technical/](docs/technical/README.md) | Arquitectura, persistencia, verificación, traspaso y contribución. |
| [docs/product/](docs/product/README.md) | Alcance, guía de la demo, benchmark e implicaciones para Entrevecinos. |
| [e2e/](e2e/) | Escenarios de navegador y soporte de pruebas con Chromium. |
| [_bmad-output/](_bmad-output/) | PRD, iniciativa, épicas y planes de historias en el árbol de BMAD. |

El servidor entrega los archivos de la demo. Las reglas del simulador se ejecutan en el navegador con datos ficticios y guardan el avance en la sesión de la pestaña. Los cambios de perfil representan roles de prueba. El MVP local no incluye autenticación, una base de datos, una API de crédito ni movimientos de dinero.

## Pruebas

```sh
node --test
node --test e2e/flows.mjs
```

La suite E2E arranca su propio servidor y usa Chrome, Edge o Chromium. Define `BROWSER_PATH` si el navegador está instalado fuera de las rutas habituales. La [guía de la demo](docs/product/guia-demo.md) contiene los recorridos manuales por historia.

La configuración y las comprobaciones del entorno HTTPS de la HU 5.1 están en el [ADR 004](docs/technical/adr/004-entorno-web-de-pruebas.md).

La preparación de la cohorte de diez personas y el recorrido `/piloto` están en la [guía del piloto web](docs/technical/piloto-web.md).

Consulta los escenarios verificados y los pendientes de producto en la documentación técnica. [Verificación](docs/technical/README.md#verificación) · [Traspaso](docs/technical/traspaso-prototipo.md)

## Pull requests

Cuando un PR depende de otro abierto, apunta a la rama de su predecesor. Para la pila #1–#12, empieza la revisión por #1 y sigue el orden de dependencias. [Guía de revisión e integración](docs/technical/contribucion.md)
