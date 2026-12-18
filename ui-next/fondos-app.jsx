import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Orbit,
  Wallet,
  CreditCard,
  ChartSpline,
  SlidersHorizontal,
  ShieldCheck,
  BookOpen,
  Plus,
  ArrowUpRight,
  Check,
  X,
  Printer,
  Download,
  RefreshCw,
  Clock3,
  LockKeyhole,
  ArrowDownLeft,
  ChevronRight,
  Coins,
  ArrowRight,
  LogOut,
  Layers,
} from "lucide-react";
import {
  entities,
  roles,
  types,
  can,
  approve,
  dual,
  change,
  seed,
  visible,
  metrics,
  days,
  balance,
  total,
  projection,
} from "../backend/domain/fondos.mjs";
import { workbook } from "./fondos-xlsx.mjs";
import logo from "./simbolo.svg";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/fraunces/index.css";
import "./fondos.css";
const local = location.protocol === "file:";
const tabs = [
  "Fondos",
  "Mapa del dinero",
  "Tesorería",
  "Cartera",
  "Indicadores",
  "Expansión",
  "Gobierno",
  "Informe",
];
const icons = [
  Layers,
  Orbit,
  Wallet,
  CreditCard,
  ChartSpline,
  SlidersHorizontal,
  ShieldCheck,
  BookOpen,
];
const num = (x) => x.toLocaleString("es-CO", { maximumFractionDigits: 2 });
const cop = (x) => (x < 0 ? "−$" + num(-x) : "$" + num(x));
const pct = (x) => (x == null ? "Sin base" : num(x) + " %");
const code = (id) => "C" + (id < 0 ? "0" + -id : "N" + id);
const ownKey = (i) => "ev14-fondos-" + i;
const read = (i) =>
  JSON.parse(localStorage.getItem(ownKey(i)) || "null") || seed(i);
const Brand = () => (
  <div className="brand">
    <img src={logo} width="32" alt="" />
    entrevecinos
  </div>
);
function Table({ rows }) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {rows[0].map((x, i) => (
              <th key={i}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(1).map((r, j) => (
            <tr key={j}>
              {r.map((x, i) => (
                <td key={i}>{x}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 1 && <p>Aún no hay registros.</p>}
    </div>
  );
}
function Line({ name, value }) {
  return (
    <div className="line">
      <span>{name}</span>
      <b>{value}</b>
    </div>
  );
}
function Options({ list, value, onChange, label }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(+e.target.value)}
    >
      {list.map((x, i) => (
        <option key={i} value={i}>
          {x}
        </option>
      ))}
    </select>
  );
}
function Cards({ items }) {
  return (
    <div className="cards">
      {items.map(([title, v, sub, Icon = Coins]) => (
        <div key={title} className="panel">
          <small>
            <Icon size={17} />
            {title}
          </small>
          <strong>{v}</strong>
          <small>{sub}</small>
        </div>
      ))}
    </div>
  );
}
function Cycle({ m, full = false }) {
  const points = [
    ["Aportes netos", m.capital, 50, 13],
    ["Desembolsos", m.placed, 82, 51],
    ["En cartera", m.book, 50, 88],
    ["Recuperado", m.recovered, 18, 51],
  ];
  const [i, pick] = useState(-1);
  return (
    <div className="cycle">
      <svg viewBox="0 0 600 350" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <path
            id="loop"
            d="M300 45 C560 45 560 307 300 307 C40 307 40 45 300 45Z"
          />
        </defs>
        {[1.32, 1.18, 1, 0.87].map((z, j) => (
          <use
            key={j}
            href="#loop"
            transform={
              "translate(300 175) scale(" + z + ") translate(-300 -175)"
            }
            fill="none"
            stroke={j === 2 ? "#ffd78e" : "#eaffdc37"}
            strokeWidth={j === 2 ? 1.7 : 1}
            strokeDasharray={j === 2 ? "4 5" : "none"}
          />
        ))}
        {[0, 1, 2, 3].map((j) => (
          <circle className="bead" key={j} r="5" fill="#ffcd7c">
            <animateMotion
              dur="14s"
              repeatCount="indefinite"
              begin={-3.5 * j + "s"}
            >
              <mpath href="#loop" />
            </animateMotion>
          </circle>
        ))}
      </svg>
      <div className="core">
        <small>{i < 0 ? "Disponible" : points[i][0]}</small>
        <strong>{cop(i < 0 ? m.available : points[i][1])}</strong>
      </div>
      {points.map(([name, n, x, y], j) => (
        <button
          key={name}
          style={{ left: x + "%", top: y + "%" }}
          aria-pressed={i === j}
          onClick={() => pick(i === j ? -1 : j)}
        >
          {name}
          <b>{cop(n)}</b>
        </button>
      ))}
      {full && (
        <p>
          {[
            "Aportes menos retiros desde la apertura.",
            "Capital prestado acumulado, incluidas nuevas colocaciones.",
            "Principal desembolsado pendiente de recaudo.",
            "Capital recibido menos los recaudos revertidos.",
          ][i] ||
            "Caja menos reservas. Selecciona un punto para ver su significado."}
        </p>
      )}
    </div>
  );
}
function Form({ kind, f, send, cancel, busy }) {
  const [loan, setLoan] = useState(f.loans.find((l) => balance(l))?.id);
  const selected = f.loans.find((l) => l.id === loan);
  const need = ["pay", "extend", "follow"].includes(kind);
  const amount = [
    "in",
    "fund",
    "out",
    "pay",
    "credit",
    "hold",
    "free",
    "expense",
    "income",
    "match",
  ].includes(kind);
  const input = (key, text) => (
    <label>
      {text}
      <input
        name={key}
        required
        minLength={2}
        maxLength={80}
        autoComplete="off"
      />
    </label>
  );
  const candidates = f.moves.filter(
    (m) =>
      m.kind === "pay" &&
      m.date === f.date &&
      f.moves
        .filter(
          (x) =>
            x.loan === m.loan && ["pay", "extend", "reverse"].includes(x.kind),
        )
        .at(-1) === m,
  );
  return (
    <form
      className="panel form"
      onSubmit={(e) => {
        e.preventDefault();
        const a = Object.fromEntries(new FormData(e.target));
        for (const k of ["amount", "months", "loan", "target"])
          if (k in a) a[k] = +a[k];
        send({ kind, ...a });
      }}
    >
      <div className="between">
        <h2>{types[kind]}</h2>
        <button type="button" aria-label="Cancelar" onClick={cancel}>
          <X />
        </button>
      </div>
      <p>
        {kind === "fund"
          ? "Nuevo fondo de la institución"
          : f.name + " · " + f.date}{" "}
        · {dual(kind) ? "Requiere una segunda aprobación" : "Registro directo"}
      </p>
      {kind === "fund" && input("name", "Nombre del fondo")}
      {kind === "credit" &&
        input("person", "Código o alias único del beneficiario")}
      {need && (
        <label>
          Crédito activo
          <select
            required
            name="loan"
            value={loan ?? ""}
            onChange={(e) => setLoan(+e.target.value)}
          >
            {f.loans
              .filter((l) => balance(l) > 0)
              .map((l) => (
                <option key={l.id} value={l.id}>
                  {code(l.id)} · {l.person} · {cop(balance(l))}
                </option>
              ))}
          </select>
        </label>
      )}
      {kind === "reverse" && (
        <label>
          Último recaudo de cada crédito en este mes
          <select required name="target">
            {candidates.map((x) => (
              <option key={x.id} value={x.id}>
                #{x.id} · {code(x.loan)} · {cop(x.amount)}
              </option>
            ))}
          </select>
          {!candidates.length && "Sin recaudos reversibles."}
        </label>
      )}
      {amount && (
        <label>
          {kind === "match"
            ? "Saldo del extracto"
            : kind === "fund"
              ? "Aporte inicial"
              : "Valor"}{" "}
          en COP
          <input
            name="amount"
            type="number"
            min={kind === "match" ? 0 : 1}
            required
            step="1"
            max={kind === "pay" && selected ? balance(selected) : 1e12}
          />
        </label>
      )}
      {["credit", "extend"].includes(kind) && (
        <label>
          Cuotas mensuales de capital
          <input
            type="number"
            name="months"
            min="1"
            max="36"
            defaultValue="6"
            required
          />
        </label>
      )}
      {kind === "close" && (
        <p>
          Se guardará el corte actual y el fondo pasará al último día del mes
          siguiente. No podrás editar el período cerrado.
        </p>
      )}
      {kind === "pay" && (
        <p>
          Se aplica primero a la cuota más antigua. Puedes abonar parcialmente o
          anticipar capital.
        </p>
      )}
      {input(
        "note",
        kind === "pay"
          ? "Referencia única del recaudo"
          : "Concepto o referencia",
      )}
      <button className="primary" disabled={busy}>
        {dual(kind) ? "Enviar a aprobación" : "Registrar"}
        <ArrowRight size={16} />
      </button>
    </form>
  );
}
function App() {
  const [session, login] = useState(() =>
    local ? { role: 1, state: visible(read(0), 1) } : null,
  );
  const [auth, key] = useState(""),
    [err, error] = useState(""),
    [notice, say] = useState(""),
    [busy, lock] = useState(false);
  const [tab, choose] = useState(0),
    [ix, select] = useState(0),
    [form, open] = useState(""),
    [search, filter] = useState(""),
    [period, cut] = useState(-1);
  const [extra, E] = useState(10000000),
    [growth, G] = useState(3),
    [loss, L] = useState(2),
    [cost, C] = useState(150000);
  function go(n) {
    choose(n);
    open("");
    error("");
    say("");
    cut(-1);
    filter("");
    window.scrollTo(0, 0);
  }
  function demo(org, role) {
    login({ role, state: visible(read(org), role) });
    select(0);
    go(0);
  }
  async function sync(action, token = auth) {
    if (busy) return;
    lock(true);
    error("");
    say("");
    try {
      const input = action
        ? {
            ...action,
            rev: session.state.rev,
            fund: session.state.funds[ix].id,
          }
        : null;
      if (local) {
        const {
          role,
          state: { org },
        } = session;
        const run = () => {
          let s = read(org);
          if (input) {
            s = change(s, role, input);
            localStorage.setItem(ownKey(org), JSON.stringify(s));
          }
          login({ role, state: visible(s, role) });
        };
        if (navigator.locks) await navigator.locks.request(ownKey(org), run);
        else run();
      } else {
        const res = await fetch("/funds", {
          method: input ? "POST" : "GET",
          headers: { Authorization: token, "Content-Type": "application/json" },
          body: input ? JSON.stringify(input) : undefined,
        });
        const response = await res.json();
        if (!res.ok) throw Error(response.error || "No se pudo actualizar.");
        login(response);
        key(token);
      }
      open("");
      say(
        !action
          ? "Datos actualizados."
          : dual(action.kind) && !["approve", "reject"].includes(action.kind)
            ? "Solicitud enviada. Otro perfil debe resolverla en Gobierno."
            : "Registro guardado.",
      );
    } catch (e) {
      error(e.message);
    } finally {
      lock(false);
    }
  }
  if (!session)
    return (
      <div className="signin">
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            sync(null, new FormData(e.target).get("key"));
          }}
        >
          <Brand />
          <small>Piloto institucional · V14</small>
          <h1>Fondos rotativos</h1>
          <p>
            Usa la clave de tu institución y perfil que muestra la terminal del
            servidor local.
          </p>
          <label>
            Clave de acceso
            <input type="password" name="key" required />
          </label>
          <button className="primary">
            Entrar <LockKeyhole size={16} />
          </button>
          <p role="alert">{err}</p>
        </form>
      </div>
    );
  const { state: s, role } = session;
  const org = s.orgName || entities[s.org];
  const controls = (
    <>
      {local ? (
        <>
          <Options
            label="Institución"
            list={entities}
            value={s.org}
            onChange={(x) => demo(x, role)}
          />
          <Options
            label="Perfil"
            list={roles}
            value={role}
            onChange={(x) => demo(s.org, x)}
          />
        </>
      ) : (
        <>
          <b>{org}</b>
          <small>{roles[role]}</small>
          <button
            onClick={() => {
              key("");
              login(null);
              select(0);
              go(0);
            }}
          >
            <LogOut size={16} />
            Salir
          </button>
        </>
      )}
      <button aria-label="Actualizar" onClick={() => sync()} disabled={busy}>
        <RefreshCw size={16} />
      </button>
    </>
  );
  if (role >= 6)
    return (
      <div className="reader" inert={busy}>
        <Brand />
        <div className="controls">{controls}</div>
        <h1>
          {roles[role]} · {org}
        </h1>
        <p>
          Consulta de prueba · {local ? "Perfiles simulados" : "Servidor local"}{" "}
          · COP
        </p>
        {err || notice}
        {role === 6
          ? s.summary.map((v) => (
              <div className="panel" key={v.name}>
                <h2>
                  {v.name} · {v.date}
                </h2>
                <Cards items={cards(v)} />
              </div>
            ))
          : s.personal.map((v) => (
              <div key={v.name} className="panel">
                <h2>
                  {v.name} · {v.date}
                </h2>
                {v.loans.length === 0
                  ? "Sin créditos vinculados."
                  : v.loans.map((l) => <Schedule l={l} key={l.id} />)}
              </div>
            ))}
      </div>
    );
  const f = s.funds[ix],
    m = metrics(f),
    forecast = projection(f, extra, growth, loss, cost);
  const launch = (k) => {
    open(k);
    error("");
    say("");
    window.scrollTo(0, 0);
  };
  const actions = (ks) => (
    <div className="tools">
      {ks
        .filter((k) => can(role, k))
        .map((k) => (
          <button key={k} onClick={() => launch(k)}>
            <Plus size={15} />
            {types[k]}
          </button>
        ))}
    </div>
  );
  const history = [...f.moves].reverse();
  const snap = period < 0 ? { date: f.date, ...m } : f.closes[period];
  const events = f.moves.filter((x) => x.date <= snap.date);
  const figures = indicators(snap);
  const totals = [
    ["Institución", org],
    ["Fondo", f.name],
    ["Corte", snap.date],
    ["Estado", period < 0 ? "Provisional" : "Cerrado"],
    ["Aportes netos", snap.capital],
    ["Caja", snap.cash],
    ["Reserva", snap.hold],
    ["Disponible", snap.available],
    ["Cartera", snap.book],
    ["Desembolsos", snap.placed],
    ["Capital recuperado", snap.recovered],
    ["Vencido al corte", snap.due],
    ["Ingresos", snap.income],
    ["Gastos", snap.expense],
    ["Beneficiarios", snap.people],
    ["Créditos activos", snap.active],
  ];
  function exportBook() {
    const tables = {
      Resumen: [["Datos de prueba", "Valor COP o unidades"], ...totals],
      Indicadores: [["Indicador", "Valor", "Método"], ...figures],
      Movimientos: [
        [
          "Fecha",
          "ID",
          "Concepto",
          "Crédito",
          "Valor",
          "Flujo",
          "Caja",
          "Reservas",
          "Perfil",
          "Referencia",
        ],
        ...events.map((t) => [
          t.date,
          t.id,
          types[t.kind],
          t.loan ? code(t.loan) : "",
          t.amount,
          t.delta,
          t.cash,
          t.hold,
          t.who,
          t.note,
        ]),
      ],
    };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([workbook(tables)], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
    );
    a.download = "Fondo-" + f.id + "-" + snap.date + ".xlsx";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  const report = (
    <>
      <div className="between noPrint">
        <select
          aria-label="Corte"
          value={period}
          onChange={(e) => cut(+e.target.value)}
        >
          <option value="-1">Provisional · {f.date}</option>
          {f.closes.map((v, i) => (
            <option key={i} value={i}>
              Cerrado · {v.date}
            </option>
          ))}
        </select>
        <div className="tools">
          <button onClick={() => window.print()}>
            <Printer size={16} />
            Imprimir / PDF
          </button>
          <button onClick={exportBook}>
            <Download size={16} />
            Excel
          </button>
        </div>
      </div>
      <div className="panel">
        <small>
          Entrevecinos · Datos de prueba en COP ·{" "}
          {period < 0 ? "Provisional" : "Cierre aprobado"}
        </small>
        <h2>
          {org} / {f.name} · {snap.date}
        </h2>
        <Cards items={cards(snap)} />
        <div className="split">
          <div>
            {totals.slice(4, 10).map(([k, v]) => (
              <Line key={k} name={k} value={cop(v)} />
            ))}
          </div>
          <div>
            {totals.slice(10).map(([k, v], i) => (
              <Line key={k} name={k} value={i < 4 ? cop(v) : v} />
            ))}
          </div>
        </div>
        <h2>Eficiencia acumulada</h2>
        <Table rows={[["Indicador", "Resultado", "Cálculo"], ...figures]} />
        <p>
          Créditos sin interés. Los beneficiarios son alias distintos por fondo.
          El detalle de movimientos hasta este corte está en el Excel.
        </p>
      </div>
    </>
  );
  return (
    <div className="app" aria-busy={busy} inert={busy}>
      <aside>
        <Brand />
        <small>OPERACIÓN · V14</small>
        <nav>
          {tabs.map((t, i) => {
            const Icon = icons[i];
            return (
              <button
                key={t}
                aria-current={i === tab ? "page" : undefined}
                onClick={() => go(i)}
              >
                <Icon size={18} />
                {t}
                {i === 6 && s.pending.length > 0 && <em>{s.pending.length}</em>}
              </button>
            );
          })}
        </nav>
        <div className="stamp">
          <ShieldCheck />
          <b>{local ? "Demo en este navegador" : "Piloto local · SQLite"}</b>
          <p>
            {local
              ? "Perfiles simulados. Usa solo datos ficticios."
              : "Sesión por institución. Solo datos de prueba."}
          </p>
        </div>
      </aside>
      <main>
        <div className="bar">
          <span className="badge">
            <i />
            {local ? "Demo local" : "Servidor local"} · COP
          </span>
          <div className="controls">{controls}</div>
        </div>
        <header>
          <div>
            <small>
              {org} · {f.date}
            </small>
            <h1>{tab === 0 ? "Fondos rotativos" : tabs[tab]}</h1>
          </div>
          <div className="tools">
            <select
              aria-label="Fondo activo"
              value={ix}
              onChange={(e) => {
                select(+e.target.value);
                go(tab);
              }}
            >
              {s.funds.map((x, i) => (
                <option key={x.id} value={i}>
                  {x.name}
                </option>
              ))}
            </select>
            {tab === 0 && can(role, "fund") && (
              <button className="primary" onClick={() => launch("fund")}>
                <Plus size={16} />
                Crear fondo
              </button>
            )}
          </div>
        </header>
        {(err || notice) && (
          <div className={"notice " + (err ? "warn" : "")} role="status">
            {err || notice}
          </div>
        )}
        {form ? (
          <Form
            key={form}
            kind={form}
            f={f}
            cancel={() => open("")}
            busy={busy}
            send={sync}
          />
        ) : (
          <section key={tab}>
            {tab === 0 && (
              <>
                <Cards items={cards(m)} />
                <div className="split">
                  <div className="hero">
                    <div className="between">
                      <h2>El ciclo del capital</h2>
                      <button aria-label="Ver mapa" onClick={() => go(1)}>
                        <ArrowUpRight />
                      </button>
                    </div>
                    <Cycle m={m} />
                  </div>
                  <div className="panel list">
                    <small>Portafolio de la institución</small>
                    <strong>{cop(total(s.funds, (x) => x.capital))}</strong>
                    <p>Aportes netos en {s.funds.length} fondos</p>
                    {s.funds.map((x, i) => {
                      const v = metrics(x);
                      return (
                        <button
                          key={x.id}
                          aria-pressed={i === ix}
                          onClick={() => select(i)}
                        >
                          <b>
                            {x.name}
                            <ChevronRight size={18} />
                          </b>
                          <progress value={v.use || 0} max={100} />
                          <small>
                            {cop(v.available)} libres · {pct(v.use)} en cartera
                          </small>
                        </button>
                      );
                    })}
                    <button className="link" onClick={() => go(6)}>
                      <Clock3 size={16} />
                      {s.pending.length} solicitudes pendientes
                    </button>
                  </div>
                </div>
                <div className="panel">
                  <div className="between">
                    <h2>Últimos movimientos</h2>
                    <button onClick={() => go(2)}>
                      Ir a tesorería <ArrowRight size={15} />
                    </button>
                  </div>
                  <Moves rows={history.slice(0, 4)} />
                </div>
              </>
            )}
            {tab === 1 && (
              <div className="split">
                <div className="hero">
                  <h2>Del aporte al recaudo</h2>
                  <Cycle m={m} full />
                </div>
                <div className="panel">
                  <h2>Conciliación del capital</h2>
                  {[
                    ["Aportes netos", f.capital],
                    ["Ingresos", f.income],
                    ["Gastos", -f.expense],
                    ["Desembolsos", -m.placed],
                    ["Recaudos netos", m.recovered],
                    ["Caja total", m.cash],
                    ["Reservas", -f.hold],
                    ["Disponible", m.available],
                  ].map(([k, n]) => (
                    <Line name={k} key={k} value={cop(n)} />
                  ))}
                  <p>
                    El capital recuperado vuelve al mismo fondo. Una nueva
                    colocación suma volumen, sin aumentar el aporte.
                  </p>
                </div>
              </div>
            )}
            {tab === 2 && (
              <>
                <div className="panel">
                  <h2>Caja y reservas</h2>
                  <Line name="Saldo en caja" value={cop(f.cash)} />
                  <Line name="Reservas" value={cop(f.hold)} />
                  <Line
                    name="Disponible para prestar"
                    value={cop(m.available)}
                  />
                  {actions([
                    "in",
                    "out",
                    "hold",
                    "free",
                    "expense",
                    "income",
                    "reverse",
                  ])}
                </div>
                <div className="panel">
                  <h2>Cierre de mes</h2>
                  <p>
                    {f.bank === null
                      ? "Ingresa el saldo de cierre del extracto para contrastarlo con la caja."
                      : f.bank === m.cash
                        ? "Conciliado · " + cop(f.bank)
                        : "Diferencia del extracto frente a caja · " +
                          cop(f.bank - m.cash)}{" "}
                    · {f.closes.length} períodos cerrados
                  </p>
                  {actions(["match", "close"])}
                </div>
                <div className="panel">
                  <h2>Libro de movimientos</h2>
                  <Moves rows={history} />
                </div>
              </>
            )}
            {tab === 3 && (
              <>
                <div className="panel">
                  <h2>Créditos sociales sin interés</h2>
                  <p>
                    La primera cuota vence el último día del mes siguiente. El
                    cierre mensual avanza la fecha de operación.
                  </p>
                  {actions(["credit", "pay", "extend", "follow"])}
                  <input
                    aria-label="Buscar crédito"
                    placeholder="Buscar por alias o código"
                    value={search}
                    onChange={(e) => filter(e.target.value)}
                  />
                </div>
                {f.loans
                  .filter((l) =>
                    (l.person + " " + code(l.id))
                      .toLowerCase()
                      .includes(search.toLowerCase()),
                  )
                  .map((l) => (
                    <details key={l.id} className="panel">
                      <summary>
                        {code(l.id)} · {l.person} · {cop(balance(l))}{" "}
                        <span className="badge">
                          {!balance(l)
                            ? "Pagado"
                            : days(l, f.date)
                              ? days(l, f.date) + " días en mora"
                              : "Al día"}
                        </span>
                      </summary>
                      <Schedule l={l} />
                      <Moves rows={history.filter((x) => x.loan === l.id)} />
                    </details>
                  ))}
              </>
            )}
            {tab === 4 && (
              <>
                <Cards items={cards(m)} />
                <div className="panel">
                  <h2>Desempeño desde la apertura</h2>
                  <Table
                    rows={[
                      ["Indicador", "Resultado", "Cálculo"],
                      ...indicators(m),
                    ]}
                  />
                  <p>
                    PAR usa el saldo completo de créditos con la cuota más
                    antigua vencida al menos 30 o 90 días. Los anticipos cuentan
                    como capital recuperado. Las reestructuraciones cambian las
                    fechas vigentes. Sin base indica un denominador de cero.
                  </p>
                </div>
              </>
            )}
            {tab === 5 && (
              <>
                <div className="split">
                  <div className="panel">
                    <h2>Escenario a 12 meses</h2>
                    {[
                      ["Aporte adicional", extra, E, 500000000, 1000000],
                      ["Crecimiento mensual", growth, G, 20, 1],
                      ["Pérdida sobre vencimientos", loss, L, 50, 1],
                      ["Gasto mensual", cost, C, 5000000, 50000],
                    ].map(([k, v, set, max, step]) => (
                      <label key={k}>
                        {k} · {step === 1 ? v + " %" : cop(v)}
                        <input
                          type="range"
                          min={0}
                          max={max}
                          step={step}
                          value={v}
                          onChange={(e) => set(+e.target.value)}
                        />
                      </label>
                    ))}
                  </div>
                  <div className="hero">
                    <small>Caja libre al mes 12</small>
                    <strong>{cop(forecast.at(-1).available)}</strong>
                    <div className="bars">
                      {forecast.map((x) => (
                        <i
                          key={x.date}
                          title={x.date + " · " + cop(x.available)}
                          style={{
                            height:
                              Math.max(
                                1,
                                (Math.abs(x.available) * 100) /
                                  Math.max(
                                    1,
                                    ...forecast.map((v) =>
                                      Math.abs(v.available),
                                    ),
                                  ),
                              ) + "%",
                            background: x.available < 0 ? "#ff9376" : "#ffd28b",
                          }}
                        />
                      ))}
                    </div>
                    <p>
                      {forecast.some((x) => x.available < 0)
                        ? "Déficit en rojo. Se detienen nuevos créditos sin caja libre."
                        : "Sin déficit previsto con estos supuestos."}
                    </p>
                  </div>
                </div>
                <div className="panel">
                  <h2>Proyección sin registrar movimientos</h2>
                  <p>
                    Demanda inicial del 8 % de aportes netos actuales. Los
                    nuevos créditos se pagan en seis cuotas. El primer mes
                    incluye vencidos. La pérdida estimada se descuenta del cobro
                    y se retira de cartera. Reserva constante y sin intereses.
                  </p>
                  <Table
                    rows={[
                      [
                        "Mes",
                        "Recaudo",
                        "Pérdida",
                        "Colocación",
                        "Cartera",
                        "Caja libre",
                      ],
                      ...forecast.map((x) => [
                        x.date,
                        ...[x.paid, x.bad, x.placed, x.book, x.available].map(
                          cop,
                        ),
                      ]),
                    ]}
                  />
                </div>
              </>
            )}
            {tab === 6 && (
              <>
                <div className="panel">
                  <h2>Autorizaciones · {org}</h2>
                  <p>
                    Dirección y Administración pueden aprobar solicitudes
                    ajenas. Tesorería también puede aprobar desembolsos y
                    reestructuraciones. Un cambio del fondo invalida las
                    solicitudes previas.
                  </p>
                  {!s.pending.length && <p>No hay solicitudes pendientes.</p>}
                  {s.pending.map((q) => (
                    <div key={q.id} className="request">
                      <b>
                        #{q.id} · {q.name} · {types[q.a.kind]}
                      </b>
                      <p>
                        {roles[q.role]} · {q.date} · {description(q.a)} ·{" "}
                        {q.a.note}
                      </p>
                      {q.role !== role && approve(role, q.a.kind) ? (
                        <div className="tools">
                          <button
                            disabled={busy}
                            onClick={() => sync({ kind: "reject", id: q.id })}
                          >
                            Rechazar
                          </button>
                          <button
                            disabled={busy}
                            className="primary"
                            onClick={() => sync({ kind: "approve", id: q.id })}
                          >
                            <Check size={15} />
                            Aprobar
                          </button>
                        </div>
                      ) : (
                        <small>Pendiente de un segundo perfil autorizado</small>
                      )}
                    </div>
                  ))}
                </div>
                <div className="panel">
                  <h2>Historial de la institución</h2>
                  <Table
                    rows={[
                      [
                        "Evento",
                        "Fondo",
                        "Operación",
                        "Perfil",
                        "Concepto",
                        "Detalle",
                        "Hora UTC",
                      ],
                      ...[...s.audit]
                        .reverse()
                        .map((t) => [
                          "#" + t.id,
                          t.fund,
                          (t.action === "reject"
                            ? "Rechazo #" + t.request
                            : t.action === "approve"
                              ? "Aprobación #" + t.request
                              : dual(t.kind)
                                ? "Solicitud"
                                : "Registro") +
                            " · " +
                            types[t.kind],
                          t.who,
                          t.note,
                          description(t.details),
                          t.at.slice(0, 19),
                        ]),
                    ]}
                  />
                </div>
              </>
            )}
            {tab === 7 && report}
          </section>
        )}
        <footer>
          Entrevecinos · V14 ·{" "}
          {local
            ? "Demostración sin autenticación"
            : "Piloto local con datos ficticios"}{" "}
          · Revisión {s.rev}
        </footer>
      </main>
    </div>
  );
}
function description(a) {
  return [
    a.person,
    a.loan && code(a.loan),
    a.target && "Recaudo #" + a.target,
    a.amount != null && cop(a.amount),
    a.months && a.months + " cuotas",
  ]
    .filter(Boolean)
    .join(" · ");
}
function cards(m) {
  return [
    ["Capital disponible", cop(m.available), "Caja menos reservas", Wallet],
    ["Cartera activa", cop(m.book), m.active + " créditos", CreditCard],
    [
      "Capital recuperado",
      cop(m.recovered),
      "Desde la apertura",
      ArrowDownLeft,
    ],
    [
      "Rotación",
      m.rotation == null ? "Sin base" : num(m.rotation) + "×",
      "Sobre aportes netos",
      Orbit,
    ],
  ];
}
function indicators(m) {
  return [
    [
      "Rotación",
      m.rotation == null ? "Sin base" : num(m.rotation) + "×",
      "Desembolsos / aportes netos",
    ],
    ["Utilización", pct(m.use), "Cartera / (caja + cartera)"],
    ["PAR30", pct(m.par30), "Saldo en riesgo a 30 días / cartera"],
    ["PAR90", pct(m.par90), "Saldo en riesgo a 90 días / cartera"],
    [
      "Recuperación",
      pct(m.collection),
      "Recaudos / (recaudos + vencido al corte)",
    ],
    ["Autosuficiencia operativa", pct(m.oss), "Ingresos operativos / gastos"],
    [
      "Costo por beneficiario",
      m.cost == null ? "Sin base" : cop(Math.round(m.cost)),
      "Gasto / alias únicos",
    ],
    ["Alcance", m.people, "Alias distintos en el fondo"],
  ];
}
function Moves({ rows }) {
  return (
    <Table
      rows={[
        ["Corte", "Movimiento", "Valor", "Caja final", "Referencia", "Perfil"],
        ...rows.map((x) => [
          x.date,
          types[x.kind] + (x.loan ? " · " + code(x.loan) : ""),
          cop(x.amount),
          cop(x.cash),
          x.note,
          x.who,
        ]),
      ]}
    />
  );
}
function Schedule({ l }) {
  return (
    <>
      <h2>
        {l.person} · {cop(balance(l))}
      </h2>
      <p>
        Desembolso {cop(l.amount)} · {l.date}
      </p>
      <Table
        rows={[
          ["Vencimiento", "Capital pendiente"],
          ...l.schedule.map((t) => [t.due, cop(t.left)]),
        ]}
      />
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
