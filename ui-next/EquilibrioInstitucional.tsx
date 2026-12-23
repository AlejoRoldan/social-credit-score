import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { plans } from "./convenios.mjs";
import { institutional } from "./equilibrio.mjs";
import { money, num } from "./Graficas";

export function EquilibrioInstitucional() {
  const [index, choose] = useState(1);
  const [clients, change] = useState(3);
  const [expand, grow] = useState(true);
  const [stress, adverse] = useState(false);
  const [usage, bill] = useState(true);
  const r = useMemo(
    () =>
      institutional({
        plan: plans[index],
        clients,
        expand,
        stress,
        usage,
      }),
    [index, clients, expand, stress, usage],
  );
  const { unit, mix } = r;
  return (
    <details className="op-panel op-help">
      <summary>
        ¿Cuánto deben aportar las instituciones? <ChevronDown />
      </summary>
      <section aria-label="Equilibrio institucional">
        <p className="op-note">
          Ejercicio independiente con $300 millones propios, sin préstamo ni
          subsidios. Mantiene el crédito de $300.000 a cinco semanas y la mezcla
          de 60 % personal y 40 % urbana. Las tarifas son hipótesis del portal
          de aliados. Los cambios aquí no afectan la simulación principal ni el
          CSV.
        </p>
        <div className="op-fields op-note">
          <label className="op-field">
            Plan del aliado
            <select value={index} onChange={(e) => choose(+e.target.value)}>
              {plans.map((p, i) => (
                <option key={p.name} value={i}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="op-field">
            Instituciones iniciales
            <select value={clients} onChange={(e) => change(+e.target.value)}>
              {Array.from({ length: 13 }, (_, i) => (
                <option key={i}>{i + 1}</option>
              ))}
            </select>
          </label>
          <label className="op-field">
            Contratación
            <select value={+expand} onChange={(e) => grow(!!+e.target.value)}>
              <option value="1">Altas hasta 13</option>
              <option value="0">Sin altas</option>
            </select>
          </label>
          <label className="op-field">
            Condiciones
            <select
              value={+stress}
              onChange={(e) => adverse(!!+e.target.value)}
            >
              <option value="0">Referencia</option>
              <option value="1">Estrés</option>
            </select>
          </label>
          <label className="op-field">
            Factura institucional
            <select value={+usage} onChange={(e) => bill(!!+e.target.value)}>
              <option value="1">Licencia y uso</option>
              <option value="0">Solo licencia</option>
            </select>
          </label>
        </div>
        <p className="op-note">
          {money(mix.fee)} por institución al mes
          {stress && " (10 % de descuento)"} y {money(mix.perLoan)} por crédito,
          facturado una vez. Pérdida por ciclo del {stress ? "2 %" : "1,5 %"}.
          {expand &&
            " Una institución nueva cada " +
              mix.interval +
              " meses hasta 13."}{" "}
          Se supone renovación y cobro total.
        </p>
        <h3>Equilibrio mensual con 500 créditos</h3>
        <p className="op-note">
          Cada crédito al completar el ciclo deja un déficit de{" "}
          <b>{money(unit.gap)}</b>. Con $6 millones de fijos al mes se necesitan{" "}
          <b>{money(unit.netRequired ?? 0)}</b> netos por crédito, incluyendo la
          licencia. El costo institucional es de $480.000 mensuales más $1
          millón de alta por cliente, repartido en 12 meses.
        </p>
        <div className="op-scroll">
          <table aria-label="Umbrales del primer año">
            <thead>
              <tr>
                <th>Con los contratos iniciales</th>
                <th>Tarifa simulada</th>
                <th>Para cubrir costos</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Licencia mensual por institución</td>
                <td>{money(mix.fee)}</td>
                <td>{money(unit.feeFloor)}</td>
              </tr>
              <tr>
                <td>Uso por crédito</td>
                <td>{money(mix.perLoan)}</td>
                <td>{money(unit.usageFloor ?? 0)}</td>
              </tr>
              <tr>
                <td>Instituciones a tarifa simulada</td>
                <td>{clients}</td>
                <td>{unit.clientsFloor ?? "Sin equilibrio"}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="op-note">
          Cada fila cambia una sola variable. Resultado mensual antes de
          provisión con la selección actual <b>{money(unit.monthly)}</b>.
          {(unit.clientsFloor ?? 0) > 13 &&
            " Se supera el límite de 13 instituciones."}
        </p>
        <h3>Proyección a 36 meses</h3>
        <p className="op-note">
          La demanda crece 1 % mensual desde 500 créditos. Se atienden{" "}
          {num(r.count)} de {num(r.demand)} solicitudes. La facturación suma{" "}
          {money(r.revenue)} y aporta {money(r.net)} tras servicio y altas. El
          operador acumula <b>{money(r.result)}</b> tras la provisión anual. La
          caja mínima descontando la reserva al cierre de cada mes es{" "}
          {money(r.minimum)}.
          {r.firstGap &&
            " Colocaciones suspendidas desde el mes " + r.firstGap + "."}
        </p>
        <p className="op-note">
          <b>
            Licencia mínima mensual por institución a 36 meses ·{" "}
            {r.minimumFee === null
              ? "No alcanzable hasta $8 millones"
              : money(r.minimumFee)}
          </b>
          . Conserva la tarifa de uso y exige cubrir toda la demanda, mantener
          la reserva del 15 % al cierre de cada mes y recuperar los costos
          acumulados. La activación se paga al inicio de cada contrato.
        </p>
      </section>
    </details>
  );
}
