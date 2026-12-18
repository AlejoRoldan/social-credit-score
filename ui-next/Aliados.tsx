import { useState, useMemo, useEffect } from "react";
import { motion } from "motion/react";
import {
  House,
  MapPinned,
  SlidersHorizontal,
  ChartNoAxesCombined,
  Layers,
  BookOpen,
  ShieldCheck,
  ArrowUpRight,
  ArrowRight,
  ChevronDown,
  Download,
  Printer,
  Users,
  Coins,
  Landmark,
  Leaf,
  Check,
  MapPin,
  RotateCcw,
} from "lucide-react";
import { Marca } from "./Marca";
import { Barrio, Portrait } from "./Barrio";
import {
  profiles,
  groups,
  plans,
  places,
  simulate,
  start,
  csv,
} from "./convenios.mjs";
import "./aliados.css";
const tabs = [
  "Inicio",
  "Territorios",
  "Programa",
  "Impacto",
  "Planes",
  "Informe",
  "Confianza",
];
const icons = [
  House,
  MapPinned,
  SlidersHorizontal,
  ChartNoAxesCombined,
  Layers,
  BookOpen,
  ShieldCheck,
];
const fmt = (n: number) => Math.round(n).toLocaleString("es-CO");
const cop = (n: number) => "$" + fmt(n);
const short = (n: number) =>
  Math.abs(n) >= 1000000
    ? "$" +
      (n / 1e6).toLocaleString("es-CO", { maximumFractionDigits: 2 }) +
      " M"
    : cop(n);
const label = (f: boolean) => (f ? "Primera pérdida" : "Apoyo por crédito");
type Config = ReturnType<typeof start>;
type Projection = ReturnType<typeof simulate>;
const key = "ev13-aliado-demo";
function restore() {
  try {
    const data = JSON.parse(sessionStorage.getItem(key) || "null");
    if (
      data &&
      Object.keys(start()).every(
        (k) => typeof data[k] === typeof start()[k as keyof Config],
      ) &&
      profiles[data.i] &&
      plans[data.plan] &&
      groups.includes(data.group) &&
      [6, 12, 18, 24].includes(data.term)
    ) {
      simulate(data);
      return data as Config;
    }
  } catch {}
  return start();
}
function Flow({
  r,
  budget,
  footprint = false,
}: {
  r: Projection;
  budget: number;
  footprint?: boolean;
}) {
  const [at, move] = useState(35);
  const idx = Math.min(at, r.rows.length - 1),
    row = r.rows[idx];
  return (
    <div className="pa-box">
      <div className="pa-between">
        <h2>Ejecución del fondo</h2>
        <span className="pa-chip">Mes {idx + 1}</span>
      </div>
      <p aria-live="polite">
        {cop(row.spent)} aplicados de {cop(budget)}
      </p>
      <div className="pa-bars">
        {r.rows.map((v, i) => (
          <button
            key={i}
            aria-label={"Mes " + v.month}
            aria-pressed={i === idx}
            onClick={() => move(i)}
            onFocus={() => move(i)}
            onMouseEnter={() => move(i)}
          >
            <motion.i
              initial={false}
              animate={{ height: (100 * v.spent) / budget + "%" }}
            />
            <small>
              {i === 0 || i === idx || i === r.rows.length - 1 ? v.month : ""}
            </small>
          </button>
        ))}
      </div>
      <div className="pa-between">
        <small>Saldo al cierre del mes</small>
        <b>{cop(row.left)}</b>
      </div>
      {footprint && (
        <div className="pa-trace">
          <svg viewBox="-51 -51 102 102" aria-hidden="true">
            <circle r="39" stroke="#82af95" strokeDasharray="2 3" fill="none" />
            {r.rows.map((v, i) => (
              <g
                key={i}
                transform={"rotate(" + (i * 360) / r.rows.length + ")"}
              >
                <path
                  d="M0 -15 V-39"
                  stroke={i <= idx ? "#568774" : "#c8dacb"}
                />
                <motion.circle
                  cy={-39}
                  initial={false}
                  animate={{
                    r: i <= idx ? Math.min(8, 104 / r.rows.length) : 2,
                    fill:
                      i === idx ? "#dc7542" : i <= idx ? "#145646" : "#c8dacb",
                  }}
                />
              </g>
            ))}
            <circle r="15" fill="#ffcb7d" />
            <circle r="9" fill="#145646" />
          </svg>
          <div>
            <b>Huella del aliado</b>
            <small>
              {fmt(row.people)} personas estimadas hasta el mes {idx + 1}. Cada
              círculo representa un mes.
            </small>
          </div>
        </div>
      )}
    </div>
  );
}
export function Aliados({ exit }: { exit: () => void }) {
  const [c, save] = useState(restore),
    [tab, setTab] = useState(0),
    [city, filter] = useState("Todos"),
    [step, advance] = useState(0);
  const edit = (p: Partial<Config>) => save((old) => ({ ...old, ...p }));
  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(c));
    } catch {}
  }, [c]);
  function go(n: number) {
    setTab(n);
    window.scrollTo(0, 0);
    requestAnimationFrame(() =>
      document
        .querySelector<HTMLElement>(".partners h1")
        ?.focus({ preventScroll: true }),
    );
  }
  const r = useMemo(() => simulate(c), [c]),
    alt = useMemo(() => simulate(c, !c.fund), [c]);
  const place = places[c.place],
    profile = profiles[c.i],
    plan = plans[c.plan];
  const brand = c.brand.trim() || profile[1],
    title = c.title.trim() || profile[2];
  const applied = r.spent / c.budget;
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([csv({ ...c, brand, title })], {
        type: "text/csv;charset=utf-8",
      }),
    );
    a.download = "Programa-V13.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }
  const next = (n: number, text: string) => (
    <button className="pa-action" onClick={() => go(n)}>
      {text}
      <ArrowRight size={17} />
    </button>
  );
  const line = (k: string, v: string) => (
    <div className="pa-line" key={k}>
      <span>{k}</span>
      <b>{v}</b>
    </div>
  );
  const meter = (
    k: "budget" | "fee" | "unit" | "grant" | "loss",
    name: string,
    min: number,
    max: number,
    by: number,
  ) => (
    <label className="pa-meter">
      <span>
        {name}
        <b>{k === "loss" ? c[k].toLocaleString("es-CO") + " %" : cop(c[k])}</b>
      </span>
      <input
        type="range"
        aria-label={name}
        min={min}
        max={max}
        step={by}
        value={c[k]}
        onChange={(e) => edit({ [k]: +e.target.value })}
      />
    </label>
  );
  const group = (
    <label>
      Población
      <select value={c.group} onChange={(e) => edit({ group: e.target.value })}>
        {groups.map((g) => (
          <option key={g}>{g}</option>
        ))}
      </select>
    </label>
  );
  const mode = (
    <div className="pa-pills">
      {[true, false].map((f) => (
        <button
          key={String(f)}
          aria-pressed={c.fund === f}
          onClick={() => edit({ fund: f })}
        >
          {label(f)}
        </button>
      ))}
    </div>
  );
  const exportButtons = (
    <div className="pa-tools">
      <button onClick={download}>
        <Download size={17} />
        Exportar CSV
      </button>
      <button onClick={() => window.print()}>
        <Printer size={17} />
        Imprimir / PDF
      </button>
    </div>
  );
  const totals = (
    <div className="pa-stats">
      {(
        [
          ["Personas estimadas", fmt(r.people), c.group, Users],
          [
            "Capital desembolsado",
            short(r.capital),
            c.term + " meses · COP",
            Coins,
          ],
          [
            "Presupuesto aplicado",
            short(r.spent),
            fmt(applied * 100) + " % del fondo",
            Landmark,
          ],
          ["Costo por persona", cop(r.per), "Incluye servicio B2B", Leaf],
        ] as const
      ).map(([name, value, sub, Icon], i) => (
        <button key={name} onClick={() => go([1, 3, 6, 4][i])}>
          <span>
            <Icon size={18} />
            {name}
          </span>
          <strong key={value}>{value}</strong>
          <small>{sub}</small>
          <ArrowUpRight size={16} />
        </button>
      ))}
    </div>
  );
  const summary = (
    <div className="pa-box pa-summary">
      <div className="pa-between">
        <h2>Así queda tu programa</h2>
        <Leaf />
      </div>
      <p>
        {label(c.fund)} · {place.area}, {place.city}
      </p>
      <div
        className="pa-ring"
        style={{
          background:
            "conic-gradient(#ffce81 " + applied * 360 + "deg,#ffffff22 0)",
        }}
      >
        <div>
          <strong>{(applied * 100).toFixed(1).replace(".", ",")} %</strong>del
          fondo
        </div>
      </div>
      {line("Personas estimadas", fmt(r.people))}
      {line("Fondo aplicado", cop(r.spent))}
      {line("Servicio B2B", cop(r.fees))}
      {line("Costo total estimado", cop(r.cost))}
      <p>
        {r.end
          ? "Fondo agotado en el mes " + r.end + "."
          : "Saldo del fondo al cierre de " +
            cop(c.budget - r.spent) +
            "."}{" "}
        Los cargos comerciales se pagan aparte.
      </p>
    </div>
  );
  const hero = (
    <div className="pa-hero">
      <Barrio />
      <div>
        <span className="pa-kicker">
          <MapPin size={15} />
          {place.area} · {place.city}
        </span>
        <h2>{title}</h2>
        <p>
          {label(c.fund)} · {c.term} meses · {short(c.budget)} COP
        </p>
        {tab === 0 && next(2, "Configurar programa")}
      </div>
    </div>
  );
  const instructions = (
    <p>
      Se supone un crédito de $300.000 por persona y demanda constante de{" "}
      {r.volume} solicitudes mensuales. El programa sigue operando si el fondo
      se agota. La cobertura cambia quién asume el costo, sin implicar que se
      generen créditos adicionales.
    </p>
  );
  const data = (
    <div className="pa-box">
      <h2>Destino de los recursos</h2>
      {line("Presupuesto reservado", cop(c.budget))}
      {line("Aplicado al programa", cop(r.spent))}
      {line("Saldo sin utilizar", cop(c.budget - r.spent))}
      {line("Licencias · " + plan.name, cop(c.fee * c.term))}
      {line("Uso · " + fmt(r.people) + " créditos", cop(c.unit * r.people))}
      {line("Costo estimado del aliado", cop(r.cost))}
      <p>
        El costo suma lo aplicado y las facturas. El saldo disponible queda
        fuera del gasto.
      </p>
    </div>
  );
  const sub = [
    "Tu comunidad",
    "Explora el territorio",
    "Diseña tu programa",
    "Compara el impacto",
    "Elige un plan",
    "Informe de impacto",
    "Confianza y transparencia",
  ];
  return (
    <div className="partners">
      <div className="pa-wrap">
        <div className="pa-top">
          <div className="pa-brand">
            <Marca size={34} />
            entrevecinos <i />{" "}
            <span>
              <Leaf size={20} />
              {brand}
            </span>
          </div>
          <label className="pa-select">
            <select
              aria-label="Tipo de aliado"
              value={c.i}
              onChange={(e) => {
                const i = +e.target.value;
                edit({
                  i,
                  brand: profiles[i][1],
                  title: profiles[i][2],
                  group: profiles[i][3],
                });
              }}
            >
              {profiles.map(([k], i) => (
                <option key={k} value={i}>
                  {k}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </label>
        </div>
        <nav aria-label="Portal de aliados">
          {tabs.map((name, i) => {
            const Icon = icons[i];
            return (
              <button
                key={name}
                aria-current={tab === i ? "page" : undefined}
                onClick={() => go(i)}
              >
                <Icon size={17} />
                {name}
              </button>
            );
          })}
        </nav>
        <div className="pa-heading">
          <div>
            <span className="pa-kicker">
              Portal de aliados · Simulación en COP
            </span>
            <h1 tabIndex={-1}>{sub[tab]}</h1>
          </div>
          {tab === 5 ? (
            exportButtons
          ) : (
            <span className="pa-chip">
              {c.term} meses · {plan.name}
            </span>
          )}
        </div>
        <div key={tab} className="pa-body">
          {tab === 0 && (
            <>
              {hero}
              {totals}
              <div className="pa-grid">
                <Flow r={r} budget={c.budget} />
                <div className="pa-box">
                  <h2>Tu recorrido</h2>
                  <p>
                    {profile[4]} en {place.city}.
                  </p>
                  {[1, 3, 5].map((n, i) => (
                    <button className="pa-route" key={n} onClick={() => go(n)}>
                      <b>0{i + 1}</b>
                      {
                        [
                          "Conocer la comunidad",
                          "Comparar coberturas",
                          "Preparar el informe",
                        ][i]
                      }
                      <ArrowRight size={17} />
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
          {tab === 1 && (
            <div className="pa-grid">
              <div className="pa-box">
                <div className="pa-between">
                  <h2>Valle de Aburrá</h2>
                  <MapPinned />
                </div>
                <p>Mapa esquemático · Solicitudes ficticias por mes</p>
                <div className="pa-map">
                  <svg
                    viewBox="0 0 500 400"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    {Array.from({ length: 24 }, (_, i) => (
                      <path
                        key={i}
                        d={
                          "M" +
                          (i * 25 - 40) +
                          " -5 q-85 80 -35 150 t10 125 t75 150"
                        }
                        fill="none"
                        stroke={i === 12 ? "#80b9b2" : "#86ad9455"}
                        strokeWidth={i === 12 ? 9 : 1}
                      />
                    ))}
                  </svg>
                  {places.map(
                    (p, i) =>
                      (city === "Todos" || city === p.city) && (
                        <button
                          key={i}
                          style={{ left: p.x + "%", top: p.y + "%" }}
                          aria-pressed={i === c.place}
                          onClick={() => edit({ place: i })}
                        >
                          <i
                            style={{
                              width: 14 + p.d[groups.indexOf(c.group)] / 10,
                            }}
                          />
                          {p.area}
                        </button>
                      ),
                  )}
                </div>
              </div>
              <div className="pa-box">
                <h2>Comunidad</h2>
                <label>
                  Municipio
                  <select
                    value={city}
                    onChange={(e) => {
                      const v = e.target.value;
                      filter(v);
                      if (v !== "Todos" && v !== place.city)
                        edit({ place: places.findIndex((p) => p.city === v) });
                    }}
                  >
                    {["Todos", ...new Set(places.map((p) => p.city))].map(
                      (x) => (
                        <option key={x}>{x}</option>
                      ),
                    )}
                  </select>
                </label>
                {group}
                {places.map(
                  (p, i) =>
                    (city === "Todos" || city === p.city) && (
                      <button
                        key={i}
                        className="pa-route"
                        aria-pressed={i === c.place}
                        onClick={() => edit({ place: i })}
                      >
                        {p.area}
                        {i === c.place && <Check size={16} />}
                        <b>{p.d[groups.indexOf(c.group)]} / mes</b>
                      </button>
                    ),
                )}
                <p>
                  Datos agregados de ejemplo. El tamaño de cada círculo
                  representa demanda, sin calificar el riesgo de la zona.
                </p>
                {next(2, "Diseñar programa")}
              </div>
            </div>
          )}
          {tab === 2 && (
            <div className="pa-grid">
              <div className="pa-box">
                <div className="pa-pills">
                  {["Identidad", "Recursos", "Cobertura"].map((k, i) => (
                    <button
                      key={k}
                      aria-pressed={i === step}
                      onClick={() => advance(i)}
                    >
                      {i + 1}. {k}
                    </button>
                  ))}
                </div>
                {step === 0 ? (
                  <>
                    <h2>Un programa con tu sello</h2>
                    <label>
                      Nombre del aliado
                      <input
                        maxLength={38}
                        value={c.brand}
                        onChange={(e) => edit({ brand: e.target.value })}
                      />
                    </label>
                    <label>
                      Nombre del programa
                      <input
                        maxLength={56}
                        value={c.title}
                        onChange={(e) => edit({ title: e.target.value })}
                      />
                    </label>
                    {group}
                    <label>
                      Territorio
                      <select
                        value={c.place}
                        onChange={(e) => {
                          filter("Todos");
                          edit({ place: +e.target.value });
                        }}
                      >
                        {places.map((p, i) => (
                          <option key={i} value={i}>
                            {p.city} · {p.area}
                          </option>
                        ))}
                      </select>
                    </label>
                  </>
                ) : step === 1 ? (
                  <>
                    <h2>Define el presupuesto</h2>
                    {meter(
                      "budget",
                      "Fondo del programa",
                      1000000,
                      150000000,
                      1000000,
                    )}
                    <label>
                      Duración
                      <select
                        value={c.term}
                        onChange={(e) => edit({ term: +e.target.value })}
                      >
                        {[6, 12, 18, 24].map((t) => (
                          <option key={t} value={t}>
                            {t} meses
                          </option>
                        ))}
                      </select>
                    </label>
                    <p>
                      El servicio B2B se factura por separado. Con el uso
                      estimado, reserva {cop(c.budget + r.fees)} para cubrir el
                      fondo completo y el servicio.
                    </p>
                  </>
                ) : (
                  <>
                    <h2>Selecciona la modalidad</h2>
                    {mode}
                    {c.fund ? (
                      <p>
                        Se cubre el principal perdido durante la vigencia hasta
                        consumir el fondo.
                      </p>
                    ) : (
                      meter("grant", "Apoyo por crédito", 1000, 20000, 500)
                    )}
                    {meter("loss", "Pérdida por ciclo", 0, 10, 0.5)}
                    {instructions}
                  </>
                )}
                {step < 2 ? (
                  <button
                    className="pa-action"
                    onClick={() => advance(step + 1)}
                  >
                    Continuar
                    <ArrowRight size={16} />
                  </button>
                ) : (
                  next(3, "Comparar impacto")
                )}
              </div>
              {summary}
            </div>
          )}
          {tab === 3 && (
            <>
              {totals}
              <div className="pa-grid">
                <div className="pa-box">
                  <h2>Dos usos del mismo fondo</h2>
                  {mode}
                  {[r, alt].map((x, i) => (
                    <div key={i} className="pa-compare">
                      <h3>
                        {label(i ? !c.fund : c.fund)}{" "}
                        {i === 0 ? "· Actual" : ""}
                      </h3>
                      <progress value={x.spent} max={c.budget} />
                      {line("Fondo aplicado", cop(x.spent))}
                      {line(
                        (i ? !c.fund : c.fund)
                          ? "Pérdida sin cubrir"
                          : "Apoyo sin financiar",
                        cop(x.gap),
                      )}
                      {line("Costo por persona", cop(x.per))}
                    </div>
                  ))}
                  {instructions}
                  {next(4, "Revisar precios")}
                </div>
                <div className="pa-stack">
                  <Flow r={r} budget={c.budget} />
                  {data}
                </div>
              </div>
            </>
          )}
          {tab === 4 && (
            <>
              <div className="pa-prices">
                {plans.map((p, i) => (
                  <button
                    key={i}
                    aria-pressed={i === c.plan}
                    onClick={() => edit({ plan: i, fee: p.base, unit: p.unit })}
                  >
                    <span>
                      {p.name}
                      {c.plan === i && <Check />}
                    </span>
                    <strong>{cop(p.base)}</strong>por mes + {cop(p.unit)} por
                    crédito
                    <p>
                      Hasta {p.limit} {i ? "programas" : "programa"} ·{" "}
                      {p.feature}
                    </p>
                  </button>
                ))}
              </div>
              <div className="pa-grid">
                <div className="pa-box">
                  <h2>Cotización de {plan.name}</h2>
                  <p>
                    Valores hipotéticos para un programa. Seleccionar de nuevo
                    un plan restablece sus tarifas. La demostración permite
                    probar todas las funciones.
                  </p>
                  {meter("fee", "Base mensual", 0, 6000000, 10000)}
                  {meter("unit", "Uso por crédito", 0, 5000, 100)}
                  {line("Facturación en " + c.term + " meses", cop(r.fees))}
                  {line("Margen B2B tras costos directos", cop(r.margin))}
                  <p>
                    Se descuentan $480.000 por mes y $1 millón por activación.
                    El aliado paga el servicio. No se generan cargos al vecino
                    ni se formaliza un contrato.
                  </p>
                  {next(5, "Ver propuesta e informe")}
                </div>
                {data}
              </div>
            </>
          )}
          {tab === 5 && (
            <>
              {hero}
              {totals}
              <div className="pa-grid">
                <Flow footprint r={r} budget={c.budget} />
                {data}
              </div>
              <div className="pa-box">
                <div className="pa-story">
                  <Portrait index={2} />
                  <h2>Una historia posible</h2>
                </div>
                <p>
                  {
                    [
                      "Lina podría comprar telas para completar un pedido y pagar el crédito al entregar las prendas.",
                      "Camilo podría reparar su bicicleta para seguir yendo al trabajo.",
                      "Ana podría reponer herramientas para atender a sus clientes.",
                      "Una familia podría cubrir los útiles escolares al inicio del semestre.",
                    ][groups.indexOf(c.group)]
                  }{" "}
                  Historia ficticia para ilustrar el uso del crédito.
                </p>
                <h3>Resultados observados · Sin datos</h3>
                {instructions}
                <p>
                  Proyección con pérdida del {c.loss.toLocaleString("es-CO")} %
                  por ciclo. Las cifras son ilustrativas y no demuestran impacto
                  causal.
                </p>
              </div>
            </>
          )}
          {tab === 6 && (
            <>
              <div className="pa-grid">
                {data}
                <div className="pa-box">
                  <h2>Reglas y responsabilidades</h2>
                  {instructions}
                  <p>
                    El aliado define el programa. El operador evalúa y
                    desembolsa. Las coberturas se aplican al cierre mensual y
                    terminan al agotarse el fondo o vencer el acuerdo. Las
                    pérdidas posteriores quedan fuera del convenio.
                  </p>
                  <p>
                    El costo por persona divide el gasto aplicado y la factura
                    B2B entre las personas estimadas. La primera pérdida cubre
                    capital. El apoyo por crédito compensa al operador por cada
                    desembolso.
                  </p>
                  <p>
                    Demostración local sin autenticación. Usa nombres ficticios.
                    La configuración se conserva en esta pestaña. Los archivos
                    exportados incluyen los nombres del programa y el aliado.
                  </p>
                </div>
              </div>
              <div className="pa-box">
                <div className="pa-between">
                  <h2>Movimientos proyectados</h2>
                  {exportButtons}
                </div>
                <div className="pa-scroll">
                  <table>
                    <thead>
                      <tr>
                        {[
                          "Mes",
                          "Créditos",
                          "Pérdida",
                          "Fondo aplicado",
                          "Saldo",
                          "Servicio B2B",
                        ].map((h) => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {r.rows.map((t) => (
                        <tr key={t.month}>
                          <td>{t.month}</td>
                          <td>{t.count}</td>
                          <td>{cop(t.lost)}</td>
                          <td>{cop(t.applied)}</td>
                          <td>{cop(t.left)}</td>
                          <td>{cop(t.license ?? 0)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
        <div className="pa-foot">
          <button
            onClick={() => {
              exit();
              window.scrollTo(0, 0);
            }}
          >
            <Landmark size={16} />
            Operaciones
          </button>
          <span>Datos ficticios · Sin movimientos reales</span>
          <button
            onClick={() => {
              save(start());
              filter("Todos");
              advance(0);
              go(0);
            }}
          >
            <RotateCcw size={15} />
            Restablecer demo
          </button>
        </div>
      </div>
    </div>
  );
}
