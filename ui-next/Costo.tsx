import { useState } from "react";
import {
  ShieldCheck,
  ArrowUpRight,
  ChevronDown,
  TriangleAlert,
  ReceiptText,
  ChartColumn,
  Store,
  House,
} from "lucide-react";
import {
  assess,
  catalog,
  colombiaDay,
  purposes,
} from "../backend/domain/credit-engine-state.mjs";
import { base, economy } from "./economia.mjs";
import type { loanDetails } from "../backend/domain/v10-state.mjs";
import "./costo.css";
type Plan = ReturnType<typeof loanDetails>;
const cop = (n: number) =>
  (n < 0 ? "−" : "") + "$" + Math.round(Math.abs(n)).toLocaleString("es-CO");
const pct = (n: number) =>
  n.toLocaleString("es-CO", {
    style: "percent",
    minimumFractionDigits: 2,
    maximumFractionDigits: 3,
  });
function short(s: string) {
  return new Date(s).toLocaleDateString("es-CO", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
  });
}
export function Destino({
  zone,
  choose,
}: {
  zone: string;
  choose: (v: string) => void;
}) {
  return (
    <div className="fc-choice">
      {[
        ["personal", "Personal"],
        ["urbana", "Negocio urbano"],
        ["rural", "Otra zona"],
      ].map(([v, label]) => (
        <button key={v} aria-pressed={zone === v} onClick={() => choose(v)}>
          {label}
        </button>
      ))}
    </div>
  );
}
export function CostCard({ plan: p }: { plan: Plan }) {
  const [step, select] = useState(0);
  const i = Math.min(step, p.weeks - 1);
  const row = p.schedule[i],
    rule = catalog[p.segment as "urbano" | "consumo"];
  return (
    <section className="fc">
      <div className="fc-total">
        <div className="between">
          <span>{rule.name}</span>
          {p.zone === "personal" ? <House /> : <Store />}
        </div>
        <small>{p.weeks} cuotas semanales de</small>
        <strong key={p.installment}>{cop(p.installment)}</strong>
        <div className="fc-ticks" aria-hidden>
          {p.schedule.map((a) => (
            <i key={a.number} />
          ))}
        </div>
        <div className="between">
          <span>Recibes {cop(p.amount)}</span>
          <b>{pct(p.ea)} EA</b>
        </div>
      </div>
      <div className="fc-note">
        <div>
          Interés total <b>{cop(p.interest)}</b>
        </div>
        <div>
          Plataforma y otros cargos <b>{cop(p.fees)}</b>
        </div>
        <div>
          Total a pagar <b>{cop(p.total)}</b>
        </div>
      </div>
      <details>
        <summary>
          <ReceiptText size={19} />
          Detalle de cada cuota
          <ChevronDown size={17} />
        </summary>
        <div className="fc-body">
          <p className="sub">
            El interés se calcula sobre el capital pendiente. Elige una semana
            para revisar el saldo.
          </p>
          <div className="fc-days">
            {p.schedule.map((r, j) => (
              <button
                key={j}
                aria-label={"Cuota " + r.number}
                aria-pressed={i === j}
                onClick={() => select(j)}
              >
                {j + 1}
              </button>
            ))}
          </div>
          <div
            className="fc-plot"
            aria-label="Capital pendiente después de cada cuota"
          >
            {p.schedule.map((r, j) => (
              <button
                key={j}
                aria-label={"Semana " + r.number + " · " + cop(r.balance)}
                aria-pressed={i === j}
                onClick={() => select(j)}
              >
                <i
                  style={{
                    height: Math.max(4, (r.balance / p.amount) * 100) + "%",
                  }}
                />
              </button>
            ))}
          </div>
          <div className="fc-note" aria-live="polite">
            <div>
              Cuota {row.number} · {short(row.dueDate)}
              <b>{cop(p.installment)}</b>
            </div>
            <div>
              Abono a capital <b>{cop(row.principalCop)}</b>
            </div>
            <div>
              Interés <b>{cop(row.interestCop)}</b>
            </div>
            <div>
              Capital restante <b>{cop(row.balance)}</b>
            </div>
          </div>
        </div>
      </details>
      <details>
        <summary>
          <ShieldCheck size={19} />
          Tasa y referencia de usura
          <ChevronDown size={17} />
        </summary>
        <div className="fc-body">
          <Reference rate={p.ea} limit={p.cap} />
          <p>
            La tasa efectiva anual (EA) refleja todas las cuotas, cada siete
            días. Recibes el monto completo. No se descuentan comisiones.
          </p>
          <p>
            Simulación del {p.day}. Referencia del {catalog.from} al {catalog.until}.
            Las fechas siguientes son proyecciones.
          </p>
          <a href={catalog.source} target="_blank" rel="noreferrer">
            Consultar la SFC <ArrowUpRight size={15} />
          </a>
        </div>
      </details>
    </section>
  );
}
function Reference({ rate, limit }: { rate: number; limit: number }) {
  return (
    <div className="fc-ref">
      <div className="between">
        <b>{pct(rate)} EA</b>
        <span>Referencia {pct(limit)}</span>
      </div>
      <div>
        <i
          style={{
            width: Math.min(100, (100 * rate) / limit) + "%",
            background: rate >= limit ? "#a53416" : undefined,
          }}
        />
      </div>
    </div>
  );
}
export function Laboratorio() {
  const [urban, toggle] = useState(false),
    [amount, sum] = useState(300000),
    [weeks, term] = useState(5),
    [loss, risk] = useState(1.5),
    [charge, fee] = useState(0),
    [day, date] = useState(colombiaDay);
  const input = {
    amount,
    weeks,
    zone: urban ? "urbana" : "personal",
    reason: purposes[urban ? 0 : 3],
  };
  const policy = urban ? catalog.urbano : catalog.consumo;
  const review = assess(input, day, charge);
  const calc = economy({
    ...base,
    principal: amount,
    weeks,
    loss,
    consumer: catalog.consumo.rate * 100,
    business: catalog.urbano.rate * 100,
  });
  const current = urban ? calc.b : calc.c;
  const margin = current.margin;
  const rows: [string, number][] = [
    ["Interés del crédito", current.interest],
    ["Operación", -calc.operations],
    ["Pérdida prevista", -calc.loss],
    ["Costo del capital", -current.funding],
  ];
  return (
    <div className="fc-lab">
      <h1>Economía del crédito</h1>
      <p className="sub">
        Vista de prueba del operador · Supuestos editables. Los cambios no
        afectan las solicitudes.
      </p>
      <div className="fc-choice">
        {["Consumo", "Negocio urbano"].map((s, i) => (
          <button
            key={s}
            aria-pressed={urban === !!i}
            onClick={() => toggle(!!i)}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="fc-total">
        <div className="between">
          <span>Margen por crédito</span>
          <ChartColumn />
        </div>
        <strong key={margin}>{cop(margin)}</strong>
        <span>
          {margin <= 0
            ? "El ingreso no cubre los costos variables."
            : "Antes de costos fijos."}
        </span>
        <div className="fc-costs">
          {rows.map(([label, value]) => (
            <div key={label}>
              <div className="between">
                {label}
                <b>{cop(value)}</b>
              </div>
              <div>
                <i
                  style={{
                    width:
                      (100 * Math.abs(value)) /
                        Math.max(...rows.map((r) => Math.abs(r[1]))) +
                      "%",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="fc-note">
        <div>
          Consumo <b>{cop(calc.c.margin)}</b>
        </div>
        <div>
          Popular productivo urbano <b>{cop(calc.b.margin)}</b>
        </div>
        <div>
          Equilibrio mensual¹{" "}
          <b>
            {margin > 0
              ? Math.ceil(base.fixed / margin) + " créditos"
              : "Sin equilibrio"}
          </b>
        </div>
      </div>
      <p className="sub">
        ¹ Solo el segmento seleccionado, con {cop(base.fixed)} fijos al mes y
        sin subsidio.
      </p>
      <div className="fc-box">
        <label>
          Monto · {cop(amount)}
          <input
            type="range"
            min="200000"
            max="400000"
            step="100000"
            value={amount}
            onChange={(e) => sum(+e.target.value)}
          />
        </label>
        <div className="fc-choice">
          {[4, 5, 8].map((n) => (
            <button key={n} aria-pressed={weeks === n} onClick={() => term(n)}>
              {n} sem.
            </button>
          ))}
        </div>
        <label>
          Pérdida por ciclo · {pct(loss / 100)}
          <input
            type="range"
            min="0"
            max="6"
            step=".1"
            value={loss}
            onChange={(e) => risk(+e.target.value)}
          />
        </label>
        <details>
          <summary>
            Costos del operador
            <ChevronDown size={16} />
          </summary>
          <p>
            Por crédito, $400 de tecnología, $800 de validación, $500 de
            desembolso, $800 de atención y $500 de adquisición. Cada cuota suma
            $200 de recaudo. El capital cuesta 12 % EA sobre saldos. Son
            hipótesis sin cotizaciones.
          </p>
        </details>
      </div>
      <h2>Probar controles</h2>
      <p className="sub">
        Evalúa la fecha de origen y una deducción hipotética de plataforma. La
        demo bloquea todo cobro adicional.
      </p>
      <div className="fc-box">
        <label>
          Fecha de origen
          <input
            type="date"
            value={day}
            onChange={(e) => date(e.target.value)}
          />
        </label>
        <label>
          Descuento inicial · {cop(charge)}
          <input
            type="range"
            min="0"
            max="12000"
            step="100"
            value={charge}
            onChange={(e) => fee(+e.target.value)}
          />
        </label>
        {(review.plan || review.ea !== undefined) && (
          <Reference rate={review.ea ?? review.plan!.ea} limit={policy.cap} />
        )}
        <p className="fc-message" role="status" data-ok={review.ok}>
          {review.ok ? <ShieldCheck /> : <TriangleAlert />}
          {review.ok
            ? "Dentro del filtro de origen. Solo simulación."
            : review.issue}
        </p>
        <button
          className="link"
          onClick={() => {
            date(colombiaDay());
            fee(0);
          }}
        >
          Restablecer controles
        </button>
      </div>
    </div>
  );
}
