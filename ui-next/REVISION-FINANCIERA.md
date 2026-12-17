# Entrevecinos · Revisión de crédito y expansión
17 de diciembre de 2026 · Estudio de escenarios en pesos colombianos. No es una oferta ni un concepto de cumplimiento.

## Actualización de V10

Los datos de la V9 que siguen son una línea base histórica. El nuevo simulador implementa las hipótesis de 24 % y 40 % EA y separa los costos del operador. Consulta [los controles y las limitaciones de la V10](README.md). El piloto anterior permanece independiente.

## Decisión para revisión de la V9

Mantener la V9 como demo. No habilitar dinero real con el 10 % fijo. El operador sería acreedor y asumiría los costos operativos. Antes de usar aportes de terceros, validar el vehículo de inversión, titularidad del dinero y restricciones de captación con asesoría colombiana. No utilizar recursos de los vecinos para fondear desembolsos sin ese análisis. Véase la [orientación de la SFC sobre captación](https://www.superfinanciera.gov.co/publicaciones/10115317/que-es-la-captacion-ilegal-de-dineros/).

## Qué fallaba en la V9

En backend/domain/demo-state.mjs, loanDetails suma 10 % del principal y checkCost compara el interés simple dividido por monto y semanas con 2 % semanal. Ese promedio ignora la amortización y no prueba el cumplimiento. finance-state.mjs y los recorridos del piloto deben revisarse conjuntamente antes de sustituir la regla. Los avisos en la V9 no son controles de servidor.

Para $300.000 netos al inicio, cuotas vencidas cada 7 días y año de 365 días, se iguala el desembolso a la suma de pagos descontados por (1 + EA) elevado a días/365. La estimación varía con las fechas y los cargos. Los tres plazos exceden incluso la mayor referencia de la tabla de la SFC de diciembre.

| Semanas | Cuota demo | EA implícita | Cuota al 24 % EA ilustrativo | Costo total propuesto |
| --- | ---: | ---: | ---: | ---: |
| 4 | $82.500 | 644,25 % | $75.776 | $3.104 |
| 5 | $66.000 | 433,61 % | $60.746 | $3.730 |
| 8 | $41.250 | 205,99 % | $38.200 | $5.600 |

## Clasificar antes de cotizar

Del 1 al 31 de diciembre de 2026, la [SFC, Resolución 1908 y tabla de referencias](https://www.superfinanciera.gov.co/publicaciones/10116342/superfinanciera-certifica-el-interes-bancario-corriente/) publica 29,27 % EA de usura para consumo y ordinario y 91,91 % para popular productivo urbano. Son referencias fechadas. No extrapolarlas a otras vigencias ni confundirlas con una tarifa sugerida.

- Confirmar acreedor, vigilancia aplicable, solicitante, destino verificable, monto, ubicación de la actividad y fecha. Para consumo personal se ilustra consumo y ordinario. No inferir consumo de bajo monto solo por el valor.
- En negocios se modela exclusivamente el supuesto de actividad económica urbana hasta seis SMLMV al aprobar. Documentar la evidencia y revisar las demás condiciones del [Decreto 455 de 2023](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=205884) y el texto consolidado vigente. Remitir casos rurales, mixtos o inciertos a revisión. No seleccionar según la tasa más alta.
- Por el [artículo 68 de la Ley 45 de 1990 explicado por la SFC](https://www.superfinanciera.gov.co/publicaciones/16043/normativanormativa-generalboletin-juridico-superintendencia-financieraboletin-juridico-no-interes-bancario-corriente-certificacion-creditos-honorarios-y-comisiones-captacion-masiva-y-habitual-16043/), cambiar la etiqueta de la remuneración del préstamo no la excluye del interés. Cuando rige el artículo 45 de la Ley 1480, el [artículo 7 de la Ley 2439 de 2024](https://normograma.superservicios.gov.co/NORMOGRAMA/compilacion/docs/ley_2439_2024.htm) incluye cargos por uso tecnológico y exige discriminar los directamente asociados al crédito. Evaluar alternativas físicas cuando proceda. Exigir sustento de independencia, información, obligación del usuario y revisión jurídica antes de excluir cualquier servicio. En el escenario inicial todos los costos internos quedan a cargo del operador.
- Antes de operar, implementar en servidor un registro versionado de modalidad, vigencia, resolución y topes. Recalcular con fechas reales, desembolso neto, cargos iniciales y periódicos, redondeos, mora y cambios de vigencia según corresponda. Bloquear cotización y desembolso ante datos faltantes, límites excedidos o clasificación sin validar. Probar pagos anticipados y cambios de mes. Entregar desglose, tasa EA, tabla de amortización y total. Validar con abogado y responsable financiero antes de producción.

## Economía por crédito

Abrir dist/Modelo-Entrevecinos.html después de npm run build. Todas las cifras de negocio son hipótesis propias para probar sensibilidad, sin cotizaciones ni datos históricos. Escenario central de 500 créditos al mes, 60 % consumo al 24 % EA y 40 % popular productivo urbano al 40 % EA. Igual monto de $300.000 a cinco semanas. No se cargan servicios adicionales. Cuotas redondeadas al peso inferior y tasa recalculada.

| Concepto | COP por crédito promedio |
| --- | ---: |
| Ingresos por interés | 4.578 |
| Tecnología | −400 |
| Identidad y validación | −800 |
| Desembolso | −500 |
| Recaudo de cinco cuotas | −1.000 |
| Atención y cobranza | −800 |
| Adquisición | −500 |
| Pérdida neta esperada de 1,5 % por ciclo | −4.500 |
| Costo de capital de 12 % EA sobre saldos | −1.965 |
| Margen antes de estructura | **−5.887** |

Presupuesto fijo tentativo de $6 millones al mes, por ejemplo $4 millones en equipo, $1 millón en cumplimiento y administración y $1 millón en infraestructura fija. Separar horas variables de soporte para evitar duplicidades. Resultado económico mensual estimado de −$8.943.405. La cartera media más 15 % de liquidez ronda $119,5 millones. Agregar caja para pérdidas, retrasos, gastos de arranque e impuestos. El modelo supone originación uniforme, intereses completos, sin estacionalidad ni saltos de estructura. Ajustar la estructura al crecer.

## Decidir cuándo ampliar

1. Medir 50 casos con datos ficticios y cotizaciones de proveedores. Tras validación jurídica y de capital, hacer un piloto limitado, comparar recuperación efectiva y costos por destino durante al menos dos ciclos completos. Registrar tiempos de soporte, operaciones fallidas, mora, recuperaciones y reclamos.
2. Simular 200 y 500 créditos al mes. No expandir si el margen por segmento es negativo sin apoyo contratado o si el deterioro de un punto porcentual de pérdida vuelve inviable la caja. Con 500 operaciones harían falta $17.887 externos por crédito para cubrir también la estructura. Validar cualquier alianza por separado, sin recobro al deudor.
3. Un aliado hipotético de $12.000 por crédito deja $6.113 de margen y exige 982 créditos al mes y unos $234,7 millones de cartera más colchón. A 1.000 operaciones, un punto adicional de pérdida reduce el resultado mensual en $3 millones. No comprometer volumen para compensar pérdidas.
4. Escenario eficiente sin apoyo, $400.000 a ocho semanas, fondeo al 8 % EA, pérdida de 0,5 % y operación de $1.680. Requiere 2.126 créditos al mes y cerca de $1.019 millones de cartera más colchón. Son supuestos exigentes, no metas comerciales. No aumentar deuda o plazo para lograr rentabilidad. Comprobar capacidad de pago, costos de personal por escala y capital antes de abrir otra zona.

El punto de equilibrio es el entero superior de costos fijos sobre margen unitario positivo. Con margen negativo, el volumen aumenta la pérdida. El capital es la suma de saldos semanales por préstamo multiplicada por desembolsos semanales y por uno más el colchón. No representa una línea de financiación garantizada.
