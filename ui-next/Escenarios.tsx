import { blend, mixHeadings, termsMix } from "./mixta.mjs";
import { useState } from "react";
import {
  Banknote,
  Wallet,
  Landmark,
  ChartNoAxesCombined,
  SlidersHorizontal,
  ChevronDown,
  TriangleAlert,
  HandCoins,
} from "lucide-react";
import { initial, inputs, cases, project, valid } from "./proyeccion.mjs";
import {
  Trend,
  Metric,
  Export,
  csv,
  num,
  pct,
  short,
  money,
  Bars,
} from "./Graficas";
import { Barrio } from "./Barrio";
import { Viabilidad } from "./ViabilidadPrestamo";
import { EquilibrioInstitucional } from "./EquilibrioInstitucional";
type Params = typeof initial;
type Key = keyof Params;
type Mode = "equity" | "debt";
type Run = ReturnType<typeof project>;
const title = { equity: "Participación", debt: "Préstamo al operador" };
const names = {
  Base: "Base",
  Adverso: "Adverso",
  Eficiente: "Eficiente",
  ConAliado: "Con aliado",
};
const list = Object.keys(cases) as (keyof typeof cases)[];
const labels = Array.from({ length: 36 }, (_, i) => "Mes " + (i + 1));
function Field({
  k,
  p,
  update,
}: {
  k: Key;
  p: Params;
  update: (k: Key, n: number) => void;
}) {
  const [label, min, max, step] = inputs[k] as [string, number, number, number];
  const [raw, write] = useState<string | null>(null);
  const v = raw ?? p[k],
    allowed = valid({ ...p, [k]: Number(v) }) && v !== "";
  return (
    <label className="op-field">
      {label}
      {k === "weeks" || k === "principal" ? (
        <select value={p[k]} onChange={(e) => update(k, +e.target.value)}>
          {(k === "weeks" ? [4, 5, 8] : [200000, 300000, 400000]).map((o) => (
            <option key={o} value={o}>
              {k === "weeks" ? o : money(o)}
            </option>
          ))}
        </select>
      ) : (
        <>
          <input
            type="number"
            aria-invalid={!allowed}
            min={min}
            max={max}
            step={step}
            value={v}
            onChange={(e) => {
              const s = e.target.value;
              write(s);
              if (s !== "" && valid({ ...p, [k]: +s })) update(k, +s);
            }}
            onBlur={() => write(null)}
          />
          {!allowed && (
            <small>
              Usa un valor entre {num(min)} y {num(max)}. Se conserva el
              anterior.
            </small>
          )}
        </>
      )}
    </label>
  );
}
export function download(a: Run, b: Run, p: Params, mix?: typeof blend) {
  const headings = [
    "Modalidad",
    "Mes",
    "Caja inicial",
    "Demanda",
    "Créditos",
    "Negocios",
    "Desembolso",
    "Capital recaudado",
    "Intereses cobrados",
    "Pérdidas",
    "Operación",
    "Apoyo",
    "Fijos",
    "Interés causado al inversionista",
    "Provisión",
    "Resultado",
    "Cartera",
    "Caja final",
    "Interés pendiente",
    "Interés pagado",
    "Capital devuelto",
    "Principal pendiente",
    "Reparto total",
    "Distribución individual",
    "Recibido",
    "Acumulado",
    "Valor patrimonial estimado",
    "Originación suspendida",
    ...(mix ? mixHeadings : []),
  ];
  csv("Entrevecinos-36-meses", [
    headings,
    ...[a, b].flatMap((r) =>
      r.months.map((m) => [
        title[r.mode as Mode],
        ...Object.values(m).map((v) =>
          typeof v === "boolean" ? (v ? "Sí" : "No") : Number(v),
        ),
      ]),
    ),
    [],
    ["Hipótesis", "Valor"],
    ...(Object.keys(p) as Key[]).map((k) => [
      String(inputs[k][0]),
      String(p[k]).replace(".", ","),
    ]),
    ...(mix
      ? (Object.keys(mix) as (keyof typeof blend)[]).map((k) => [
          String(termsMix[k][0]),
          mix[k],
        ])
      : []),
  ]);
}
function Breakdown({ run }: { run: Run }) {
  const debt = run.mode === "debt";
  return (
    <div className="op-scroll">
      <table>
        <thead>
          <tr>
            <th>Año</th>
            <th>Resultado negocio</th>
            <th>{debt ? "Interés pagado" : "Distribuciones"}</th>
            <th>{debt ? "Principal pagado" : "Valor estimado"}</th>
            <th>Recibido en el año</th>
          </tr>
        </thead>
        <tbody>
          {[1, 2, 3].map((y) => {
            const rows = run.months.slice((y - 1) * 12, y * 12);
            const sum = (
              k:
                | "result"
                | "distribution"
                | "paidInterest"
                | "principalBack"
                | "received",
            ) => rows.reduce((a, r) => a + r[k], 0);
            return (
              <tr key={y}>
                <td>Año {y}</td>
                <td>{money(sum("result"))}</td>
                <td>{money(sum(debt ? "paidInterest" : "distribution"))}</td>
                <td>{money(debt ? sum("principalBack") : rows[11].value)}</td>
                <td>
                  <b>{money(sum("received"))}</b>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
export function Escenarios({
  mix,
  activate,
  mode,
  switchMode,
  editMix,
  invest,
  p,
  set,
  scenario,
  choose,
}: {
  mix?: typeof blend;
  activate: (v: boolean) => void;
  mode: Mode;
  switchMode: (v: Mode) => void;
  editMix?(): void;
  invest: boolean;
  p: Params;
  set: (p: Params) => void;
  scenario: string;
  choose: (s: string) => void;
}) {
  const visible = mix ? list.filter((k) => k !== "ConAliado") : list;
  const [metric, chart] = useState<"cash" | "book" | "count" | "result">(
    "book",
  );
  const a = project(p, "equity", mix),
    b = project(p, "debt", mix),
    run = mode === "debt" ? b : a;
  const debt = mode === "debt",
    r = run.end;
  function change(k: Key, n: number) {
    set({ ...p, [k]: n });
    choose("Personalizado");
  }
  function model(k: keyof typeof cases) {
    return {
      ...initial,
      ...cases[k],
      contribution: p.contribution,
      valuation: p.valuation,
      rate: p.rate,
      payout: p.payout,
    };
  }
  function preset(k: keyof typeof cases) {
    set(model(k));
    choose(names[k]);
  }
  const fields = (keys: Key[]) =>
    keys.map((k) => <Field key={k} k={k} p={p} update={change} />);
  const metricNames = {
    cash: "Caja proyectada",
    book: "Cartera de capital",
    count: "Créditos desembolsados",
    result: "Resultado mensual",
  };
  const gap = run.firstGap;
  const checks = (
    <details className="op-panel op-help">
      <summary>
        Cómo se estima y qué riesgos hay
        <ChevronDown />
      </summary>
      <p>
        Simulación de una operación nueva con 52 semanas al año, sin cartera
        inicial. El aporte entra una vez en el mes cero. El crecimiento
        compuesto aumenta la demanda. El efectivo disponible, la reserva y los
        pagos limitan la originación. Se usa el motor V10 con tasas de estudio
        de 24 % y 40 % EA, constantes por hipótesis durante 36 meses. Los topes
        futuros se desconocen.
      </p>
      <p>
        Se descuenta la pérdida de cada cobro de capital e interés. Los costos
        unitarios se pagan al originar. El apoyo de aliados es hipotético. La
        provisión anual se estima sobre el resultado positivo de cada año y no
        es una liquidación tributaria. La caja negativa indica una necesidad de
        financiación y suspende nuevas colocaciones.
      </p>
      <p>
        Préstamo al operador con interés mensual equivalente a la tasa EA, sin
        capitalizar atrasos. Primero se cubren los gastos y después los
        intereses hasta donde alcance la caja. El principal se intenta devolver
        al mes 36. Se reserva caja para este pago durante las últimas semanas.
        No hay recuperación posterior modelada.
      </p>
      <p>
        Participación = aporte / (valoración previa + aporte). Al cierre de cada
        año se aplica el porcentaje de reparto a utilidades retenidas después de
        pérdidas. Se conserva la reserva y un mes de costos fijos. El valor
        estimado aplica tu participación a la caja más la cartera neta de
        pérdida, con mínimo de cero. No se supone venta, rescate ni devolución
        del aporte. La valoración previa puede diferir del patrimonio.
      </p>
      <p>
        Son escenarios alternativos, antes de impuestos del aportante. Sin
        garantías, dilución, costos de salida ni negociación secundaria. Puede
        perderse todo el capital. No se reciben recursos. Antes de una operación
        real se deben validar el vehículo, las autorizaciones y los acuerdos
        aplicables.{" "}
        <a
          href="https://www.superfinanciera.gov.co/publicaciones/10115001/superfinanciera-presenta-guias-practicas-sobre-financiacion-colaborativa-en-colombia/"
          target="_blank"
          rel="noreferrer"
        >
          Guía de la SFC ↗
        </a>
      </p>
    </details>
  );
  return (
    <>
      <div className="op-top">
        <div>
          <small>
            {invest ? "SIMULADOR DE APORTES" : "PLANEACIÓN"} · 36 MESES
          </small>
          <h1>
            {invest ? "Tu aporte en Entrevecinos" : "Crecimiento a 36 meses"}
          </h1>
        </div>
        <Export run={() => download(a, b, p, mix)} />
      </div>
      <div className="mix-toggle">
        <button
          role="switch"
          aria-checked={!!mix}
          onClick={() => activate(!mix)}
        >
          <i />
          Financiación mixta
        </button>
        <span>
          {mix
            ? "Fondo de " +
              money(mix.reserve) +
              " · Apoyo hasta " +
              money(mix.budget) +
              " · Licencia de " +
              money(mix.fee) +
              " por mes"
            : "Sin fondo restringido ni licencias B2B"}
        </span>
        {mix && editMix && (
          <button className="op-link" onClick={editMix}>
            Editar convenios
          </button>
        )}
      </div>
      <div className="op-between op-scenarios">
        <div className="op-tabs">
          {visible.map((k) => (
            <button
              key={k}
              aria-pressed={scenario === names[k]}
              onClick={() => preset(k)}
            >
              {names[k]}
            </button>
          ))}
        </div>
        <button
          className="op-link"
          onClick={() => {
            set(initial);
            choose("Base");
          }}
        >
          Restablecer operación
        </button>
      </div>
      <p className="op-note">
        {scenario} · Hipótesis editables en COP.{" "}
        {scenario === "Con aliado"
          ? "Incluye un aporte externo hipotético de $12.000 por crédito. "
          : ""}
        {invest
          ? "Puedes perder todo tu aporte. Simulación educativa, sin oferta ni pagos reales."
          : "La proyección parte de una operación nueva, separada de la cartera de prueba."}
      </p>
      <div className="op-split">
        <div className="op-panel op-inputs" id="supuestos">
          <h2>
            <SlidersHorizontal size={20} /> Supuestos
          </h2>
          <div className="op-fields">{fields(["contribution", "equity"])}</div>
          <input
            aria-label="Ajustar aporte"
            type="range"
            min="1000000"
            max="1000000000"
            step="1000000"
            value={p.contribution}
            onChange={(e) => change("contribution", +e.target.value)}
          />
          <div className="op-fields">
            {fields(invest ? ["rate", "payout"] : ["volume", "growth"])}
          </div>
          {invest && fields(["valuation"])}
          <details open={!invest}>
            <summary>
              Operación y riesgo <ChevronDown />
            </summary>
            <div className="op-fields">
              {fields([
                ...((invest
                  ? ["volume", "growth"]
                  : ["rate", "payout", "valuation"]) as Key[]),
                "principal",
                "weeks",
                "share",
                "loss",
                "unit",
                "fixed",
                "buffer",
                ...(mix ? [] : (["subsidy"] as Key[])),
                "provision",
              ])}
            </div>
          </details>
          <p className="op-note">
            Los escenarios conservan tu aporte, tasa, valoración y reparto.
            Restablecen los demás supuestos.
          </p>
        </div>
        <div className="op-stack">
          <button
            className="op-link op-skip"
            onClick={() =>
              document.getElementById("supuestos")?.scrollIntoView()
            }
          >
            Editar aporte de {money(p.contribution)}{" "}
            <SlidersHorizontal size={17} />
          </button>
          <div className="op-tabs op-modes">
            {(["debt", "equity"] as Mode[]).map((k) => (
              <button
                key={k}
                aria-pressed={mode === k}
                onClick={() => switchMode(k)}
              >
                {k === "debt" ? (
                  <Landmark size={17} />
                ) : (
                  <HandCoins size={17} />
                )}
                {title[k]}
              </button>
            ))}
          </div>
          {invest ? (
            <div className="op-banner">
              <Barrio />
              <div>
                <small>Efectivo estimado en 36 meses</small>
                <strong aria-live="polite">{money(r.cumulative)}</strong>
                <p>
                  {debt
                    ? "Incluye " +
                      money(r.principalBack) +
                      " de capital devuelto."
                    : "Solo distribuciones. Participación estimada de " +
                      pct(a.ownership * 100) +
                      "."}
                </p>
              </div>
            </div>
          ) : (
            <div className="op-panel op-green">
              <div className="op-tabs">
                {(["book", "cash", "count", "result"] as const).map((k) => (
                  <button
                    key={k}
                    aria-pressed={metric === k}
                    onClick={() => chart(k)}
                  >
                    {
                      {
                        book: "Cartera",
                        cash: "Caja",
                        count: "Créditos",
                        result: "Resultado",
                      }[k]
                    }
                  </button>
                ))}
              </div>
              <Trend
                title={metricNames[metric]}
                data={run.months.map((m) => m[metric])}
                labels={labels}
                format={metric === "count" ? num : short}
                detail={metric === "count" ? num : money}
              />
            </div>
          )}
          <div className="op-pair">
            {invest ? (
              <>
                <Metric
                  icon={Banknote}
                  label={
                    debt ? "Intereses recibidos" : "Valor patrimonial estimado"
                  }
                  value={money(debt ? r.cumulative - r.principalBack : r.value)}
                  sub={
                    debt
                      ? "Intereses cobrados en 36 meses"
                      : "Sin venta ni pago en efectivo"
                  }
                />
                <Metric
                  icon={Wallet}
                  label={
                    debt ? "Capital sin devolver" : "Cambio patrimonial y pagos"
                  }
                  value={money(debt ? r.outstanding : a.change)}
                  sub={
                    debt
                      ? "Principal pendiente en el mes 36"
                      : "Valor y pagos menos el aporte"
                  }
                  tone={1}
                />
              </>
            ) : (
              <>
                <Metric
                  label="Créditos en 36 meses"
                  value={num(run.total)}
                  sub={num(r.count) + " en el último mes"}
                  icon={ChartNoAxesCombined}
                />
                <Metric
                  label="Caja al mes 36"
                  value={money(r.cash)}
                  icon={Wallet}
                  sub="Tras pagos al aportante"
                  tone={1}
                />
              </>
            )}
          </div>
        </div>
      </div>
      {(gap || (debt && run.unpaid > 0.01)) && (
        <div className="op-warn">
          <TriangleAlert size={19} />
          <span>
            {gap
              ? "Desde el mes " +
                gap +
                " hay un faltante y se suspenden nuevas colocaciones. "
              : ""}
            {debt && run.unpaid > 0.01
              ? "Al mes 36 faltan " +
                money(r.outstanding) +
                " de principal y " +
                money(r.arrears) +
                " de intereses."
              : ""}
          </span>
        </div>
      )}
      {invest && debt && <Viabilidad run={b} p={p} mix={mix} />}
      {invest && <EquilibrioInstitucional />}
      {invest && (
        <div className="op-panel">
          <h2>Dos formas de aportar</h2>
          <p className="op-note">
            Mismo aporte de {money(p.contribution)} en dos escenarios separados.
            El valor estimado de la participación no es efectivo recibido.
          </p>
          <div className="op-scroll">
            <table>
              <thead>
                <tr>
                  <th>Modalidad</th>
                  <th>Interés o reparto</th>
                  <th>Capital devuelto</th>
                  <th>Efectivo recibido</th>
                  <th>Recibido menos aporte</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Préstamo · {pct(p.rate)} EA</td>
                  <td>{money(b.end.cumulative - b.end.principalBack)}</td>
                  <td>{money(b.end.principalBack)}</td>
                  <td>{money(b.end.cumulative)}</td>
                  <td>{money(b.net)}</td>
                </tr>
                <tr>
                  <td>Participación · {pct(100 * a.ownership)}</td>
                  <td>{money(a.end.cumulative)}</td>
                  <td>Sin salida</td>
                  <td>{money(a.end.cumulative)}</td>
                  <td>{money(a.net)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="op-note">
            Interés mensual del ejemplo · {money(b.coupon)}. TIR anual del
            préstamo según los cobros simulados ·{" "}
            {b.irr === null ? "sin cobros" : pct(100 * b.irr)}. Excluye el saldo
            impago. Devolución prevista al mes 36, sujeta a caja. Las
            distribuciones dependen de utilidades y liquidez.
          </p>
        </div>
      )}
      {invest ? (
        <div className="op-panel op-green">
          <Trend
            data={run.months.map((m) => m.cumulative)}
            labels={labels}
            title="Efectivo acumulado"
            footer={title[mode] + " · Incluye solo los pagos simulados"}
          />
        </div>
      ) : (
        <div className="op-two">
          <div className="op-panel">
            <h2>Operación del mes 36</h2>
            <Bars
              rows={[
                ["Interés cobrado", r.interest],
                ["Apoyo externo", r.subsidy + (r.support ?? 0)],
                ...(mix
                  ? ([
                      ["Cobertura", r.covered ?? 0],
                      [
                        "Margen B2B",
                        (r.b2b ?? 0) - (r.service ?? 0) - (r.setup ?? 0),
                      ],
                    ] as [string, number][])
                  : []),
                ["Pérdida de capital", -r.bad],
                ["Operación y fijos", -r.operations - r.fixed],
                ["Interés al aportante", -r.coupon],
                ["Provisión anual", -r.provision],
                ["Resultado", r.result],
              ]}
            />
          </div>
          <div className="op-panel">
            <h2>Demanda y liquidez</h2>
            <Bars
              rows={[
                ["Solicitudes", r.demand, num(r.demand)],
                ["Créditos financiados", r.count, num(r.count)],
                ["Para negocios", r.urban, num(r.urban)],
              ]}
            />
            <p>
              La caja disponible y la reserva limitan los desembolsos. La
              demanda sin cubrir en el mes 36 es de {num(r.demand - r.count)}{" "}
              créditos.
            </p>
          </div>
        </div>
      )}
      <div className="op-panel">
        <h2>Pagos por año · {title[mode]}</h2>
        <Breakdown run={run} />
      </div>
      {invest && (
        <div className="op-panel">
          <h2>¿Qué pasa si cambia la operación?</h2>
          <p className="op-note">
            Casos de referencia con tu aporte, tasa, valoración y reparto
            actuales.{" "}
            {mix
              ? "Cada escenario usa los convenios activos."
              : "El escenario con aliado supone $12.000 externos por crédito."}
          </p>
          <div className="op-scroll">
            <table>
              <thead>
                <tr>
                  <th>Escenario</th>
                  <th>Cobros del préstamo</th>
                  <th>Principal pendiente</th>
                  <th>TIR anual del préstamo</th>
                  <th>Distribuciones al socio</th>
                  <th>Participación al cierre¹</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((k) => {
                  const q = model(k),
                    d = project(q, "debt", mix),
                    e = project(q, "equity", mix);
                  return (
                    <tr key={k}>
                      <td>{names[k]}</td>
                      <td>{money(d.end.cumulative)}</td>
                      <td>{money(d.end.outstanding)}</td>
                      <td>
                        {d.irr === null ? "Sin cobros" : pct(d.irr * 100)}
                      </td>
                      <td>{money(e.end.cumulative)}</td>
                      <td>{money(e.end.value)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="op-note">
            ¹ Estimación contable sin venta. La TIR anualiza los pagos mensuales
            recibidos frente al aporte inicial y puede ser negativa.
          </p>
        </div>
      )}
      {mix && (
        <div className="op-panel">
          <h2>Convenios hipotéticos</h2>
          <p>
            Se cubre el {mix.coverage} % de las pérdidas de principal hasta
            consumir {money(mix.reserve)} o llegar al mes {mix.limit}. El apoyo
            de {money(mix.grant)} por crédito se limita a {money(mix.budget)} y{" "}
            {mix.term} meses. No se suma el subsidio anterior.
          </p>
          <p>
            Licencias hasta el mes {mix.until}. {mix.clients} clientes iniciales
            y un alta cada {mix.interval} meses hasta {mix.maximum}. Cada
            licencia de {money(mix.fee)} tiene costos de {money(mix.service)} al
            mes y {money(mix.setup)} por alta. Se asume cobro completo.
          </p>
        </div>
      )}
      {checks}
    </>
  );
}
