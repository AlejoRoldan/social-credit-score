import { assess, colombiaDay, unavailable } from "../backend/domain/credit-engine-state.mjs";
import { useState } from "react";
import { Plus, Check, Eye, EyeOff, Pencil, ChevronRight } from "lucide-react";
import { loanDetails, terms, checkCost } from "../backend/domain/v10-state.mjs";
import { getLoanAccount } from "../backend/domain/loan-account-state.mjs";
import { Bloom } from "./Jardin";
import type { Demo } from "./Plaza";
export const cop = (v: number) => "$" + v.toLocaleString("es-CO");
export type Goal = {
  name: string;
  target: number;
  weekly: number;
  saved: number;
};
const options = [
  "Mi hogar",
  "Una moto",
  "Mis estudios",
  "Mi negocio",
  "Imprevistos",
];
const fmt = (date: Date) =>
  date.toLocaleDateString("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
function eta(g: Goal) {
  const n = Math.ceil((g.target - g.saved) / g.weekly),
    date = new Date();
  date.setUTCDate(date.getUTCDate() + 7 * n);
  return n === 0
    ? "¡Meta cumplida!"
    : n + " semana" + (n > 1 ? "s" : "") + " · " + fmt(date);
}
export function Metas({
  goals,
  update,
  home,
}: {
  goals: Goal[];
  update: (g: Goal[]) => void;
  home: () => void;
}) {
  const [idx, pick] = useState(goals.length ? 0 : -1),
    [draft, edit] = useState<Goal | null>(null);
  const [amount, put] = useState(""),
    [notice, tell] = useState("");
  const g = draft || goals[idx];
  const creating = idx < 0;
  const valid =
    g &&
    g.name.trim() &&
    Number.isSafeInteger(g.target) &&
    g.target >= 1000 &&
    g.target <= 100000000 &&
    g.saved <= g.target &&
    g.saved >= 0 &&
    Number.isInteger(g.saved);
  function choose(i: number) {
    pick(i);
    edit(null);
    put("");
    tell("");
  }
  function store(goal: Goal) {
    const list = [...goals];
    const n = creating ? list.length : idx;
    list[n] = goal;
    update(list);
    choose(n);
    tell(
      goal.saved === goal.target
        ? "¡Lo lograste! Tu meta quedó registrada."
        : "Guardado en esta pestaña.",
    );
  }
  const input = (prop: "target" | "saved", label: string) => (
    <label>
      {label}
      <input
        inputMode="numeric"
        placeholder="0"
        value={g[prop] || ""}
        onChange={(e) =>
          edit({
            ...g,
            [prop]: Number(e.target.value.replace(/\D/g, "").slice(0, 9)),
          })
        }
      />
    </label>
  );
  const form = creating || !!draft;
  return (
    <>
      <h1>Mis metas</h1>
      <p className="sub">
        Plan personal en COP · Sin depósitos ni transferencias
      </p>
      {goals.length > 0 && !form && (
        <div className="ev-chips">
          {goals.map((o, i) => (
            <button key={i} aria-pressed={idx === i} onClick={() => choose(i)}>
              {o.name}
            </button>
          ))}
          <button onClick={() => choose(-1)}>
            <Plus size={16} />
            Nueva meta
          </button>
        </div>
      )}
      {form && (
        <>
          <h2>¿Qué quieres lograr?</h2>
          <div className="ev-chips">
            {options.map((o) => (
              <button
                key={o}
                aria-pressed={g?.name === o}
                onClick={() =>
                  edit({
                    ...(g || { target: 400000, saved: 0, weekly: 20000 }),
                    name: o,
                  })
                }
              >
                {o}
              </button>
            ))}
          </div>
          <label>
            Nombre de la meta
            <input
              placeholder="Mi propio sueño"
              maxLength={40}
              value={g?.name || ""}
              onChange={(e) =>
                edit({
                  ...(g || { target: 400000, saved: 0, weekly: 20000 }),
                  name: e.target.value,
                })
              }
            />
          </label>
          {g && (
            <div className="ev-fields">
              {input("target", "Quiero reunir")}
              {input("saved", "Ya tengo")}
            </div>
          )}
          {g && !valid && (
            <p role="alert">
              Escribe un nombre, una meta entre $1.000 y $100.000.000 y un
              avance que no supere la meta.
            </p>
          )}
        </>
      )}
      {g && valid && (
        <section className="ev-plan">
          <div className="between">
            <h2>{g.name}</h2>
            <Bloom tone="#ffb357" />
          </div>
          <p>
            {cop(g.saved)} de {cop(g.target)}
          </p>
          <div className="ev-track">
            <i style={{ width: (100 * g.saved) / g.target + "%" }} />
          </div>
          {g.saved < g.target && (
            <>
              <div className="between">
                <span>Por semana</span>
                <strong>{cop(g.weekly)}</strong>
              </div>
              <input
                aria-label="Aporte semanal"
                type="range"
                min="1000"
                max="200000"
                step="1000"
                value={g.weekly}
                onChange={(e) => edit({ ...g, weekly: +e.target.value })}
              />
            </>
          )}
          <output aria-live="polite">{eta(g)}</output>
          <small>
            {g.saved < g.target
              ? "Estimación desde hoy, sin rendimientos."
              : "Cada paso cuenta."}
          </small>
        </section>
      )}
      {form ? (
        <>
          <button
            className="cta"
            disabled={!valid}
            onClick={() => store({ ...g, name: g.name.trim() })}
          >
            Guardar meta
            <Check />
          </button>
          {goals.length > 0 && (
            <button className="link" onClick={() => choose(Math.max(idx, 0))}>
              Cancelar
            </button>
          )}
        </>
      ) : (
        <>
          <p role="status">{notice}</p>
          {g.saved < g.target && (
            <>
              <label>
                ¿Cuánto más separaste?
                <input
                  inputMode="numeric"
                  placeholder="Valor en pesos"
                  value={amount}
                  onChange={(e) =>
                    put(e.target.value.replace(/\D/g, "").slice(0, 9))
                  }
                />
              </label>
              {+amount > g.target - g.saved && (
                <p role="alert">
                  Faltan {cop(g.target - g.saved)} para esta meta.
                </p>
              )}
              <button
                className="cta"
                disabled={!+amount || +amount > g.target - g.saved}
                onClick={() => store({ ...g, saved: g.saved + Number(amount) })}
              >
                Registrar avance
                <Plus />
              </button>
            </>
          )}
          <div className="between">
            <button className="link" onClick={() => edit(g)}>
              <Pencil size={16} />
              Editar
            </button>
            <button className="link" onClick={home}>
              Ver mi jardín
              <ChevronRight />
            </button>
          </div>
        </>
      )}
    </>
  );
}
export function Panorama({
  state,
  hidden,
  hide,
}: {
  state: Demo;
  hidden: boolean;
  hide: (v: boolean) => void;
}) {
  const account = getLoanAccount(state, "diana"),
    today = colombiaDay(),
    d = (state.sent as { application: ReturnType<typeof loanDetails> } | null)?.application ??
      assess(state.draft, today).plan;
  const rows = account?.installments,
    paid = account?.paidCount ?? 0;
  const [index, focus] = useState(paid),
    [term, compare] = useState(d?.weeks === 5 ? 8 : 5);
  if (!d) return <p role="alert">{unavailable}</p>;
  const cmp = assess({ ...d, weeks: term }, today).plan;
  const m = (v: number) => (hidden ? "••••••" : cop(v));
  const points = Array.from({ length: d.weeks + 1 }, (_, i) => [
    10 + (i * 280) / d.weeks,
    12 + (82 * i) / d.weeks,
  ]);
  return (
    <>
      <h1>Mi panorama</h1>
      <div className="between">
        <p className="sub">
          {account
            ? "Crédito de la demo · Fechas del piloto"
            : "Simulación · Sin crédito desembolsado"}
        </p>
        <button
          aria-label={hidden ? "Mostrar saldo" : "Ocultar saldo"}
          onClick={() => hide(!hidden)}
        >
          {hidden ? <EyeOff /> : <Eye />}
        </button>
      </div>
      <p className="sub">
        {d.segment === "consumo" ? "Consumo" : "Popular productivo urbano"} ·
        Sin cargos adicionales · Simulación del {d.day}.
      </p>
      <div className="ev-plan">
        <small>
          {index === 0
            ? "Total inicial"
            : index <= paid
              ? "Saldo tras la cuota " + index
              : "Proyección tras la cuota " + index}
        </small>
        <h2 aria-live="polite">{m(d.total - index * d.installment)}</h2>
        {!hidden && (
          <svg viewBox="0 0 300 108" aria-hidden="true">
            <defs>
              <linearGradient id="shade9" x2="0" y2="1">
                <stop stopColor="#e9dc85" stopOpacity=".55" />
                <stop offset="1" stopColor="#e9dc85" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[12, 53, 94].map((y) => (
              <path
                key={y}
                d={"M10 " + y + "h280"}
                stroke="#ffffff42"
                strokeDasharray="3 4"
              />
            ))}
            <path d="M10 12L290 94H10Z" fill="url(#shade9)" />
            <path
              d="M10 12L290 94"
              stroke="#fff3ca"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <path
              d={"M10 12L" + points[paid].join(" ")}
              stroke="#ffce82"
              strokeWidth="4"
            />
            {points.map(([x, y], i) => (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={i === index ? 7 : 3}
                fill={i === index ? "#ffb063" : "white"}
              />
            ))}
          </svg>
        )}
        <input
          type="range"
          aria-label="Semana del crédito"
          min="0"
          max={d.weeks}
          value={index}
          onChange={(e) => focus(+e.target.value)}
        />
        <div className="between">
          <small>Inicio</small>
          <small>
            Semana {index} de {d.weeks}
          </small>
        </div>
      </div>
      <div className="ev-glass ev-info">
        <div className="between">
          Capital <b>{m(d.amount)}</b>
        </div>
        <div className="between">
          Intereses <b>{m(d.interest)}</b>
        </div>
        <div className="between">
          Cuota semanal <b>{m(d.installment)}</b>
        </div>
      </div>
      <h2>Calendario de cuotas</h2>
      {account && (
        <p>
          {account.next
            ? "Por pagar en total · " + m(account.outstandingCop)
            : "¡Terminaste de pagar!"}
        </p>
      )}
      <div className="ev-chips">
        {points.slice(1).map((_, i) => (
          <button
            key={i}
            aria-pressed={index === i + 1}
            onClick={() => focus(i + 1)}
          >
            {i < paid && <Check size={16} />}{" "}
            {rows ? fmt(new Date(rows[i].dueDate)) : "Semana " + (i + 1)}
          </button>
        ))}
      </div>
      {cmp ? (
        <>
          <h2>Comparar plazos</h2>
          <p className="sub">
            Compara el costo total y las cuotas sin cambiar tu solicitud.
          </p>
          <div className="ev-chips">
            {terms
              .filter((t) => t !== d.weeks)
              .map((t) => (
                <button
                  key={t}
                  aria-pressed={term === t}
                  onClick={() => compare(t)}
                >
                  {t} semanas
                </button>
              ))}
          </div>
          <div className="ev-glass ev-info">
            {(!checkCost(d).withinLimit || !checkCost(cmp).withinLimit) && (
              <p role="status">Plan por revisar.</p>
            )}
            {[d, cmp].map((opt) => (
              <div key={opt.weeks}>
                <div className="between">
                  {opt.weeks} semanas <b>{m(opt.installment)} por semana</b>
                </div>
                <p className="sub">
                  Interés total {m(opt.interest)} · Total {m(opt.total)}
                </p>
                {!hidden && (
                  <div className="ev-track">
                    <i style={{ width: 400 / opt.weeks + "%" }} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      ) : <p role="status">{unavailable}</p>}
    </>
  );
}
