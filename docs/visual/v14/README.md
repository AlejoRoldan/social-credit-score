# Entrevecinos V14 · Gestión de fondos rotativos

> Esta guía corresponde al paquete de prueba de la V14. La rama principal incluye los documentos y capturas. Los comandos de fondos requieren el código de la V14 o el paquete portátil.

El MVP usa créditos sociales de capital sin intereses, pesos colombianos enteros y fechas de corte mensuales simuladas. Sirve para probar el circuito del capital y las autorizaciones con datos ficticios. No conecta bancos ni recibe dinero. El servidor de fondos es independiente del piloto de la V13 y de las credenciales de Supabase.

## Dos modos para probar

**Demostración autónoma.** Abre `Fondos.html` en Chrome. Cambia de institución y de perfil en los selectores superiores. Los cambios se guardan en el almacenamiento local del navegador si está disponible. Abrir otra copia del archivo puede iniciar otra sesión de datos. En esta modalidad los roles son una simulación y cualquier persona con acceso al archivo puede elegirlos.

**Servidor local con SQLite.** Usa Node.js 24 y npm. En la carpeta `ui-next` del código fuente ejecuta

```sh
npm ci
npm run build:funds
npm run fondos
```

Si usas el paquete portátil ya compilado, ejecuta `node iniciar.mjs` desde la carpeta descomprimida con Node 24. El paquete portátil incluye la aplicación y el servidor y no requiere instalar dependencias de npm.

Abre [el panel local](http://127.0.0.1:8140/). La terminal muestra las claves aleatorias para cada combinación de institución y perfil. Abre dos pestañas y usa Administración en una y Dirección en la otra, de la misma institución. Pulsa **Actualizar** en la segunda pestaña para ver las solicitudes recientes. Al recargar se pide nuevamente la clave. Detén el proceso con Ctrl+C. Cada arranque renueva las claves y conserva los movimientos.

Para crear una institución de prueba sin cartera previa ejecuta `npm run fondos -- "Fundación Horizonte Sur"` desde ui-next o `node iniciar.mjs "Fundación Horizonte Sur"` en el paquete portátil. Repetir el nombre conserva la institución. En su fondo inicial solicita un aporte en **Tesorería** y pide que se apruebe en **Gobierno**.

La base se llama `.fondos-local/piloto.sqlite` y se guarda en la carpeta desde la que ejecutas el servidor. El archivo HTML y el servidor mantienen datos independientes. El servidor solo escucha en la dirección local. Usa exclusivamente datos ficticios y no compartas la terminal, las claves ni la base.

## Un recorrido de principio a fin

Elige **Fundación Raíces → Emprendedoras del valle** en una copia nueva. Las cifras están en millones de COP. Comercio de barrio debe conservar su saldo durante todo el ejercicio.

| Paso | Caja | Reserva | Disponible | Cartera |
| --- | ---: | ---: | ---: | ---: |
| Apertura del ejemplo al 31 de diciembre de 2026 | 52 | 4 | 48 | 48 |
| Registrar un recaudo de 1 millón en C03 | 53 | 4 | 49 | 47 |
| Solicitar un crédito por 10 millones | 53 | 4 | 49 | 47 |
| Aprobar el desembolso con otro perfil | 43 | 4 | 39 | 57 |
| Conciliar caja y cerrar el mes | 43 | 4 | 39 | 57 |

1. **Fondos y mapa del dinero.** Revisa los dos fondos y selecciona los puntos del diagrama. Los $12 millones ya recuperados forman parte de la caja.
2. **Cartera.** Como Administración, selecciona Recaudo, crédito C03, valor `1000000` y referencia `REC-001`. Comprueba el nuevo saldo. La misma referencia no se acepta otra vez en ese fondo.
3. **Nueva colocación.** En Cartera, selecciona Desembolso, alias `Negocio Verde`, valor `10000000`, seis cuotas y concepto `Compra de equipos`. En Gobierno, Dirección revisa y aprueba. El total desembolsado pasa a $70 millones, los aportes continúan en $100 millones.
4. **Tesorería.** Introduce `43000000` en Conciliación con referencia `EXT-01`. Si el saldo coincide con el extracto de prueba, solicita Cierre mensual. Usa otro perfil autorizado para aprobar. El fondo avanza al 31 de enero de 2027.
5. **Indicadores e informe.** Selecciona el período cerrado para consultar su foto histórica. Usa Imprimir / PDF y Excel. El libro tiene hojas de resumen, indicadores y movimientos acumulados al corte.
6. **Expansión.** Cambia el aporte, crecimiento, pérdida y gasto mensual para explorar doce meses. La proyección no registra movimientos. Presupone demanda inicial mensual del 8 % de los aportes netos actuales, cartera nueva a seis meses y una reserva fija.

## Perfiles del piloto

| Perfil | Funciones |
| --- | --- |
| Dirección y Administración | Solicitar operaciones y resolver las de otro perfil autorizado. |
| Analista | Proponer desembolsos, registrar seguimiento y solicitar reestructuraciones. |
| Asesor de campo | Proponer desembolsos y registrar seguimiento. |
| Tesorería | Recaudar, conciliar, solicitar movimientos de tesorería y cierres. Puede resolver desembolsos y reestructuraciones ajenas. |
| Auditoría | Consultar y exportar dentro de la institución, sin registrar cambios. |
| Inversionista | Consultar agregados por fondo sin identificar beneficiarios. |
| Beneficiario | Consultar únicamente el calendario del crédito C02 de ejemplo en los fondos precargados de su institución. |

El servidor determina la institución y el perfil a partir de la clave. Una actualización con revisión antigua se rechaza. Antes de crear otra solicitud, resuelve la anterior del mismo fondo. Si un movimiento cambia sus saldos o su historial, rechaza la solicitud obsoleta y vuelve a crearla. Solo se registran directamente el recaudo, el seguimiento y el contraste de caja. Las demás acciones requieren una segunda autorización por un perfil diferente.

## Criterios de lectura y límites

- La caja incluye reservas. El capital utilizable se calcula restando la reserva. No se permite consumirla sin liberación autorizada. Los movimientos se registran al último día del período y la bitácora incluye la hora real UTC.
- Los abonos se aplican a las cuotas más antiguas. El reverso solo admite el último recaudo vigente del crédito en el período abierto, sin reestructuración posterior. Deja constancia del movimiento original. La reestructuración redistribuye el capital pendiente desde el siguiente mes.
- PAR30 y PAR90 toman el saldo del crédito cuando la cuota impaga más antigua lleva al menos 30 o 90 días vencida. La recuperación acumulada incluye anticipos. Se cuenta un beneficiario por alias distinto en cada fondo. No se deduplican personas entre instituciones.
- El cierre exige conciliación exacta y ausencia de otras solicitudes del fondo. Las cifras históricas quedan fuera de edición en la interfaz. El informe exporta acumulados, no un estado contable certificado.
- El piloto identifica perfiles y separa datos por institución. Quien controla la terminal tiene acceso a todas las claves. Faltan identidades individuales verificadas, asignación real de beneficiarios, conciliación automática, auditoría externa y controles de producción. No habilita inversión privada ni transacciones bancarias.

## Verificación desde el repositorio

Ejecuta `npm test` en la raíz para comprobar el dominio. Desde `ui-next`, ejecuta `npm run build:funds` y luego `npm run test:funds` con Chrome instalado. Esta prueba utiliza una base temporal, comprueba permisos y concurrencia, reinicia el servidor, prueba los ocho módulos y genera ejemplos de PDF y XLSX en dist. La suite completa se ejecuta con `npm test` desde ui-next.
