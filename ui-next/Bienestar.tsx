import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ChartSpline,
  ChevronRight,
  Download,
  HeartHandshake,
  History,
  Sprout,
  Target,
  Check,
} from "lucide-react";
import { countConfirmed } from "../backend/domain/demo-state.mjs";
import { getLoanAccount } from "../backend/domain/loan-account-state.mjs";
import type { Demo } from "./Plaza";
import type { Group } from "./Circulo";
import { Jardin, Bloom } from "./Jardin";
import { Historias, stories } from "./Historias";
import { Metas, Panorama, type Goal } from "./Planes";
import "./bienestar.css";

type Journal = { goals: Goal[]; done: number[]; badges: string[] };
type Personal = Demo & { journal?: Journal };
const pages = [
  ["trust", "Mi confianza", HeartHandshake],
  ["goals", "Mis metas", Target],
  ["outlook", "Mi panorama", ChartSpline],
  ["learn", "Aprende", BookOpen],
  ["memory", "Mi historia", History],
] as const;
const colors = ["#ec845c", "#eeb54f", "#71ad94", "#ab98c7", "#e599a0"];
const stamps = ["Semilla", "Brote", "Hojas", "Flor", "Jardín"];
function card(n: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="720" viewBox="0 0 720 720"><rect width="720" height="720" fill="#103e35"/><g transform="translate(360 220)">${Array.from({ length: 9 }, (_, i) => `<ellipse rx="47" ry="78" cy="-75" transform="rotate(${i * 40})" fill="#fa9064"/>`).join("")}<circle r="58" fill="#ffde8b"/></g><g text-anchor="middle" fill="#fff6df" font-family="Georgia,serif"><text x="360" y="460" font-size="52">Mi jardín crece</text><text x="360" y="524" font-size="30">${n === 1 ? "Un recuerdo" : n + " recuerdos"} en mi camino</text><text x="360" y="646" font-size="33">entrevecinos</text></g></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
export function paymentMemory(s: Personal, n: number, total: number) {
  const title =
    n === 1
      ? "Registraste tu primera cuota"
      : n === total
        ? "Completaste el plan de pagos"
        : null;
  if (!title) return;
  const j = s.journal ?? { goals: [], done: [], badges: [] };
  s.journal = { ...j, badges: [...new Set([...j.badges, title])] };
}
export function Bienestar({
  page,
  go,
  state,
  save,
  group,
  hidden,
  hide,
}: {
  page: string;
  go: (s: string) => void;
  state: Personal;
  save: (fn: (s: Personal) => boolean) => void;
  group: Group | null;
  hidden: boolean;
  hide: (v: boolean) => void;
}) {
  const account = getLoanAccount(state, "diana");
  const journal = state.journal ?? { goals: [], done: [], badges: [] };
  const { goals, done, badges } = journal;
  const thanks =
    state.life?.events.filter((e) => e.to === "thanks" && e.forId === "diana")
      .length ?? 0;
  const sent =
    state.life?.events.filter((e) => e.to === "thanks" && e.from === "diana")
      .length ?? 0;
  const count = countConfirmed(state);
  const joined = group?.invites.filter((i) => i.answer === "yes").length ?? 0;
  const milestones = ["Iniciaste tu jardín", ...badges];
  const level = Math.min(milestones.length, 5);
  const [selected, select] = useState(page === "garden" ? level - 1 : 0);
  const completed = goals.filter((g) => g.saved === g.target).length;
  function update(patch: Partial<Journal>, newBadges: string[]) {
    save((s) => {
      s.journal = {
        ...journal,
        ...patch,
        badges: [...new Set([...badges, ...newBadges])],
      };
      return true;
    });
  }
  const home = () => go("progress");
  const signals = [
    [
      "Respaldos",
      String(count),
      "Vecinos que confirmaron su respaldo en el piloto. Esta cifra no garantiza la aprobación de una solicitud.",
      "people",
    ],
    [
      "Cuotas",
      account
        ? account.paidCount + " de " + account.installments.length
        : "Sin crédito",
      account
        ? "Cuotas registradas en el crédito de la demo."
        : "Aquí aparecerán los pagos cuando exista un crédito. Puedes cultivar tu jardín sin pedir uno.",
      "outlook",
    ],
    [
      "Comunidad",
      String(sent),
      "Agradecimientos que compartiste en el muro de tus círculos.",
      "life-plaza",
    ],
    [
      "Aprendizaje",
      done.length + " de 6",
      "Historias que resolviste. Esta práctica es independiente de la evaluación del piloto.",
      "learn",
    ],
    [
      "Trayectoria",
      String(milestones.length),
      "Recuerdos del jardín que has reunido en esta pestaña.",
      "garden",
    ],
  ];
  const current = signals[selected];
  const hint = !goals.length
    ? ["Elige tu primera meta", "goals"]
    : !done.length
      ? ["Resuelve una historia", "learn"]
      : !goals.some((g) => g.saved > 0)
        ? ["Anota tu primer avance", "goals"]
        : done.length < 6
          ? ["Aprende otra historia", "learn"]
          : ["Recorre tu historia", "memory"];
  const trail = [
    "Llegaste a Entrevecinos",
    ...(count ? ["Cuentas con " + count + " respaldos"] : []),
    ...(group
      ? ["Creaste " + group.name + " · " + joined + " invitaciones aceptadas"]
      : []),
    ...(account
      ? [
          "Recibiste tu crédito",
          ...account.installments
            .filter((i) => i.paid)
            .map((i) => "Pagaste la cuota " + i.number),
          ...(!account.next ? ["Terminaste tu crédito"] : []),
        ]
      : []),
    ...(thanks
      ? [
          "Tu comunidad te agradeció " +
            thanks +
            (thanks === 1 ? " vez" : " veces"),
        ]
      : []),
    ...(sent ? ["Compartiste " + sent + " agradecimientos"] : []),
  ];
  return (
    <div className="ev">
      {page === "progress" && (
        <>
          <div className="between">
            <h1>Mi progreso</h1>
            <span className="ev-private">Solo para ti</span>
          </div>
          <button
            className="ev-cover"
            onClick={() => go("garden")}
            aria-label="Abrir mi jardín financiero"
          >
            <Jardin level={level} />
            <span className="ev-cover-text">
              <small>MI JARDÍN</small>
              <strong>
                {
                  [
                    "Todo empieza aquí.",
                    "Algo está brotando.",
                    "Creces a tu ritmo.",
                    "Tu primera flor.",
                    "Mira cómo floreces.",
                  ][level - 1]
                }
              </strong>
              <span>{level} de 5 etapas</span>
              <b>
                Explorar <ArrowRight size={16} />
              </b>
            </span>
          </button>
          <button
            className="ev-row ev-glass ev-hint"
            onClick={() => go(hint[1])}
          >
            <Sprout />
            <span>
              <small>Tu próximo paso</small>
              {hint[0]}
            </span>
            <ChevronRight />
          </button>
          <div className="ev-grid">
            {pages.map(([k, label, Icon], i) => (
              <button key={k} onClick={() => go(k)} className="ev-glass">
                <Icon />
                <span>
                  {label}
                  <small>
                    {
                      [
                        count + " respaldos",
                        goals.length
                          ? goals.length + " en tu plan"
                          : "Crear un plan",
                        account ? "Ver mis cuotas" : "Simular cuotas",
                        done.length + " de 6 historias",
                        "Recuerdos y momentos",
                      ][i]
                    }
                  </small>
                </span>
                {i === 4 && <ChevronRight />}
              </button>
            ))}
          </div>
        </>
      )}
      {page === "garden" && (
        <>
          <h1>Mi jardín financiero</h1>
          <p className="sub">
            Cada descubrimiento deja una huella. Tus flores se quedan contigo.
          </p>
          <section className="ev-cover ev-full">
            <Jardin key={selected} level={selected + 1} wide />
            <div className="ev-caption">
              {selected >= level ? "Vista previa · " : ""}
              {stamps[selected]} · {selected + 1} de 5
            </div>
          </section>
          <div className="ev-stamps">
            {stamps.map((s, i) => (
              <button
                key={s}
                aria-pressed={selected === i}
                onClick={() => select(i)}
              >
                <Bloom tone={level > i ? colors[i] : "#aabbb0"} />
                {s}
              </button>
            ))}
          </div>
          <div className="ev-glass ev-info" aria-live="polite">
            <b>{stamps[selected]}</b>
            <p>
              {milestones[selected] ||
                "Descubre esta etapa creando una meta, registrando un avance o resolviendo historias."}
            </p>
          </div>
          <button className="cta" onClick={() => go(hint[1])}>
            {hint[0]}
            <ArrowRight />
          </button>
          <button className="link" onClick={() => go("memory")}>
            Ver todos mis recuerdos
            <ChevronRight />
          </button>
        </>
      )}
      {page === "trust" && (
        <>
          <h1>Mi confianza</h1>
          <p className="sub">
            Toca un pétalo para ver qué representa. Son señales personales, sin
            puntaje ni clasificación.
          </p>
          <div className="ev-dial">
            {signals.map(([name], i) => (
              <button
                key={name}
                aria-label={name}
                aria-pressed={selected === i}
                onClick={() => select(i)}
                style={{ transform: "rotate(" + i * 72 + "deg)" }}
              >
                <svg viewBox="-110 -110 220 220" aria-hidden="true">
                  <path
                    d="M-53 -83 A99 99 0 0 1 53 -83 L34 -54 A64 64 0 0 0 -34 -54Z"
                    fill={colors[i]}
                  />
                </svg>
              </button>
            ))}
            <div aria-live="polite">
              <HeartHandshake />
              <strong>{current[1]}</strong>
              <small>{current[0]}</small>
            </div>
          </div>
          <div className="ev-chips">
            {signals.map(([name], i) => (
              <button
                key={name}
                aria-pressed={selected === i}
                onClick={() => select(i)}
              >
                <i style={{ background: colors[i] }} />
                {name}
              </button>
            ))}
          </div>
          <div className="ev-glass ev-info">
            <h2>{current[0]}</h2>
            <p>{current[2]}</p>
            <button className="link" onClick={() => go(current[3])}>
              Explorar
              <ChevronRight />
            </button>
          </div>
        </>
      )}
      {page === "learn" && (
        <Historias
          done={done}
          home={home}
          complete={(i) =>
            update({ done: [...done, i] }, ["Aprendiste · " + stories[i][0]])
          }
        />
      )}
      {page === "goals" && (
        <Metas
          goals={goals}
          home={home}
          update={(list) =>
            update({ goals: list }, [
              "Trazaste tu primera meta",
              ...(list.some((g) => g.saved > 0)
                ? ["Registraste un avance"]
                : []),
              ...(list.some((g) => g.saved === g.target)
                ? ["Alcanzaste una meta"]
                : []),
            ])
          }
        />
      )}
      {page === "outlook" && (
        <Panorama state={state} hidden={hidden} hide={hide} />
      )}
      {page === "memory" && (
        <>
          <h1>Mi historia</h1>
          <p className="sub">Tus momentos en esta pestaña</p>
          <section className="ev-story">
            <Bloom />
            <h2>Diana, tu jardín crece.</h2>
            <p>
              {done.length} de 6 historias resueltas ·{" "}
              {completed === 1
                ? "1 meta cumplida"
                : completed + " metas cumplidas"}
            </p>
            <a download="mi-jardin.svg" href={card(milestones.length)}>
              <Download size={17} /> Descargar tarjeta
            </a>
            <small>
              La tarjeta solo incluye una flor y el número de recuerdos del
              jardín.
            </small>
          </section>
          <h2>Recuerdos del jardín</h2>
          <div className="ev-trail">
            {milestones.map((t, i) => (
              <p key={t}>
                <Bloom tone={colors[i % 5]} />
                {t}
              </p>
            ))}
          </div>
          <h2>En Entrevecinos</h2>
          <div className="ev-trail">
            {trail.map((t) => (
              <p key={t}>
                <Check />
                {t}
              </p>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
