# Entrevecinos V14 · Fondos rotativos

Consulta la [guía de inicio, permisos y cierre de la V14](../docs/visual/v14/README.md). El módulo se compila por separado con `npm run build:funds` y también se incluye en `npm run build`. Para la suite completa utiliza Node.js 24 y Chrome.

# Entrevecinos V13

## Portal de aliados

Desde ui-next ejecuta npm ci y npm run build. Abre dist/Aliados.html sin conexión o entra por Portal de aliados desde Operaciones. Para las pruebas ejecuta npm test con Chrome instalado. La demo conserva un programa en sessionStorage por pestaña y origen cuando el navegador lo permite. Restablecer demo recupera el ejemplo original. Los archivos locales abiertos por separado pueden tener sesiones distintas.

1. Selecciona un perfil institucional. Cada perfil propone nombre, programa y población. Los demás parámetros se conservan para comparar.
2. En Territorios filtra el mapa esquemático de seis sectores por municipio y población. Las solicitudes mensuales son ejemplos agregados que no describen la demanda real.
3. Personaliza la identidad, la vigencia y el presupuesto. Elige entre primera pérdida y apoyo por desembolso. Impacto compara ambas alternativas con la misma demanda.
4. En Planes selecciona una tarifa y ajusta la base o el precio por crédito. Los planes son propuestas de servicio. La demo no implementa contratación, API, cobros, permisos comerciales ni uso simultáneo de varios programas.
5. En Informe selecciona un mes para consultar el saldo y el alcance acumulado. Imprime en PDF o descarga los flujos en CSV. Confianza muestra los movimientos y los supuestos.

### Cálculos y límites

convenios.mjs usa la proyección de la V12 con deuda, un cliente institucional, demanda constante, capital por crédito de $300.000 y el plazo de cinco semanas del ejemplo. El territorio y la población fijan solicitudes mensuales. Se simula un crédito por persona y no se verifica identidad. El desembolso representa volumen bruto, no capital adicional atribuible al aliado. Solo se muestran los meses del acuerdo. No se cubren pérdidas posteriores al vencimiento.

La factura mensual incluye la base y una tarifa por cada crédito desembolsado en ese mes. El margen comercial descuenta activación y servicio directo, sin descontar el resto de gastos del operador. La reserva social y la licencia se contabilizan por separado. El costo del aliado incluye la ejecución del fondo más las facturas y excluye recursos sin aplicar. El CSV redondea cada valor a pesos. Todas las cifras son ilustrativas.

## V12

## Financiación mixta

Abre Mixta.html para editar los convenios, revisar el balance y probar la resistencia del plan. Inversionistas.html abre la comparación de deuda y participación con financiación mixta activada. Operaciones.html permite explorar la cartera original y activar los convenios en la proyección. El interruptor elimina el subsidio simple de la V11 para evitar duplicarlo. Exportar CSV incluye los supuestos y los 36 meses de cada modalidad. Los acuerdos y las cifras en COP son hipotéticos. No hay contratos firmados, garantías de retorno ni cobros adicionales al vecino en esta simulación.

- **Primera pérdida.** Se reservan $30 millones durante 24 meses para cubrir el 100 % del principal perdido hasta agotar el saldo. Solo se incorpora a la caja lo efectivamente cubierto en el mes. El remanente queda fuera de la operación. La estructura se inspira en la [referencia de IFC sobre financiación mixta](https://www.ifc.org/content/dam/ifc/doc/2025/role-of-blended-finance-in-an-evolving-global-context.pdf#page=17). Los parámetros son propios del ejemplo.
- **Convenio institucional.** Se reciben $4.000 por crédito desembolsado hasta consumir $24 millones o completar 12 meses, lo que suceda primero.
- **Licencias B2B.** Se parte de tres clientes, con un alta cada tres meses hasta trece clientes. Cada licencia genera $1,8 millones mensuales y cuesta $480.000 mensuales más $1 millón por activación. Se asume recaudo en el mes y continuidad hasta el fin del contrato. No se modela mora comercial.

El resultado a 36 meses incluye los apoyos recibidos y descuenta la provisión. El indicador del tercer año suma el resultado de los últimos doce meses antes de provisión y excluye coberturas y subsidios. Mantiene los ingresos comerciales y la cartera alcanzada. En Resistencia, cada alternativa recalcula toda la trayectoria desde el primer mes, incluida la capacidad de prestar con la caja disponible. El resultado operativo difiere del efectivo disponible y del retorno del aportante.

Ejecuta npm test para compilar y verificar los flujos, límites de cobertura, vencimientos, exportación y navegación con Chrome instalado.

## Centro de operaciones y aportes

Desde ui-next ejecuta npm ci y npm run build. Los cinco HTML de dist funcionan sin red. El centro se abre directamente en Operaciones.html y desde Actividad con Diana en index.html. Inversionistas.html abre el simulador sin navegación de administración. Son entradas de prueba al mismo paquete. No hay autenticación, autorización de usuarios, envío de datos ni recepción de fondos. Usa únicamente datos ficticios.

### Gestión de la cartera

El corte ficticio del 17 de diciembre de 2026 usa un generador determinista de créditos y calendarios semanales. Se emplea el motor V10 como plantilla para ejemplos históricos, sin inferir tasas legales pasadas. Son 2.639 registros, 909 activos. La participación de capital en mora incluye todo el saldo de créditos con al menos un día de atraso. La gráfica circular cuenta operaciones por tramo. Las cuotas vencidas incluyen la fracción de interés pendiente. Las señales de impacto son ilustrativas y no identifican personas únicas ni miden causalidad.

En Cartera, busca por barrio o código, abre el registro, marca seguimiento o confirma el pago simulado de una cuota exigible. Cambia el capital pendiente y la caja se incrementa por el importe de la cuota. La pestaña conserva esos cambios al recargar. Liquidez parte de $68.500.000 ficticios, muestra la reserva y proyecta las siguientes cuatro semanas de cobros sin nuevos desembolsos ni egresos. Rentabilidad usa el escenario unitario V10 con fondeo al 12 % EA y costos de referencia. La prueba de pérdida de Riesgo es independiente de Rentabilidad.

### Proyección a 36 meses

El modelo representa un negocio nuevo. No suma el capital de la cartera ficticia. Compara un aporte patrimonial con un préstamo al operador, en corridas separadas. Los importes son COP y los supuestos de ejemplo carecen de garantía. No hay contratos ni oferta de inversión. Los escenarios predeterminados conservan aporte, valoración, tasa y reparto. Las otras variables vuelven a las de cada caso.

- La demanda crece mensualmente. Se distribuye en 156 semanas y se limita por caja, reserva sobre capital, gastos y obligaciones. Los planes de 4, 5 u 8 semanas emplean las cuotas de V10. Se usa una pérdida constante sobre capital e intereses cobrados. Los costos variables se pagan en la originación. La proyección no incluye el costo de fondeo del módulo unitario porque calcula por separado el interés de deuda o las distribuciones al socio.
- Los fondos propios se suponen líquidos al inicio. Los egresos fijos son mensuales. La provisión configurable se descuenta sobre el resultado positivo al cierre anual y no es una liquidación fiscal. Una insuficiencia al cierre suspende nuevas colocaciones. Con caja negativa se muestra el déficit teórico de continuar con gastos fijos. No se inyectan recursos adicionales.
- Préstamo al operador con pagos mensuales de intereses cuando hay caja y principal al mes 36. Se mantiene el interés vencido sin capitalización. Se reserva principal al acercarse el vencimiento. La TIR resuelve el valor presente de cobros mensuales contra el desembolso inicial y anualiza la tasa mensual. Se excluyen saldos no cobrados. Sin cobros no se estima TIR.
- Participación calculada sobre valoración previa más aporte. Reparto anual sobre utilidades acumuladas después de pérdidas y distribuciones anteriores, limitado por caja tras reserva y un mes de fijos. La estimación patrimonial es la fracción de caja y cartera neta de pérdida, con piso de cero. No hay venta de la participación ni devolución automática. Una valoración previa distinta de los recursos propios cambia la diferencia entre precio pagado y valor contable.
- Exportar CSV descarga dos series de 36 meses y sus supuestos. Los valores monetarios se redondean a pesos en la presentación. La TIR y el resto de cálculos se realizan sin esos redondeos.

Antes de usar este modelo con terceros, validar la estructura, las autorizaciones aplicables, el tratamiento de pérdidas y distribuciones, la tributación y los contratos con especialistas en Colombia. El modelo no verifica el régimen de financiación ni actualiza automáticamente las tasas futuras. Consultar la [guía de la SFC sobre financiación colaborativa](https://www.superfinanciera.gov.co/publicaciones/10115001/superfinanciera-presenta-guias-practicas-sobre-financiacion-colaborativa-en-colombia/).

### Verificación

Con Chrome instalado, npm test compila y comprueba las entradas y los recorridos anteriores. La prueba operaciones-check.mjs revisa los saldos mensuales, pagos y pendientes, escenarios de pérdida, exportación y cinco anchos de pantalla. Los supuestos comerciales son ilustrativos. La interfaz no está conectada a una base de cartera real.

## App del vecino


Desde ui-next, ejecuta `npm ci` y `npm run build` con Node 22.12+ o 24. Abre `dist/index.html` en Chrome. Para desarrollar, ejecuta `npm run dev`. Para correr los recorridos en Chrome, usa `npm test`. La guía de marca se genera en `dist/Marca-Entrevecinos.html`. Los datos son ficticios y el estado se conserva en la pestaña. Las fechas corresponden al calendario fijo del escenario original. No hay pagos ni correos reales.

## Crédito con costos visibles

Como Diana, entra en Simular mi préstamo. Elige Personal o Negocio urbano, ajusta monto y semanas y abre el detalle de las cuotas y la referencia de usura. Otra zona deja la clasificación pendiente y oculta la cotización. Los motivos disponibles corresponden al destino. Después de los cinco votos, la autorización compara la cotización aprobada con un nuevo cálculo. El recibo separa capital, interés, saldo de capital y cuotas restantes.

En Actividad → Simular costos del operador, cambia el segmento, monto, plazo y pérdida. Prueba un descuento inicial de $12.000 o una fecha de enero de 2027. Restablecer controles recupera la fecha actual de Colombia y los cargos en cero. El laboratorio es independiente de las solicitudes. Su acceso en la demo de Diana sirve para revisión, no implementa roles de producción.

### Motor y límites

- El simulador original y React usan el mismo dominio V10. El catálogo CO-1908-2026-v1 abarca diciembre de 2026. La fecha civil del dispositivo en America/Bogota determina la vigencia, incluidos ambos extremos. El laboratorio permite explorar fechas sin modificar las solicitudes.
- Si falta una referencia vigente, se bloquean las nuevas cotizaciones, envíos, votos y desembolsos. Los créditos ya desembolsados conservan el calendario acordado. Los ejercicios históricos de cartera y proyección son independientes.
- Para renovar referencias, verificar la fuente oficial de cada modalidad y actualizar identificador, fuente, fechas y valores en `backend/domain/credit-engine-state.mjs`. Comprobar los límites del período, los planes y la restauración de sesiones antes de publicar. El catálogo se distribuye con la aplicación y no se actualiza en línea.
- El destino personal supone consumo y ordinario. El destino de negocio supone una actividad económica urbana elegible para popular productivo urbano. Los supuestos del piloto no demuestran esa clasificación. El motor rechaza zona incierta, motivo incompatible y montos o plazos fuera de catálogo.
- Tasas de estudio de 24 % y 40 % EA. Interés sobre saldo, pagos vencidos cada 7 días, base de 365 días. Se redondea la cuota hacia abajo al peso. La EA mostrada se obtiene descontando los flujos reales. Los intereses se redondean al peso y la última asignación cierra el capital. El motor compara el costo efectivo con la referencia y rechaza incluso cargos menores por política del piloto.
- No hay fondos reales, autenticación ni persistencia de confianza. Antes de operar se requieren verificación documental, capacidad de pago, revisión jurídica, controles en servidor con fecha independiente, actualización de referencias, tratamiento de cambios de vigencia, mora, pagos anticipados y auditoría. La copia local de las condiciones votadas permite detectar inconsistencias de la demo, sin ofrecer protección contra quien controla el navegador.
- La prueba motor-check.mjs verifica 18 planes, fechas, cargos, consistencia de pagos, votos y cambios de condiciones. Incluye pantallas de Chrome sin conexión en 320, 390 y 470 px.

## Mi progreso

En el perfil de Diana, abre Progreso en el centro de la barra. Toca el jardín para ver las cinco etapas, incluidas las vistas previas de etapas pendientes. La primera meta, el primer avance, la primera meta cumplida, cada historia resuelta, la primera cuota y el cierre del crédito dejan recuerdos. Puedes completar las cinco etapas sin pedir dinero. Los recuerdos son permanentes dentro de la sesión y no intervienen en el crédito.

- Mi confianza muestra indicadores separados del piloto y del jardín. Toca los segmentos o usa sus botones de texto.
- Mis metas proyecta un aporte por semana desde hoy, redondeando hacia arriba a semanas completas. No hay depósitos. Se pueden editar los valores y crear varios planes personales.
- Mi panorama usa el borrador o la solicitud y muestra el calendario del piloto al desembolsar. Compara los plazos sin alterar la solicitud. La comparación recalcula el interés a cada plazo.
- Aprende contiene seis historias de práctica, independientes del módulo de evaluación del piloto.
- Mi historia permite descargar una tarjeta SVG con una flor y el número de recuerdos. El resumen de la sesión permanece en la pantalla.

La V11 usa almacenamiento de sesión separado de la V10. El cambio de perfil es una simulación local. No implementa autenticación ni protección de datos en un servidor. Reiniciar la demo en Actividad borra también el jardín y las metas.

Con el proyecto compilado, `node bienestar-check.mjs` verifica el recorrido sin conexión a 320, 390 y 470 px. `node check.mjs` comprueba el panorama tras el pago final.

## Vida del círculo

Desde Inicio, entra en Vida del círculo. El selector de perfil de esta sección permite probar las distintas perspectivas sin cambiar el perfil de la solicitud. La campana abre los avisos de cada persona. En el muro puedes filtrar la actividad y abrir sus detalles.

Para explorar el fondo, abre Proyectos y elige Probar como Ana. Propón una huerta por $25.000 y vota con Ana, Camilo, Elena, José y Luz. Tras cinco votos favorables, revisa y simula el giro. Desliza el control de la gráfica para comparar la apertura y los giros. Un voto en contra cierra la propuesta sin mover dinero.

Publica un reconocimiento en el piloto o en un círculo creado con invitados que ya aceptaron. Solo sus integrantes pueden verlo dentro de la demo. Los invitados adicionales no adquieren permisos sobre los proyectos del piloto. En Salud del círculo, pulsa los indicadores para explorar la participación, los proyectos y los agradecimientos. Estos datos no afectan el crédito.

La prueba `node plaza-check.mjs` recorre la demo compilada sin conexión, comprueba tres anchos de pantalla y verifica los saldos, las votaciones, la visibilidad por perfil y la persistencia en la pestaña.

## Bienvenida

La presentación se muestra una vez por pestaña. Se puede omitir o repetir desde Actividad. El ejemplo de cinco semanas usa las reglas del simulador y no modifica el borrador de la solicitud. La prueba node intro-check.mjs comprueba el recorrido inicial y la repetición.

## Círculo de confianza

Como Diana, abre Crear círculo de confianza en Inicio o Círculo. Indica un nombre y una portada, selecciona vecinos y edita cada mensaje tocando el nombre de la persona. Revisa las tarjetas y simula el envío. En el mapa, elige un retrato para responder desde ese perfil. Puedes sumar a los vecinos restantes. Las personas que declinan quedan en el historial y salen del mapa.

El piloto distingue pertenecer a un círculo de respaldar un crédito. Esta demo mantiene separadas ambas cosas. Usa únicamente los siete perfiles ficticios y mensajes de prueba. No se envían comunicaciones externas. Los estados y los mensajes se almacenan en sessionStorage, sin autenticación, y se pueden borrar desde Actividad. Prueba con node circle-check.mjs después de compilar.

## Visita guiada

En Inicio, elige «Ver demos». Abre los ejemplos de ayuda privada, cuota pendiente y solicitud no aprobada. Los cambios de cada demo se descartan al salir de ese ejemplo. Para recuperar el recorrido de V4, elige «Ver los cinco momentos». El ejemplo de $300.000 a cinco semanas es independiente de tu sesión. Los cinco segmentos permiten elegir un momento. Salir conserva la simulación.

## Recorrido interactivo

1. Como Diana, elige Simular mi préstamo, selecciona monto y plazo, elige motivo y revisa la solicitud. Usa cinco u ocho semanas para probar los pagos.
2. Reúne respaldos. Selecciona a Luz, abre su invitación y confirma. Vuelve como Diana para revisar y enviar.
3. Usa el selector superior para entrar como Ana, Camilo, Elena, José y Luz. En cada perfil, revisa y vota. Tras el quinto voto favorable vuelve a Diana, abre la aprobación y simula el desembolso.
4. En Mi crédito registra y confirma cada cuota. Puedes volver a ver el comprobante seleccionando una cuota ya pagada y guardarlo en PDF mediante la impresión del navegador.
5. Al terminar, consulta el último comprobante o el historial. Para empezar de nuevo entra en Actividad y elige Reiniciar demo.

## Desarrollo

Con Node 22.12 o superior, desde ui-next usa npm ci y npm run dev. Compila con npm run build. El HTML autónomo se genera en dist. Con Chrome instalado, ejecuta node check.mjs para los cinco momentos y el flujo de ocho cuotas, node care-check.mjs para la ayuda, las cuotas pendientes y la revisión de propuestas, node limits.mjs para el plazo de cuatro semanas y el rechazo, y node tour.mjs para las transiciones compartidas. node contrast.mjs mide los pares de colores planos de la base.

Se incluyen los módulos de dominio del piloto necesarios para ejecutar el frontend. El cambio de perfil es solo una herramienta de prueba. Las referencias y los comprobantes de la demo no tienen valor bancario.

## Acompañamiento

En Mi crédito, abre Cuota pendiente y ayuda. La elección de un motivo es privada en la interfaz de Diana. El registro queda asociado al crédito simulado y no contacta a nadie ni modifica el calendario. El selector de perfiles es una función de prueba sin autenticación. No introduzcas datos reales.

Si termina una votación sin unanimidad, vuelve como Diana y elige Ver seguimiento. Puedes dejar la solicitud como está o cambiar el monto o el plazo y enviar una versión nueva al mismo grupo. Los votos anteriores no aplican a la nueva versión.

## Revisión financiera

Consulta [el análisis y sus supuestos](REVISION-FINANCIERA.md). El build genera también dist/Modelo-Entrevecinos.html para estudiar costos y expansión. Ambos simuladores calculan cada cuota con V10. El estudio conserva los datos históricos de la V9 para comparación. No usar para operaciones reales.
