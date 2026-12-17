import { useState } from "react";
import { Check, ChevronRight, ArrowRight } from "lucide-react";
import { Portrait } from "./Barrio";
import { Bloom } from "./Jardin";
export const stories = [
  [
    "¿Cuánto cuesta el crédito?",
    "Ejemplo de costo excesivo. Diana recibe $300.000. Paga cinco cuotas de $66.000. En total devuelve $330.000.",
    "¿Cuánto paga de intereses?",
    "$66.000",
    "$30.000",
    1,
    "Al total de las cuotas le restas lo que recibiste. La diferencia es el interés de este ejemplo.",
  ],
  [
    "Antes de respaldar",
    "Ana recibe una invitación de una vecina. La conoce bien, pero aún tiene preguntas sobre el acuerdo.",
    "¿Qué puede hacer primero?",
    "Revisar el compromiso y preguntar",
    "Aceptar de inmediato",
    0,
    "La confianza también se construye aclarando dudas. Cada persona decide si quiere participar.",
  ],
  [
    "Las cuentas de doña Marta",
    "Esta semana Marta tiene $80.000. Necesita $50.000 para la casa y $20.000 para insumos.",
    "¿Cuánto le queda después de esos gastos?",
    "$30.000",
    "$10.000",
    1,
    "Los dos gastos suman $70.000. Marta identifica cuánto le queda antes de hacer planes.",
  ],
  [
    "Una semana difícil",
    "José tuvo un gasto inesperado. Cree que no podrá cubrir su próxima cuota.",
    "¿Dónde puede empezar en la demo?",
    "Solicitar ayuda desde la cuota",
    "Esperar a que cambie la fecha sola",
    0,
    "Pedir ayuda abre una conversación. La fecha y el valor siguen vigentes hasta que se acuerde un cambio.",
  ],
  [
    "El negocio de Camilo",
    "Camilo vende pan por $90.000. Gastó $45.000 en ingredientes y $15.000 en entregas.",
    "¿Cuánto quedó tras esos costos?",
    "$90.000",
    "$30.000",
    1,
    "Ventas y ganancias son distintas. Después de estos dos costos quedan $30.000 para cubrir otros gastos o planes.",
  ],
  [
    "La huerta del barrio",
    "Cuatro de los cinco vecinos con voto apoyan la huerta. Falta una respuesta.",
    "¿Ya se puede confirmar el giro?",
    "Todavía falta un voto a favor",
    "Sí, hay mayoría",
    0,
    "En el piloto, los cinco votos deben ser favorables y el giro requiere una confirmación aparte.",
  ],
] as const;
export function Historias({
  done,
  complete,
  home,
}: {
  done: number[];
  complete: (i: number) => void;
  home: () => void;
}) {
  const [i, set] = useState(-1),
    [answer, pick] = useState(-1);
  function open(n: number) {
    set(n);
    pick(-1);
    window.scrollTo(0, 0);
  }
  if (i < 0)
    return (
      <>
        <h1>Aprende entre vecinos</h1>
        <p className="sub">{done.length} de 6 historias · A tu ritmo</p>
        {stories.map(([title], j) => (
          <button
            key={title}
            className="ev-row ev-glass"
            onClick={() => open(j)}
          >
            <Portrait index={[7, 0, 2, 3, 1, 4][j]} />
            <span>{title}</span>
            {done.includes(j) ? (
              <Check aria-label="Completada" />
            ) : (
              <ChevronRight />
            )}
          </button>
        ))}
      </>
    );
  const [title, scene, q, a, b, key, why] = stories[i],
    good = key === answer;
  const next = stories.findIndex((_, j) => !done.includes(j));
  return (
    <>
      <button className="link" onClick={() => open(-1)}>
        Todas las historias
      </button>
      <div className="ev-lines">
        {stories.map((_, j) => (
          <i
            key={j}
            className={j === i ? "on" : done.includes(j) ? "done" : ""}
          />
        ))}
      </div>
      <section key={i} className="ev-story">
        <Portrait index={[7, 0, 2, 3, 1, 4][i]} />
        <small>Historia {i + 1} de 6</small>
        <h1>{title}</h1>
        <p>{scene}</p>
      </section>
      <h2>{q}</h2>
      {[a, b].map((v, j) => (
        <button
          className="ev-row ev-glass"
          disabled={good}
          key={v}
          aria-pressed={answer === j}
          onClick={() => {
            pick(j);
            if (j === key && !done.includes(i)) complete(i);
          }}
        >
          {v}
          {j === answer && good && <Check />}
        </button>
      ))}
      <div role="status">
        {answer !== -1 && (
          <div className="ev-feedback">
            {good && <Bloom />}
            <b>{good ? "¡Así es!" : "Inténtalo de nuevo"}</b>
            <p>{good ? why : scene}</p>
          </div>
        )}
      </div>
      {good && (
        <button className="cta" onClick={next < 0 ? home : () => open(next)}>
          {next < 0 ? "Volver a mi jardín" : "Siguiente historia"}
          <ArrowRight />
        </button>
      )}
    </>
  );
}
