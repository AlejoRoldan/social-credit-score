# Entrevecinos V8

Desde ui-next, ejecuta `npm ci` y `npm run build` con Node 22.12+ o 24. Abre `dist/index.html` en Chrome. Para desarrollar, ejecuta `npm run dev`. Para correr los recorridos en Chrome, usa `npm test`. La guía de marca se genera en `dist/Marca-Entrevecinos.html`. Los datos son ficticios y el estado se conserva en la pestaña. Las fechas corresponden al calendario fijo del escenario original. No hay pagos ni correos reales.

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

Con Node 22.12 o superior, desde ui-next usa npm ci y npm run dev. Compila con npm run build. El HTML autónomo se genera en dist. Con Chrome instalado, ejecuta node check.mjs para los cinco momentos y el flujo de ocho cuotas, node care-check.mjs para la ayuda, las cuotas pendientes y la revisión de propuestas, node limits.mjs para el límite de costo y el rechazo, y node tour.mjs para las transiciones compartidas. node contrast.mjs mide los pares de colores planos de la base.

Se incluyen los módulos de dominio del piloto necesarios para ejecutar el frontend. El cambio de perfil es solo una herramienta de prueba. Las referencias y los comprobantes de la demo no tienen valor bancario.

## Acompañamiento

En Mi crédito, abre Cuota pendiente y ayuda. La elección de un motivo es privada en la interfaz de Diana. El registro queda asociado al crédito simulado y no contacta a nadie ni modifica el calendario. El selector de perfiles es una función de prueba sin autenticación. No introduzcas datos reales.

Si termina una votación sin unanimidad, vuelve como Diana y elige Ver seguimiento. Puedes dejar la solicitud como está o cambiar el monto o el plazo y enviar una versión nueva al mismo grupo. Los votos anteriores no aplican a la nueva versión.
