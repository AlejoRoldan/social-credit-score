# Validación del ingreso institucional

[Propuesta para revisión (PDF)](sostenibilidad-institucional.pdf) · [Diagnóstico original del préstamo](viabilidad-36-meses.md)

**Decisión propuesta.** Probar el precio de Comunidad con una institución durante 90 días. Mantener separadas la validación de una primera venta y la decisión de ampliar la cartera. Los importes son simulaciones en COP. No se han acreditado contratos, recaudos ni renovación.

## De la licencia a la factura

El [portal de aliados](../../ui-next/convenios.mjs) contempla una tarifa base y una variable por desembolso. La comparación anterior a 36 meses solo incluía la base. El nuevo ejercicio excluye préstamo, fondos de primera pérdida y subsidios. Parte de $300 millones propios y exige que el desembolso se atribuya a una sola institución. La tarifa variable no se cobra al vecino.

| Plan | Base por mes | Uso por crédito | Factura mensual con 100 créditos | Instituciones para 500 créditos en total¹ |
|---|---:|---:|---:|---:|
| Semilla | $890.000 | $2.200 | $1.110.000 | 22 |
| Comunidad | $1.800.000 | $1.200 | $1.920.000 | 6 |
| Territorio | $3.900.000 | $600 | $3.960.000 | 3 |

¹ Mes típico del primer año con ciclos completos. Semilla supera el tope modelado de 13 instituciones. La comparación mantiene los mismos costos de atención en los tres planes. Antes de ofrecer Territorio hay que costear la integración API y los informes a medida.

**Contraste comercial.** [Linix Basic](https://www.linix.com.co/planes/) publica $2,8 millones al mes con límites por asociados y activos. [LeanCore](https://www.leancore.co/blog/cuanto-cuesta-un-core-de-credito/) publica entre $600 y $1.500 por emisión más administración y un mínimo mensual de USD 1.500 más IVA. Tienen alcances y unidades de facturación diferentes. Son referencias de estructura de precios. La disposición a pagar por Entrevecinos requiere evidencia propia.

## Reproducción de los umbrales

El [cálculo](../../ui-next/equilibrio.mjs) toma los intereses de las cinco cuotas de V10, con capital de $300.000 y mezcla 60 % personal y 40 % urbana. Con pérdida del 1,5 % por ciclo se obtiene lo siguiente.

- Interés esperado cobrado = ($3.730 × 60 % + $5.850 × 40 %) × 98,5 % = $4.509,33.
- Déficit directo = $4.500 de principal perdido + $4.000 de operación − $4.509,33 = $3.990,67.
- Ingreso institucional neto de costos de servicio y activación requerido por crédito = $3.990,67 + $6.000.000 / 500 = $15.990,67.
- Aporte mensual de una licencia Comunidad después de atender al aliado = $1.800.000 − $480.000 − $1.000.000 / 12 = $1.236.666,67.
- Saldo mensual a 500 créditos = instituciones × aporte de licencia − $6.000.000 − 500 × ($3.990,67 − $1.200). Con seis se obtienen $24.665 antes de provisión. Al mismo volumen, perder un contrato deja −$1.212.002.

El modelo a 36 meses usa las fechas de recaudo, paga el alta de contado y aplica la provisión anual del 25 % sobre resultados positivos. El piso de licencia mantiene el uso ofertado, exige satisfacer el 100 % de la demanda, reserva mensual del 15 % sobre cartera y resultado acumulado no negativo. El cálculo se repite al peso. Los créditos aún abiertos al corte explican parte de la diferencia frente al margen por ciclo completo.

| Hipótesis con 500 solicitudes iniciales y crecimiento mensual del 1 % | Resultado a 36 meses |
|---|---:|
| Tres instituciones iniciales y alta trimestral hasta 13, solo licencia | +$56.159.459 |
| Mismas instituciones, licencia y uso Comunidad | +$77.444.159 |
| Tres iniciales y alta cada cuatro meses, descuento del 10 % sobre la licencia y pérdida del 2 % | −$38.341.566 |
| Mismo estrés, cuatro iniciales | −$2.654.455 |
| Mismo estrés, cinco iniciales | +$30.545.545 |
| Mismo estrés, cinco iniciales sin altas | −$107.623.788 |
| Mismo estrés, ocho iniciales sin altas | +$9.372.159 |

La proyección favorable factura 303 mensualidades más 21.536 usos. De los $571.243.200 facturados quedan $412.803.200 tras servicio y activación. Si los contratos dejan de facturar después del mes 12 y continúa la operación, el resultado cae a −$220.442.145. El modelo supone cobro inmediato y completo mientras haya contrato. Al crecer de 3 a 13 instituciones, el promedio mensual baja de unos 167 a 55 créditos por institución entre los meses 1 y 36. Confirmar que el menor volumen por aliado permite retener el precio.

## Ficha de campo por institución

Completar una ficha por prospecto. Conservar las evidencias comerciales en el repositorio privado autorizado, sin datos personales de solicitantes. Un ingreso pendiente de confirmación queda fuera del presupuesto comprometido.

| Dato por obtener | Evidencia o medida | Estado inicial |
|---|---|---|
| Necesidad, solución actual y gasto actual | Entrevista con responsable del presupuesto y rango aprobado | Pendiente |
| Volumen y reglas de cobro | Créditos únicos atribuibles al mes, mínimo de uso, cancelaciones y exclusiones | Pendiente |
| Tarifa aceptada y alcance | Cotización con base y uso separados, impuestos, duración y renovación | Pendiente |
| Costo real de prestar el servicio | Horas y costos de alta, integraciones, informes y soporte | Pendiente |
| Pago | Conciliación de factura, recaudo efectivo, fecha y días de atraso | Pendiente |
| Riesgo y operación | Interés recaudado, pérdida de principal y costo operativo por ciclo completo | Pendiente |
| Continuidad | Renovación o decisión escrita del comprador y razones | Pendiente |

1. **Días 1 a 15.** Entrevistar a una fundación, un fondo de empleados y una cooperativa. Preguntar qué problema compran, cómo lo resuelven, cuánto cuesta hoy y quién autoriza.
2. **Días 16 a 45.** Proponer una prueba acotada. Mostrar los ejemplos con 50, 100 y 180 créditos por mes, equivalentes a $1.860.000, $1.920.000 y $2.016.000 en Comunidad. Registrar contrapropuestas y rechazos. Acordar qué se factura en un piloto sin créditos reales.
3. **Días 46 a 90.** Verificar al menos una aceptación pagada y el costo observado. Sin evidencia de pago, mantener el precio como hipótesis. Para ampliar, volver a calcular la reserva y el resultado bajo estrés con el alcance, tarifas, volumen y altas documentados. No asumir renovaciones ni nuevos contratos para cubrir un déficit ya comprometido.

## Cómo verificar

Abrir **Inversionistas → ¿Cuánto deben aportar las instituciones?**. La sección es independiente del aporte y del CSV general. Cambiar el plan, los contratos, el ritmo de altas, el estrés y la factura. Desde la raíz del proyecto se pueden ejecutar las pruebas y recalcular la propuesta.

```sh
node --test ui-next/equilibrio.test.mjs
node --input-type=module -e "import { institutional } from './ui-next/equilibrio.mjs'; console.log(institutional({clients:5,stress:true}))"
```
