import { useState } from "react";
import {
  Sprout,
  Landmark,
  Handshake,
  ShieldCheck,
  Building2,
  ChevronRight,
  RefreshCcw,
  ArrowUpRight,
  TrendingUp,
  ChartPie,
} from "lucide-react";
import { blend, termsMix, stats } from "./mixta.mjs";
import { initial, project } from "./proyeccion.mjs";
import {
  Trend,
  Metric,
  Export,
  num,
  pct,
  money,
  short,
  Bars,
} from "./Graficas";
import { download } from "./Escenarios";
import "./mixta.css";

type Mix = typeof blend;
type Key = keyof Mix;
type Params = typeof initial;
type Props = {
  mix: Mix;
  update: (v: Mix) => void;
  p: Params;
  set: (v: Params) => void;
  go: (i: number) => void;
  mode: "equity" | "debt";
  switchMode: (v: "debt" | "equity") => void;
  reset: () => void;
};
const panes = [
  "Balance",
  "Primera pérdida",
  "Aliados",
  "Ingresos B2B",
  "Resistencia",
];
const months = Array.from({ length: 36 }, (_, i) => "Mes " + (i + 1));
const themes = ["#ffcf7e", "#91dfba", "#ff9e7b"];
function Sources({
  values,
  select,
}: {
  values: number[];
  select: (i: number) => void;
}) {
  const names = ["Margen B2B", "Primera pérdida", "Apoyo institucional"];
  const size = Math.max(...values.map(Math.abs), 1);
  return (
    <div className="mix-flow">
      <div>
        {names.map((name, i) => (
          <button key={name} onClick={() => select([3, 1, 2][i])}>
            <span>
              <i style={{ background: themes[i] }} />
              {name}
            </span>
            <b>{money(values[i])}</b>
          </button>
        ))}
      </div>
      <svg viewBox="0 0 240 200" preserveAspectRatio="none" aria-hidden="true">
        {values.map((v, i) => (
          <g key={i}>
            <path
              d={
                "M0 " +
                (32 + 68 * i) +
                " C90 " +
                (32 + 68 * i) +
                " 95 100 198 100"
              }
              stroke={themes[i]}
              opacity={v === 0 ? 0.16 : 0.46}
              strokeWidth={4 + 22 * Math.sqrt(Math.abs(v) / size)}
              fill="none"
            />
            <path
              className={v ? "mix-dash" : ""}
              d={
                "M0 " +
                (32 + 68 * i) +
                " C90 " +
                (32 + 68 * i) +
                " 95 100 198 100"
              }
              stroke={themes[i]}
              strokeDasharray="3 13"
              strokeWidth={v ? 3 : 0}
              fill="none"
            />
          </g>
        ))}
      </svg>
      <span className="mix-sprout">
        <Sprout size={32} />
      </span>
    </div>
  );
}
export function Mixta({
  mix: m,
  update,
  p,
  set,
  go,
  mode,
  switchMode,
  reset,
}: Props) {
  const [page, show] = useState(0),
    [month, focus] = useState(36),
    [series, plot] = useState<
      "recurring" | "result" | "cash" | "reserve" | "b2b"
    >("recurring");
  const a = project(p, "equity", m),
    b = project(p, "debt", m),
    r = mode === "debt" ? b : a,
    s = stats(r),
    row = r.months[month - 1];
  const summary = s.sum,
    covered = summary("covered"),
    support = summary("support");
  const trading = m.fee - m.service;
  const floor =
    row.interest -
    row.bad -
    row.operations -
    row.fixed -
    row.coupon -
    (row.setup ?? 0);
  const needed =
    floor >= 0 ? 0 : trading > 0 ? Math.ceil(-floor / trading) : null;
  const fields = (keys: Key[]) =>
    keys.map((k) => {
      const [label, lo, hi, step] = termsMix[k] as [
        string,
        number,
        number,
        number,
      ];
      const val = m[k];
      return (
        <label className="mix-field" key={k}>
          <span>
            {label}
            <b>{hi >= 1000 ? money(val) : num(val)}</b>
          </span>
          <input
            aria-label={label}
            type="range"
            min={lo}
            max={hi}
            step={step}
            value={val}
            onChange={(e) => {
              const n = +e.target.value;
              update({
                ...m,
                [k]: n,
                ...(k === "clients"
                  ? { maximum: Math.max(n, m.maximum) }
                  : k === "maximum"
                    ? { clients: Math.min(n, m.clients) }
                    : {}),
              });
            }}
          />
        </label>
      );
    });
  function open(i: number) {
    show(i);
    window.scrollTo(0, 0);
  }
  const when = (
    <label className="mix-field">
      <span>
        Mes de análisis <b>{month} / 36</b>
      </span>
      <input
        aria-label="Mes de análisis"
        type="range"
        min="1"
        max="36"
        value={month}
        onChange={(e) => focus(+e.target.value)}
      />
    </label>
  );
  const loss = (
    <label className="mix-field">
      <span>
        Pérdida de capital por ciclo <b>{pct(p.loss)}</b>
      </span>
      <input
        type="range"
        aria-label="Pérdida por ciclo"
        min="0"
        max="20"
        step=".1"
        value={p.loss}
        onChange={(e) => set({ ...p, loss: +e.target.value })}
      />
    </label>
  );
  const trend = (
    <div className="op-panel op-green">
      <h2>Trayectoria mensual</h2>
      <div className="op-tabs">
        {(["recurring", "result", "cash", "reserve", "b2b"] as const).map(
          (k) => (
            <button key={k} aria-pressed={k === series} onClick={() => plot(k)}>
              {
                {
                  recurring: "Sin ayudas",
                  result: "Resultado",
                  cash: "Caja",
                  reserve: "Fondo",
                  b2b: "B2B",
                }[k]
              }
            </button>
          ),
        )}
      </div>
      <Trend
        title={
          {
            recurring: "Resultado sin ayudas ni provisión",
            result: "Resultado con apoyos y provisión",
            cash: "Caja al cierre",
            reserve: "Fondo sin usar",
            b2b: "Facturación a empresas",
          }[series]
        }
        data={r.months.map((x) => x[series] ?? 0)}
        labels={months}
      />
    </div>
  );
  const metrics = (
    <div className="op-metrics">
      <Metric
        icon={TrendingUp}
        label="Resultado a 36 meses"
        value={short(summary("result"))}
        sub="Con ayudas y provisión"
        open={() => open(4)}
      />
      <Metric
        icon={Building2}
        label="Margen B2B"
        value={short(s.net)}
        sub="36 meses · Tras costos directos"
        tone={2}
        open={() => open(3)}
      />
      <Metric
        icon={ShieldCheck}
        label="Pérdida cubierta"
        value={short(covered)}
        sub={
          s.depletion
            ? "Fondo agotado en mes " + s.depletion
            : money(r.end.reserve) + " sin usar"
        }
        tone={3}
        open={() => open(1)}
      />
      <Metric
        icon={ChartPie}
        label="Año 3 sin ayudas"
        value={short(s.year)}
        sub={s.good + " de 12 meses sin déficit¹"}
        tone={1}
        open={() => open(4)}
      />
    </div>
  );
  const tests: [string, Params, Mix][] = [
    ["Plan actual", p, m],
    ["Sin fondo ni subsidio", p, { ...m, limit: 0, term: 0 }],
    ["Tarifa B2B un 10 % menor", p, { ...m, fee: m.fee * 0.9 }],
    ["Sin contratos B2B", p, { ...m, until: 0 }],
    [
      "Salida de aliados tras el año 1",
      p,
      {
        ...m,
        limit: Math.min(12, m.limit),
        term: Math.min(12, m.term),
        until: Math.min(12, m.until),
      },
    ],
    ["Pérdida +2 puntos", { ...p, loss: Math.min(20, p.loss + 2) }, m],
    ["Solo crédito", p, { ...m, limit: 0, term: 0, until: 0 }],
  ];
  const compare = (
    <div className="op-panel">
      <h2>Si cambia el apoyo</h2>
      <p>
        Se vuelve a calcular el volumen que permite la caja en cada caso. El
        resultado suma 36 meses después de la provisión.
      </p>
      <div className="op-scroll">
        <table>
          <thead>
            <tr>
              <th>Escenario</th>
              <th>Créditos</th>
              <th>Resultado</th>
              <th>Caja final</th>
              <th>Cobros del aportante</th>
              <th>
                {mode === "debt" ? "Principal pendiente" : "Valor patrimonial"}
              </th>
            </tr>
          </thead>
          <tbody>
            {tests.map(([name, assumptions, config]) => {
              const test = project(assumptions, mode, config);
              return (
                <tr key={name}>
                  <td>
                    <b>{name}</b>
                  </td>
                  <td>{num(test.total)}</td>
                  <td
                    className={
                      stats(test).sum("result") < 0 ? "mix-red" : "mix-positive"
                    }
                  >
                    {money(stats(test).sum("result"))}
                  </td>
                  <td>{money(test.end.cash)}</td>
                  <td>{money(test.end.cumulative)}</td>
                  <td>
                    {money(
                      mode === "debt" ? test.end.outstanding : test.end.value,
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
  return (
    <>
      <div className="op-top">
        <div>
          <small>ESTRATEGIA　/　36 MESES</small>
          <h1>Financiación mixta</h1>
        </div>
        <div className="op-actions">
          <button
            className="op-link"
            onClick={() => {
              reset();
              focus(36);
              plot("recurring");
            }}
          >
            <RefreshCcw size={15} />
            Restablecer
          </button>
          <Export run={() => download(a, b, p, m)} />
        </div>
      </div>
      <div className="op-between mix-navigation">
        <div className="op-tabs">
          {panes.map((n, i) => (
            <button key={n} aria-pressed={page === i} onClick={() => open(i)}>
              {n}
            </button>
          ))}
        </div>
        <div className="op-tabs">
          {(["debt", "equity"] as const).map((k) => (
            <button
              key={k}
              onClick={() => switchMode(k)}
              aria-pressed={k === mode}
            >
              {k === "debt" ? "Préstamo" : "Participación"}
            </button>
          ))}
        </div>
      </div>
      <p className="op-note">
        Simulación en COP · Operador con {money(p.equity)} y aporte de{" "}
        {money(p.contribution)}. Acuerdos hipotéticos. Sin cargos adicionales al
        vecino.
      </p>
      {page === 0 && (
        <>
          {metrics}
          <div className="op-two">
            <div className="op-panel op-green mix-sources">
              <div className="op-between">
                <h2>Fuentes de sostenibilidad</h2>
                <small>Acumulado · 36 meses</small>
              </div>
              <Sources values={[s.net, covered, support]} select={open} />
              <div className="op-between mix-equation">
                <span>
                  Crédito y estructura
                  <b>{money(summary("recurring") - s.net)}</b>
                </span>
                <span>
                  Provisión<b>{money(-summary("provision"))}</b>
                </span>
                <span>
                  Resultado final<b>{money(summary("result"))}</b>
                </span>
              </div>
            </div>
            <div className="op-panel mix-path">
              <h2>Convenios simulados</h2>
              {[
                ["Fondo de primera pérdida", money(m.reserve) + " de reserva"],
                ["Aliado institucional", money(m.budget) + " de presupuesto"],
                ["Licencias B2B", r.end.active + " clientes al cierre"],
              ].map(([name, detail], i) => {
                const Icon = [ShieldCheck, Handshake, Building2][i];
                return (
                  <button key={name} onClick={() => open(i + 1)}>
                    <i>
                      <Icon size={20} />
                    </i>
                    <span>
                      {name}
                      <small>{detail}</small>
                    </span>
                    <ChevronRight size={16} />
                  </button>
                );
              })}
              <button className="op-btn" onClick={() => open(4)}>
                Probar salida de aliados
                <ArrowUpRight size={17} />
              </button>
            </div>
          </div>
          <div className="op-two">
            {trend}
            <div className="op-panel">
              <h2>¿Se sostiene la operación?</h2>
              <p>
                ¹ El año 3 cierra con {money(s.year)} antes de provisión,
                excluyendo el subsidio y la cobertura, con el volumen del plan
                actual.
              </p>
              <p>
                {s.first
                  ? "Desde el mes " +
                    s.first +
                    " se observan tres meses consecutivos sin déficit operativo."
                  : "No se registran tres meses seguidos sin déficit operativo."}
              </p>
              <p>
                {r.firstGap
                  ? "Falta caja desde el mes " + r.firstGap + "."
                  : "Sin suspensión de originaciones por déficit al cierre mensual."}
              </p>
              <button className="op-link" onClick={() => go(6)}>
                Editar la proyección <ChevronRight size={16} />
              </button>
              <button className="op-link" onClick={() => go(7)}>
                Ver pagos al aportante <ChevronRight size={16} />
              </button>
            </div>
          </div>
          {compare}
        </>
      )}
      {page === 1 && (
        <>
          <div className="op-two">
            <div className="op-panel op-green">
              <h2>¿Quién absorbe las pérdidas?</h2>
              <div className="mix-big">
                <small>Capital perdido · 36 meses</small>
                <strong>{money(summary("bad"))}</strong>
              </div>
              <div className="mix-layer">
                <i
                  style={{
                    width: (100 * covered) / (summary("bad") || 1) + "%",
                  }}
                />
              </div>
              <div className="op-between mix-equation">
                <span>
                  Fondo de primera pérdida<b>{money(covered)}</b>
                </span>
                <span>
                  Operador<b>{money(summary("uncovered"))}</b>
                </span>
              </div>
              <p>
                {s.depletion
                  ? "La reserva se agota en el mes " + s.depletion + "."
                  : "Saldo sin usar al cierre · " +
                    money(r.end.reserve) +
                    "."}{" "}
                El fondo solo compensa principal perdido durante su vigencia. No
                garantiza pagos al inversionista.
              </p>
            </div>
            <div className="op-panel">
              <h2>Configura el fondo</h2>
              {fields(["reserve", "coverage", "limit"])}
              {loss}
            </div>
          </div>
          <div className="op-two">
            <div className="op-panel">
              <h2>Aplicación mensual</h2>
              {when}
              <Bars
                rows={[
                  ["Pérdida de capital", row.bad],
                  ["Cubierta por el fondo", row.covered ?? 0],
                  ["A cargo del operador", row.uncovered ?? 0],
                  ["Fondo sin utilizar", row.reserve ?? 0],
                ]}
              />
              <p>
                {month > m.limit
                  ? "Vigencia terminada. El remanente queda fuera de la caja operativa."
                  : "Los reembolsos llegan al cierre del mes y se limitan al saldo del fondo."}
              </p>
            </div>
            <div className="op-panel op-green">
              <Trend
                title="Saldo restringido al cierre"
                data={r.months.map((x) => x.reserve ?? 0)}
                labels={months}
                accent="#a4e5c8"
              />
            </div>
          </div>
        </>
      )}
      {page === 2 && (
        <>
          <div className="op-two">
            <div className="op-panel op-green">
              <h2>Apoyo por desembolso</h2>
              <div className="mix-big">
                <small>Transferencias del aliado · 36 meses</small>
                <strong>{money(support)}</strong>
              </div>
              <div className="mix-layer">
                <i style={{ width: (100 * support) / (m.budget || 1) + "%" }} />
              </div>
              <div className="mix-equation op-between">
                <span>
                  Compromiso máximo<b>{money(m.budget)}</b>
                </span>
                <span>
                  Presupuesto sin usar<b>{money(r.end.remaining ?? 0)}</b>
                </span>
              </div>
              <p>
                {s.grantEnd
                  ? "Presupuesto agotado en el mes " + s.grantEnd + "."
                  : "El apoyo termina al cierre del mes " + m.term + "."}{" "}
                Cada transferencia se limita a los créditos desembolsados y al
                presupuesto restante.
              </p>
            </div>
            <div className="op-panel">
              <h2>Convenio institucional</h2>
              {fields(["grant", "budget", "term"])}
            </div>
          </div>
          <div className="op-two">
            <div className="op-panel op-green">
              <Trend
                title="Aporte institucional por mes"
                labels={months}
                data={r.months.map((x) => x.support ?? 0)}
              />
            </div>
            <div className="op-panel">
              <h2>Seguimiento del convenio</h2>
              {when}
              <Bars
                rows={[
                  [
                    "Apoyo solicitado",
                    month <= m.term ? row.count * m.grant : 0,
                  ],
                  ["Reconocido", row.support ?? 0],
                  ["Presupuesto restante", row.remaining ?? 0],
                ]}
              />
              <p>
                {num(row.count)} créditos financiados en este mes. La ayuda no
                modifica las cuotas.
              </p>
            </div>
          </div>
        </>
      )}
      {page === 3 && (
        <>
          <div className="op-pair">
            <div className="op-stack">
              <div className="op-panel op-green">
                <h2>Licencias para instituciones</h2>
                <div className="mix-big">
                  <small>Margen B2B en 36 meses</small>
                  <strong>{money(s.net)}</strong>
                </div>
                <div className="mix-equation op-between">
                  <span>
                    Ingresos<b>{money(summary("b2b"))}</b>
                  </span>
                  <span>
                    Servicio y altas
                    <b>{money(summary("service") + summary("setup"))}</b>
                  </span>
                </div>
                <p>
                  Contratos independientes de plataforma y acompañamiento. El
                  cliente institucional paga la licencia. Se supone recaudo
                  completo al cierre del mes.
                </p>
              </div>
              <div className="op-panel">
                <h2>Equilibrio sin ayudas</h2>
                {when}
                <p>
                  {needed === null
                    ? "Cada licencia aporta un margen nulo o negativo."
                    : needed +
                      " clientes necesarios frente a " +
                      row.active +
                      " activos, manteniendo el costo de altas y la operación del mes."}
                </p>
                <Bars
                  rows={[
                    ["Facturación", row.b2b ?? 0],
                    ["Prestación del servicio", -(row.service ?? 0)],
                    ["Altas", -(row.setup ?? 0)],
                    [
                      "Resultado de toda la operación sin ayudas",
                      row.recurring ?? 0,
                    ],
                  ]}
                />
              </div>
            </div>
            <div className="op-panel">
              <h2>Modelo comercial</h2>
              {fields([
                "clients",
                "interval",
                "maximum",
                "fee",
                "service",
                "setup",
                "until",
              ])}
            </div>
          </div>
          <div className="op-panel op-green">
            <Trend
              title="Margen mensual de las licencias"
              labels={months}
              data={r.months.map(
                (x) => (x.b2b ?? 0) - (x.service ?? 0) - (x.setup ?? 0),
              )}
            />
          </div>
        </>
      )}
      {page === 4 && (
        <>
          {compare}
          <div className="op-two">
            {trend}
            <div className="op-panel">
              <h2>Prueba de continuidad</h2>
              {loss}
              {fields(["until", "term", "limit"])}
              <p>
                Los meses de vigencia se cuentan desde el inicio. Cero elimina
                el apoyo desde el primer mes.
              </p>
            </div>
          </div>
          <p className="op-note">
            El resultado del año 3 sin ayudas usa el volumen del plan. Al quitar
            los convenios desde el inicio, también pueden cambiar los
            desembolsos y el saldo de cartera.
          </p>
        </>
      )}
      <div className="op-panel mix-links">
        <span>
          <Landmark size={19} />{" "}
          {mode === "debt"
            ? "Préstamo al operador"
            : "Participación patrimonial"}{" "}
          · {money(r.end.cumulative)} en pagos estimados
        </span>
        <button className="op-link" onClick={() => go(7)}>
          Comparar aportes <ArrowUpRight size={16} />
        </button>
      </div>
      <p className="op-note">
        Ningún convenio está firmado en esta simulación. La reserva restringida
        no se suma al capital para prestar. Las proyecciones no son una oferta y
        el aporte puede perderse.
      </p>
    </>
  );
}
