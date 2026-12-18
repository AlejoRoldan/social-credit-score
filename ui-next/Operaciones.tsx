import { Aliados } from "./Aliados";
import { Mixta } from "./Alianzas";
import { blend } from "./mixta.mjs";
import { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard,
  Wallet,
  ShieldCheck,
  Coins,
  ChartNoAxesCombined,
  HeartHandshake,
  TrendingUp,
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  ArrowUpRight,
  Menu,
  X,
  Search,
  Landmark,
  Users,
  CalendarDays,
  TriangleAlert,
  Check,
  Store,
  BookOpen,
  HandCoins,
  ChartPie,
} from "lucide-react";
import { Marca } from "./Marca";
import { Portrait, Barrio } from "./Barrio";
import {
  Trend,
  Metric,
  Export,
  csv,
  num,
  pct,
  date,
  short,
  money,
  Bars,
} from "./Graficas";
import { initial } from "./proyeccion.mjs";
import { fixtures, history, view, cutoff } from "./cartera.mjs";
import { Escenarios } from "./Escenarios";
import { base, economy } from "./economia.mjs";
import "./operaciones.css";
const tabs = [
  ["Resumen", LayoutDashboard],
  ["Cartera", Wallet],
  ["Riesgo", ShieldCheck],
  ["Liquidez", Coins],
  ["Rentabilidad", ChartPie],
  ["Impacto social", HeartHandshake],
  ["Proyección", TrendingUp],
  ["Inversionistas", Landmark],
  ["Financiación mixta", HandCoins],
] as const;
const groups = ["Al día", "1 a 7 días", "8 a 30 días", "Más de 30 días"];
const colors = ["#177458", "#f3b353", "#dd703d", "#9f3326"];
const key = "ev12-gestion";
type Changes = Record<string, { paid: number; flag: boolean }>;
type Loan = ReturnType<typeof view>;
function read(): Changes {
  try {
    return JSON.parse(sessionStorage.getItem(key) || "{}") ?? {};
  } catch {
    return {};
  }
}
function total(list: Loan[], f: (l: Loan) => number) {
  return list.reduce((s, l) => s + f(l), 0);
}
const tstamp = 86400000;
function header(id: number) {
  return [
    "Centro de operaciones",
    "Cartera de créditos",
    "Riesgo de cartera",
    "Liquidez",
    "Rentabilidad por segmento",
    "Impacto social",
  ][id];
}
export function Operaciones({
  invest = false,
  mixed = false,
  exit,
  only = false,
}: {
  invest?: boolean;
  mixed?: boolean;
  exit: () => void;
  only?: boolean;
}) {
  const [partner,showPartner]=useState(false);
  const [mix, updateMix] = useState(blend),
    [enabled, enable] = useState(mixed),
    [mode, switchMode] = useState<"debt" | "equity">("debt");
  function activate(on: boolean) {
    enable(on);
    set((o) => ({ ...o, subsidy: 0 }));
    choose("Personalizado");
  }
  function reset() {
    set(initial);
    choose("Base");
    updateMix(blend);
    switchMode("debt");
  }
  const [tab, T] = useState(invest ? 7 : mixed ? 8 : 0),
    [menu, M] = useState(false),
    [p, set] = useState(initial),
    [scenario, choose] = useState("Base");
  const [changes, save] = useState<Changes>(() => (only ? {} : read())),
    [query, Q] = useState(""),
    [group, G] = useState("Activos"),
    [page, P] = useState(0),
    [selected, S] = useState(""),
    [confirm, C] = useState(false);
  const [series, H] = useState<"book" | "late" | "count">("book"),
    [segment, F] = useState("Todos"),
    [stress, R] = useState(10),
    [recovery, L] = useState(90),
    [loss, W] = useState(1.5),
    [message, A] = useState("");
  const loans = useMemo(() => (only ? [] : fixtures()), [only]);
  const filtered = useMemo(
    () =>
      loans.filter(
        (l) => segment === "Todos" || l.urban === (segment === "Negocios"),
      ),
    [segment, loans],
  );
  const all = useMemo(
    () => filtered.map((l) => view(l, changes[l.id]?.paid || 0)),
    [filtered, changes],
  );
  const open = all.filter((l) => l.principal > 0);
  const late = open
    .filter((l) => l.days > 0)
    .sort((a, b) => b.days - a.days || b.principal - a.principal);
  const book = total(open, (l) => l.principal),
    arrears = total(late, (l) => l.principal),
    overdue = total(late, (l) => l.overdue);
  const par = book ? (100 * arrears) / book : 0;
  const hist = useMemo(() => history(filtered, changes), [filtered, changes]);
  const bins = groups.map((g) => {
    const rows = open.filter((l) => l.group === g);
    return { g, n: rows.length, v: total(rows, (l) => l.principal) };
  });
  const [cashStart, reserve] = [68500000, book * 0.15];
  const payments = loans.reduce(
    (v, l) => v + (changes[l.id]?.paid || 0) * l.plan.installment,
    0,
  );
  const cash = cashStart + payments;
  const follow = all.filter((l) => changes[l.id]?.flag);
  const chosen = all.find((l) => l.id === selected);
  const rows = all.filter(
    (l) =>
      (group === "Todos" ||
        (group === "Activos" && l.principal) ||
        (group === "Seguimiento" && changes[l.id]?.flag) ||
        (group === "En mora" && l.days > 0) ||
        group === l.group) &&
      [l.id, l.name, l.district]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  const index = Math.min(page, Math.max(0, Math.ceil(rows.length / 8) - 1));
  function go(n: number, filter = "Activos") {
    if (n === 8 && !enabled) activate(true);
    if (n !== 1) F("Todos");
    T(n);
    G(filter);
    Q("");
    P(0);
    M(false);
    S("");
    C(false);
    A("");
    window.scrollTo(0, 0);
  }
  function update(l: Loan, pay = false) {
    if (pay && (!l.principal || l.next > cutoff)) return;
    const prev = changes[l.id] ?? { paid: 0, flag: false };
    const updated = {
      ...changes,
      [l.id]: {
        paid: prev.paid + (pay ? 1 : 0),
        flag: pay ? prev.flag : !prev.flag,
      },
    };
    save(updated);
    C(false);
    A(
      pay
        ? "Cuota registrada. Cartera y caja actualizadas."
        : prev.flag
          ? "Seguimiento retirado."
          : "Marcado para seguimiento.",
    );
    try {
      sessionStorage.setItem(key, JSON.stringify(updated));
    } catch {
      A("Cambio guardado solo hasta recargar.");
    }
  }
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        S("");
        M(false);
        C(false);
      }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);
  function exportRows() {
    const list = tab === 1 ? rows : tab === 2 ? late : open;
    csv("cartera-entrevecinos", [
      [
        "Crédito",
        "Barrio",
        "Segmento",
        "Capital pendiente",
        "Días en mora",
        "Cuotas vencidas COP",
        "Estado",
        "Seguimiento",
      ],
      ...list.map((l) => [
        l.id,
        l.district,
        l.urban ? "Negocio" : "Personal",
        l.principal,
        l.days,
        l.overdue,
        l.group,
        changes[l.id]?.flag ? "Sí" : "No",
      ]),
    ]);
  }
  const ring = (
    <div className="op-panel op-ringbox">
      <div className="op-between">
        <h2>Estado de cartera</h2>
        <button
          aria-label="Abrir riesgo"
          className="op-icon"
          onClick={() => go(2)}
        >
          <ArrowUpRight size={18} />
        </button>
      </div>
      <div className="op-ring">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          {bins.map(({ n, g }, i) => (
            <circle
              key={g}
              pathLength="100"
              cx="60"
              cy="60"
              r="50"
              stroke={colors[i]}
              fill="none"
              strokeWidth="12"
              strokeDasharray={
                Math.max(0, (100 * n) / (open.length || 1) - 0.22) + " 100"
              }
              strokeDashoffset={
                (-100 * bins.slice(0, i).reduce((s, b) => s + b.n, 0)) /
                (open.length || 1)
              }
              transform="rotate(-90 60 60)"
            />
          ))}
        </svg>
        <div>
          <strong>{pct((100 * bins[0].n) / (open.length || 1))}</strong>
          <small>al día</small>
        </div>
      </div>
      {bins.map((b, i) => (
        <button key={b.g} className="op-legend" onClick={() => go(1, b.g)}>
          <i style={{ background: colors[i] }} />
          {b.g}
          <b>{num(b.n)}</b>
          <ChevronRight size={14} />
        </button>
      ))}
    </div>
  );
  const chart = (
    <div className="op-green op-panel">
      <div className="op-between">
        <h2>Evolución de cartera</h2>
        <small>12 semanas</small>
      </div>
      <div className="op-tabs">
        {(["book", "late", "count"] as const).map((k) => (
          <button key={k} aria-pressed={series === k} onClick={() => H(k)}>
            {{ book: "Capital", late: "En mora", count: "Créditos" }[k]}
          </button>
        ))}
      </div>
      <Trend
        data={hist.map((r) => r[series])}
        labels={hist.map((r) => date(cutoff - r.day * tstamp))}
        title={
          {
            book: "Capital pendiente",
            late: "Capital con atraso",
            count: "Créditos activos",
          }[series]
        }
        detail={series === "count" ? num : money}
        format={series === "count" ? num : short}
      />
    </div>
  );
  function table(list: Loan[]) {
    return (
      <div className="op-scroll">
        <table>
          <thead>
            <tr>
              <th>Vecino · Crédito</th>
              <th>Capital pendiente</th>
              <th>Cuotas</th>
              <th>Estado</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {list.map((l) => (
              <tr key={l.id}>
                <td>
                  <button
                    className="op-person"
                    onClick={() => {
                      S(l.id);
                      C(false);
                      A("");
                    }}
                  >
                    <Portrait index={l.index} />
                    <span>
                      {l.name}
                      <small>
                        {l.id} · {l.district}
                      </small>
                    </span>
                  </button>
                </td>
                <td>{money(l.principal)}</td>
                <td>
                  {l.paid} / {l.plan.weeks}
                </td>
                <td>
                  <span className={"op-tag " + (l.days ? "op-amber" : "")}>
                    {l.days ? l.days + " d de mora" : l.group}
                  </span>
                </td>
                <td>
                  <button
                    className="op-icon"
                    aria-label={"Abrir " + l.id}
                    onClick={() => {
                      S(l.id);
                      C(false);
                      A("");
                    }}
                  >
                    <ChevronRight size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p>Sin créditos para este filtro.</p>}
      </div>
    );
  }
  const impact = (
    <div className="op-banner op-impact">
      <Barrio />
      <div>
        <small>Alcance en el barrio</small>
        <strong>{num(all.filter((l) => l.first).length)}</strong>
        <p>primeros créditos en la demo</p>
        {tab !== 5 && (
          <button onClick={() => go(5)}>
            Ver impacto <ArrowUpRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
  const due = Array.from({ length: 4 }, (_, i) =>
    total(
      open,
      (l) =>
        l.plan.installment *
        l.plan.schedule.filter(
          (row: { number: number }) =>
            row.number > l.paid &&
            row.number * 7 - l.age >= 7 * i &&
            row.number * 7 - l.age < 7 * (i + 1),
        ).length,
    ),
  );
  const revenue = economy({ ...base, loss });
  const margin = (u: boolean) => {
    const e = u ? revenue.b : revenue.c;
    return (
      <div className="op-panel">
        <h2>{u ? "Negocio urbano" : "Consumo personal"}</h2>
        <strong className="op-number">{money(e.margin)}</strong>
        <small>Margen por crédito antes de fijos</small>
        <Bars
          rows={[
            ["Interés", e.interest],
            ["Costo de capital", -e.funding],
            ["Operación", -revenue.operations],
            ["Pérdida", -revenue.loss],
          ]}
        />
        <p className="op-note">
          {e.margin <= 0
            ? "Sin equilibrio por volumen"
            : num(Math.ceil(base.fixed / e.margin)) +
              " créditos al mes para cubrir fijos"}
        </p>
      </div>
    );
  };
  if(partner)return <Aliados exit={()=>showPartner(false)} />;
  const riskArea = total(late, (l) => (l.days > 30 ? l.principal : 0));
  return (
    <div className={"ops" + (only ? " op-only" : "")}>
      {!only && (
        <>
          <div className="op-mobile" inert={!!chosen}>
            <button aria-label="Menú" onClick={() => M(!menu)}>
              <Menu />
            </button>
            <span className="op-logo">
              <Marca />
              entrevecinos
            </span>
            <button aria-label="Ver inversionistas" onClick={() => go(7)}>
              <Landmark />
            </button>
          </div>
          {menu && (
            <button
              className="op-shade"
              aria-label="Cerrar menú"
              onClick={() => M(false)}
            />
          )}
          <aside
            inert={!!chosen}
            className={"op-nav " + (menu ? "op-open" : "")}
          >
            <span className="op-logo">
              <Marca />
              entrevecinos
            </span>
            <small>OPERACIONES</small>
            {tabs.map(([name, Icon], i) => (
              <div key={name}>
                {i === 6 && <small>ESTRATEGIA</small>}
                <button
                  aria-current={tab === i ? "page" : undefined}
                  onClick={() => go(i)}
                >
                  <Icon size={19} />
                  {name}
                </button>
              </div>
            ))}
            <div className="op-bottom">
              <button onClick={()=>{M(false);showPartner(true);window.scrollTo(0,0)}}><Landmark size={17}/>Portal de aliados</button>
              <button onClick={exit}>
                <ArrowLeft size={17} />
                App del vecino
              </button>
              <div className="op-admin">
                <Portrait index={7} />
                <div>
                  <b>Administración</b>
                  <small>Perfil de prueba</small>
                </div>
              </div>
            </div>
          </aside>
        </>
      )}
      <div className="op-content" inert={!!chosen || menu} key={tab}>
        {only && (
          <div className="op-between">
            <span className="op-logo">
              <Marca />
              entrevecinos
            </span>
            <span className="op-tag">Demo · COP</span>
          </div>
        )}
        {tab < 6 ? (
          <>
            <div className="op-top">
              <div>
                <small>ENTREVECINOS　/　DATOS FICTICIOS</small>
                <h1>{header(tab)}</h1>
              </div>
              <div className="op-actions">
                <span>
                  <CalendarDays size={16} />
                  17 dic 2026
                </span>
                {tab < 3 && <Export run={exportRows} />}
              </div>
            </div>
            {tab < 3 && (
              <div className="op-metrics">
                <Metric
                  icon={Wallet}
                  label="Cartera activa"
                  value={short(book)}
                  diff={100 * (book / hist[11].book - 1)}
                  sub="vs. semana anterior"
                  open={() => go(1)}
                />
                <Metric
                  icon={Users}
                  label="Créditos activos"
                  value={num(open.length)}
                  sub={num(late.length) + " con atraso"}
                  tone={2}
                  open={() => go(1)}
                />
                <Metric
                  icon={TriangleAlert}
                  label="Capital en mora"
                  value={pct(par)}
                  sub={money(arrears) + " expuestos"}
                  tone={1}
                  open={() => go(2)}
                />
                <Metric
                  icon={Coins}
                  label="Caja disponible"
                  value={short(cash)}
                  sub="Antes de reserva · global"
                  tone={3}
                  open={() => {
                    F("Todos");
                    go(3);
                  }}
                />
              </div>
            )}
            {tab === 0 && (
              <>
                <div className="op-two">
                  {chart}
                  {ring}
                </div>
                <div className="op-two">
                  <div className="op-panel">
                    <div className="op-between">
                      <h2>Prioridad de seguimiento</h2>
                      <button
                        className="op-link"
                        onClick={() => go(1, "En mora")}
                      >
                        Ver mora <ChevronRight size={16} />
                      </button>
                    </div>
                    {table(late.slice(0, 4))}
                  </div>
                  {impact}
                </div>
              </>
            )}
            {tab === 1 && (
              <div className="op-panel">
                <div className="op-filters">
                  <label>
                    <Search size={18} />
                    <input
                      placeholder="Nombre, barrio o código"
                      value={query}
                      onChange={(e) => {
                        P(0);
                        Q(e.target.value);
                      }}
                    />
                  </label>
                  <select
                    aria-label="Estado de cartera"
                    value={group}
                    onChange={(e) => {
                      G(e.target.value);
                      P(0);
                    }}
                  >
                    {[
                      "Activos",
                      "Todos",
                      "En mora",
                      ...groups,
                      "Cerrado",
                      "Seguimiento",
                    ].map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                  <select
                    aria-label="Segmento"
                    value={segment}
                    onChange={(e) => {
                      F(e.target.value);
                      P(0);
                    }}
                  >
                    {["Todos", "Negocios", "Personal"].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="op-between">
                  <small>{num(rows.length)} resultados</small>
                  <button
                    className="op-link"
                    onClick={() => {
                      G("Seguimiento");
                      P(0);
                      Q("");
                    }}
                  >
                    Seguimiento ({follow.length})
                  </button>
                </div>
                {table(rows.slice(index * 8, index * 8 + 8))}
                <div className="op-pages">
                  <button
                    aria-label="Anterior"
                    disabled={index === 0}
                    onClick={() => P(index - 1)}
                  >
                    <ChevronLeft />
                  </button>
                  {index + 1} / {Math.max(1, Math.ceil(rows.length / 8))}
                  <button
                    aria-label="Siguiente"
                    disabled={(index + 1) * 8 >= rows.length}
                    onClick={() => P(index + 1)}
                  >
                    <ChevronRight />
                  </button>
                </div>
              </div>
            )}
            {tab === 2 && (
              <>
                <div className="op-two">
                  <div className="op-panel">
                    <h2>Capital por días de atraso</h2>
                    <Bars rows={bins.slice(1).map((b) => [b.g, b.v])} />
                    <p>
                      Cuotas vencidas · {money(overdue)}. Capital con más de 30
                      días de mora · {money(riskArea)}.
                    </p>
                    <label className="op-range">
                      Pérdida hipotética sobre capital en mora · {stress}%
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={stress}
                        onChange={(e) => R(+e.target.value)}
                      />
                    </label>
                    <b>
                      Exposición a pérdida · {money((arrears * stress) / 100)}
                    </b>
                  </div>
                  {ring}
                </div>
                <div className="op-panel">
                  <h2>Mayor atraso</h2>
                  {table(late.slice(0, 6))}
                </div>
              </>
            )}
            {tab === 3 && (
              <>
                <div className="op-two">
                  <div className="op-panel op-green">
                    <Trend
                      data={[
                        cash,
                        ...due.map(
                          (_, i) =>
                            cash +
                            (due.slice(0, i + 1).reduce((a, b) => a + b, 0) *
                              recovery) /
                              100,
                        ),
                      ]}
                      labels={[
                        "Hoy",
                        "7 días",
                        "14 días",
                        "21 días",
                        "28 días",
                      ]}
                      title="Caja antes de egresos"
                      footer="Incluye cuotas desde hoy. Excluye mora anterior, nuevos créditos y gastos futuros."
                    />
                  </div>
                  <div className="op-panel">
                    <h2>Recaudo a 28 días</h2>
                    <Bars
                      rows={due.map((n, i) => [
                        "Semana " + (i + 1),
                        (n * recovery) / 100,
                      ])}
                    />
                    <label className="op-range">
                      Cobro previsto · {recovery}%
                      <input
                        type="range"
                        value={recovery}
                        onChange={(e) => L(+e.target.value)}
                      />
                    </label>
                  </div>
                </div>
                <div className="op-panel">
                  <h2>Liquidez al corte</h2>
                  <Bars
                    rows={[
                      ["Caja de apertura", cashStart],
                      ["Pagos simulados", payments],
                      ["Reserva interna · 15 % del capital", -reserve],
                      ["Disponible tras reserva", cash - reserve],
                    ]}
                  />
                </div>
              </>
            )}
            {tab === 4 && (
              <>
                <div className="op-panel">
                  <h2>Economía por crédito · V10</h2>
                  <p>
                    Ejemplo de $300.000 a 5 semanas con capital al 12 % EA.
                    Fijos de $6 millones al mes. Hipótesis independientes del
                    corte y de la financiación a 36 meses.
                  </p>
                  <label className="op-range">
                    Pérdida neta por ciclo · {pct(loss)}
                    <input
                      type="range"
                      min={0}
                      max={8}
                      step={0.1}
                      value={loss}
                      onChange={(e) => W(+e.target.value)}
                    />
                  </label>
                </div>
                <div className="op-pair">
                  {margin(false)}
                  {margin(true)}
                </div>
                <button className="op-btn" onClick={() => go(6)}>
                  Explorar proyección <ArrowUpRight size={16} />
                </button>
              </>
            )}
            {tab === 5 && (
              <>
                <div className="op-two">
                  {impact}
                  <div className="op-panel">
                    <h2>Señales de alcance</h2>
                    <Bars
                      rows={[
                        [
                          "Créditos para negocios",
                          all.filter((l) => l.urban).length,
                        ],
                        [
                          "Seis historias completadas",
                          all.filter((l) => l.lessons === 6).length,
                        ],
                        ["Créditos cerrados", all.length - open.length],
                      ].map(([k, v]) => [String(k), +v, num(+v)])}
                    />
                  </div>
                </div>
                <div className="op-panel">
                  <h2>Créditos por barrio</h2>
                  <Bars
                    rows={[...new Set<string>(all.map((l) => l.district))].map(
                      (d) => {
                        const n = all.filter((l) => l.district === d).length;
                        return [d, n, num(n)];
                      },
                    )}
                  />
                  <p className="op-note">
                    Muestra de {num(all.length)} operaciones ficticias en 150
                    días. Los indicadores describen actividad por crédito, sin
                    atribuir mejoras de ingresos ni contar personas únicas.
                  </p>
                </div>
              </>
            )}
          </>
        ) : tab === 8 ? (
          <Mixta
            mix={mix}
            update={updateMix}
            mode={mode}
            switchMode={switchMode}
            p={p}
            set={set}
            go={go}
            reset={reset}
          />
        ) : (
          <Escenarios
            mix={enabled ? mix : undefined}
            activate={activate}
            mode={mode}
            switchMode={switchMode}
            editMix={only ? undefined : () => go(8)}
            invest={tab === 7}
            p={p}
            set={set}
            scenario={scenario}
            choose={choose}
          />
        )}
        <small className="op-end">
          Entrevecinos · V12 · Simulación en COP con datos ficticios
        </small>
      </div>
      {chosen && (
        <div className="op-overlay" onClick={() => S("")}>
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Detalle del crédito"
            className="op-panel op-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="op-between">
              <small>
                {chosen.id} · {chosen.district}
              </small>
              <button autoFocus aria-label="Cerrar" onClick={() => S("")}>
                <X />
              </button>
            </div>
            <h2>{chosen.name}</h2>
            <p>
              {chosen.urban ? "Negocio urbano" : "Consumo personal"} ·{" "}
              {chosen.group}
            </p>
            <strong className="op-number">{money(chosen.principal)}</strong>
            <small>Capital pendiente</small>
            <Bars
              rows={[
                ["Monto original", chosen.plan.amount],
                ["Capital pagado", chosen.plan.amount - chosen.principal],
                ["Cuotas vencidas", chosen.overdue],
              ]}
            />
            <p>
              {chosen.paid} de {chosen.plan.weeks} cuotas pagadas
            </p>
            {chosen.principal > 0 && (
              <>
                <p>
                  Próxima cuota · {date(chosen.next)} ·{" "}
                  {money(chosen.plan.installment)}
                </p>
                {chosen.next <= cutoff && (
                  <button
                    className="op-btn"
                    onClick={() => (confirm ? update(chosen, true) : C(true))}
                  >
                    <Check size={16} />
                    {confirm
                      ? "Confirmar pago simulado"
                      : "Registrar una cuota"}
                  </button>
                )}
              </>
            )}
            <button className="op-link" onClick={() => update(chosen)}>
              {changes[chosen.id]?.flag
                ? "Retirar seguimiento"
                : "Marcar para seguimiento"}
            </button>
            <p role="status">{message}</p>
            <small>
              Solo modifica esta pestaña. No se envían mensajes ni se recauda
              dinero.
            </small>
          </section>
        </div>
      )}
    </div>
  );
}
