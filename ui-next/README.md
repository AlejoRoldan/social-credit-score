# Entrevecinos V9

Desde ui-next, ejecuta `npm ci` y `npm run build` con Node 22.12+ o 24. Abre `dist/index.html` en Chrome. Para desarrollar, ejecuta `npm run dev`. Para correr los recorridos en Chrome, usa `npm test`. La guía de marca se genera en `dist/Marca-Entrevecinos.html`. Los datos son ficticios y el estado se conserva en la pestaña. Las fechas corresponden al calendario fijo del escenario original. No hay pagos ni correos reales.

## Mi progreso

En el perfil de Diana, abre Progreso en el centro de la barra. Toca el jardín para ver las cinco etapas, incluidas las vistas previas de etapas pendientes. La primera meta, el primer avance, la primera meta cumplida, cada historia resuelta, la primera cuota y el cierre del crédito dejan recuerdos. Puedes completar las cinco etapas sin pedir dinero. Los recuerdos son permanentes dentro de la sesión y no intervienen en el crédito.

- Mi confianza muestra indicadores separados del piloto y del jardín. Toca los segmentos o usa sus botones de texto.
- Mis metas proyecta un aporte por semana desde hoy, redondeando hacia arriba a semanas completas. No hay depósitos. Se pueden editar los valores y crear varios planes personales.
- Mi panorama usa el borrador o la solicitud y muestra el calendario del piloto al desembolsar. Compara los plazos sin alterar la solicitud. Cuatro semanas supera el límite del piloto.
- Aprende contiene seis historias de práctica, independientes del módulo de evaluación del piloto.
- Mi historia permite descargar una tarjeta SVG con una flor y el número de recuerdos. El resumen de la sesión permanece en la pantalla.

La V9 usa almacenamiento de sesión separado de la V8. El cambio de perfil es una simulación local. No implementa autenticación ni protección de datos en un servidor. Reiniciar la demo en Actividad borra también el jardín y las metas.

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

Con Node 22.12 o superior, desde ui-next usa npm ci y npm run dev. Compila con npm run build. El HTML autónomo se genera en dist. Con Chrome instalado, ejecuta node check.mjs para los cinco momentos y el flujo de ocho cuotas, node care-check.mjs para la ayuda, las cuotas pendientes y la revisión de propuestas, node limits.mjs para el límite de costo y el rechazo, y node tour.mjs para las transiciones compartidas. node contrast.mjs mide los pares de colores planos de la base.

Se incluyen los módulos de dominio del piloto necesarios para ejecutar el frontend. El cambio de perfil es solo una herramienta de prueba. Las referencias y los comprobantes de la demo no tienen valor bancario.

## Acompañamiento

En Mi crédito, abre Cuota pendiente y ayuda. La elección de un motivo es privada en la interfaz de Diana. El registro queda asociado al crédito simulado y no contacta a nadie ni modifica el calendario. El selector de perfiles es una función de prueba sin autenticación. No introduzcas datos reales.

Si termina una votación sin unanimidad, vuelve como Diana y elige Ver seguimiento. Puedes dejar la solicitud como está o cambiar el monto o el plazo y enviar una versión nueva al mismo grupo. Los votos anteriores no aplican a la nueva versión.

## Revisión financiera

Consulta [el análisis y sus supuestos](REVISION-FINANCIERA.md). El build genera también dist/Modelo-Entrevecinos.html para estudiar costos y expansión. La demo mantiene el 10 % ficticio y el filtro interno del piloto. No usar para operaciones reales.
