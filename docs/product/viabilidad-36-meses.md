# Entrevecinos · Viabilidad del préstamo a 36 meses

**Decisión propuesta para el piloto.** Validar primero los ingresos por licencias y la caja propia disponible. El escenario base consume los $300 millones del operador y deja $12.187.296 de capital pendiente. En la alternativa con crecimiento del 1 % mensual y tres licencias iniciales, pedir $50 millones más financia **cero créditos adicionales** y reduce el resultado a tres años en $14,2 millones.

Cifras en COP redondeadas al peso. Son simulaciones a partir de la [observación de Mauricio en el PR #22](https://github.com/AlejoRoldan/social-credit-score/pull/22#pullrequestreview-6465374842). La caja inicial, los contratos, la demanda y las pérdidas son supuestos que el piloto debe verificar.

## Cómo se forma el faltante

El operador empieza con $300 millones propios y recibe $50 millones prestados. La tasa pactada de referencia es 12 % EA con intereses mensuales equivalentes y devolución del capital en el mes 36. Se desembolsan 19.823 de 38.799 solicitudes. La cartera llega a cero al vencimiento.

| Concepto de los 36 meses | Efecto en COP |
|---|---:|
| Intereses cobrados a los usuarios | +89.388.031 |
| Capital perdido | −89.203.500 |
| Operación de créditos a $4.000 cada uno | −79.292.000 |
| **Margen directo** | **−79.107.469** |
| Costos fijos de $6 millones al mes | −216.000.000 |
| Intereses al inversionista | −17.079.827 |
| Provisión sobre excedentes anuales | 0 |
| **Resultado acumulado del operador** | **−312.187.296** |

Quedan $37.812.704 de los $350 millones iniciales antes de devolver capital. El inversionista recibe ese saldo y todos los intereses, para un total de $54.892.531. Recupera el 75,63 % del principal. Los $12.187.296 impagos se excluyen de los cobros y la **TIR efectiva anual es 3,75 %**. La caja final es cero. El modelo termina en el mes 36.

El interés cobrado supera el capital perdido en apenas $9,31 por crédito. Tras pagar la operación, cada desembolso pierde en promedio $3.991 antes de fijos e intereses al inversionista. Incluso al llevar la pérdida de cartera al 0 % y conservar los otros supuestos, el operador acumula una pérdida de $218.893.750.

## Qué resuelve cada cambio

Los escenarios vuelven a calcular desembolsos, recaudos, pérdidas y provisiones. La caja libre se mide **después de los pagos y de restar el 15 % de la cartera de capital al cierre**. Una caja libre positiva puede provenir de recursos propios aún sin consumir.

| Alternativa con préstamo | Créditos | Deuda pendiente | Resultado del operador | Caja libre al mes 36 |
|---|---:|---:|---:|---:|
| Base sin convenios | 19.823 | 12.187.296 | −312.187.296 | 0 |
| Reducir fijos a $5,5 millones al mes | 20.759 | 0 | −297.922.619 | 7.381 |
| Solo licencias, crecimiento del 4 % | 35.352 | 0 | −252.219 | 4.902.457 |
| Licencias y apoyos, crecimiento del 4 % | 37.151 | 0 | +45.442.905 | 6.564.490 |
| Solo licencias, crecimiento del 1 % | 21.536 | 0 | +41.926.270 | 194.738.565 |

**Recorte de fijos.** Dividir el faltante por 36 sugiere ahorrar $338.536 al mes. Ese ahorro libera caja para colocar más créditos de margen negativo y todavía faltan $2.516.860. A $5,6 millones de fijos aún faltan $755.520. Bajar a $5,5 millones permite pagar el préstamo al 12 % EA, pero deja al operador sin capacidad práctica de continuar.

**Licencias.** El modelo supone tres instituciones desde el primer mes, una alta cada tres meses hasta 13 y cobro completo durante la vigencia de cada contrato. Cada institución paga $1.800.000 mensuales y cuesta $480.000 al mes más $1 millón al activarse. Los 303 meses de servicio facturados entre todas las instituciones aportan $386.960.000 netos. Este ingreso se mantiene incluso con menos créditos, una condición comercial por confirmar.

**Apoyos.** La financiación mixta usa hasta $24 millones de apoyo a desembolsos y $30 millones de cobertura de pérdidas. Se agotan en los meses 10 y 12, respectivamente. El fondo restringido solo compensa pérdidas cuando ocurren. Si las altas pasan de trimestrales a cada cuatro meses, el resultado con apoyos baja a −$3.365.168.

**Crecimiento del 1 %.** La demanda simulada parte de 500 solicitudes mensuales. Se cubren las 21.536 solicitudes, se pierde $37.382.757 en el año 1 y se ganan $18.360.097 y $60.948.929 en los años 2 y 3. El acumulado pasa a positivo en el mes 28. Esto supone menor demanda. Para atender una demanda mayor habría que evaluar por separado el alcance social y los criterios de asignación.

## Cuándo se justificaría el préstamo

Con los mismos convenios y crecimiento del 1 %, el operador puede atender los 21.536 créditos **solo con los $300 millones propios**. El mínimo al cierre de un mes tras descontar la reserva es $121.623.066. El resultado sin deuda es +$56.159.459. La diferencia frente a operar con deuda incluye el efecto de la provisión anual. Sin convenios y con crecimiento del 4 %, quitar el préstamo por sí solo deja una pérdida de $284.043.137.

Se probó un escenario de estrés sin apoyos con tarifa mensual 10 % menor ($1.620.000), altas cada cuatro meses, pérdida del 2 % por ciclo y crecimiento mensual del 1 %. Todos los casos de la tabla atienden el mismo volumen y pagan la deuda completa cuando la hay.

| Instituciones al iniciar | Resultado con préstamo | Resultado sin préstamo |
|---|---:|---:|
| 3 | −77.425.974 | −61.769.466 |
| 5 | −4.972.344 | +9.260.845 |
| 6 | +25.557.656 | +39.790.845 |

Entre una y seis instituciones iniciales, seis es el primer caso con resultado positivo bajo estrés con deuda. Aun así, si el crecimiento regresa al 4 % con las otras condiciones de estrés y seis instituciones, el resultado con deuda cae a −$30.880.845. Los umbrales dependen del volumen y de la permanencia de los contratos.

### Evidencia para decidir

1. Confirmar el monto propio realmente disponible y los gastos fijos mediante presupuesto. Registrar por cohorte el interés efectivamente cobrado, capital perdido y costo total por desembolso.
2. Validar con instituciones la tarifa, volumen mínimo exigido, calendario de altas, permanencia y fechas reales de cobro. Excluir del presupuesto toda ayuda sin compromiso verificable.
3. Antes de contratar deuda, comparar la operación con y sin ella. Exigir que el préstamo genere capacidad adicional con margen suficiente, que se pague íntegro, que se cumpla la reserva y que el resultado acumulado se mantenga positivo bajo el estrés acordado.

## Reproducción y límites

En **Inversionistas → Préstamo al operador**, desactivar **Financiación mixta** y restablecer la operación para reproducir la base. Abrir **Comparar alternativas a 36 meses**. La primera fila cambia con los controles y las demás son referencias fijas. El CSV de la pantalla conserva los flujos de préstamo y participación de la simulación activa.

El [motor de proyección](../../ui-next/proyeccion.mjs) usa créditos de $300.000 a cinco semanas, mezcla 60 % personal y 40 % urbana y pérdida base del 1,5 % aplicada al recaudo de principal e intereses. Las tasas de estudio de V10 (24 % y 40 % EA) se mantienen constantes por hipótesis. La provisión del 25 % se aplica al resultado anual positivo. Las tasas futuras, impuestos reales, retrasos de contratos y recuperaciones posteriores al mes 36 quedan fuera del ejercicio.

Desde la raíz del repositorio se pueden comprobar las [referencias](../../ui-next/viabilidad.mjs) y sus conciliaciones.

```sh
node --test ui-next/viabilidad.test.mjs
node --input-type=module -e "import { compareDebt } from './ui-next/viabilidad.mjs'; console.table(compareDebt().map(({own,...r}) => ({...r, sinPrestamo: own.result})))"
```
