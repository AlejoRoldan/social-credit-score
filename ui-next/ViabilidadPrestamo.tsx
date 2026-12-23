import { useMemo } from "react";
import { ChevronDown } from "lucide-react";
import { money, num, pct } from "./Graficas";
import type { initial, project } from "./proyeccion.mjs";
import type { blend } from "./mixta.mjs";
import { compareDebt, debtSummary, withoutLoan } from "./viabilidad.mjs";

export function Viabilidad({
  run,
  p,
  mix,
}: {
  run: ReturnType<typeof project>;
  p: typeof initial;
  mix?: typeof blend;
}) {
  const { buffer } = p;
  const active = debtSummary(run, buffer);
  const own = withoutLoan(p, mix);
  const comparison = useMemo(compareDebt, []);
  return (
    <section className="op-panel" aria-label="Viabilidad del préstamo">
      <h2>¿Qué queda después de pagar al inversionista?</h2>
      <p>
        En 36 meses el operador acumula un resultado de{" "}
        <b>{money(active.result)}</b>. Al cierre le quedan{" "}
        <b>{money(active.headroom)}</b> de caja tras descontar la reserva del{" "}
        {pct(buffer)} sobre cartera.{" "}
        {active.headroom < -0.5 && "La caja no cubre la reserva. "}
        {active.unpaid < 0.01 &&
          active.result < -0.5 &&
          "La deuda se paga consumiendo recursos del operador."}
      </p>
      <p>
        El margen directo acumulado es <b>{money(active.direct)}</b>
        {active.perLoan !== null &&
          " (" + money(active.perLoan) + " por crédito desembolsado)"}
        . Incluye intereses cobrados hasta el corte, menos capital perdido y
        operación por crédito. Excluye convenios, gastos fijos, financiación y
        provisión.
      </p>
      <p>
        <b>Sin el préstamo</b>, con la misma caja propia y los mismos supuestos,
        se desembolsarían {num(own.total)} créditos frente a {num(run.total)}{" "}
        con deuda. El resultado sería <b>{money(own.result)}</b> y el mínimo de
        caja tras la reserva al cierre de cada mes sería {money(own.minimum)}.
        {own.firstGap &&
          " Se suspenderían los desembolsos desde el mes " + own.firstGap + "."}
      </p>
      <details className="op-note">
        <summary>
          Comparar alternativas a 36 meses <ChevronDown size={18} />
        </summary>
        <p>
          Solo la primera fila refleja tus cambios. Las referencias parten de
          $300 millones del operador y un préstamo de $50 millones al 12 % EA.
          La deuda pendiente incluye capital e intereses. La caja descuenta la
          reserva al cierre. La última columna recalcula la operación sin
          préstamo y puede cambiar el número de créditos.
        </p>
        <div className="op-scroll">
          <table aria-label="Comparación de viabilidad">
            <thead>
              <tr>
                <th>Escenario</th>
                <th>Deuda pendiente</th>
                <th>TIR anual</th>
                <th>Resultado con deuda</th>
                <th>Caja menos reserva</th>
                <th>Resultado sin préstamo</th>
              </tr>
            </thead>
            <tbody>
              {[{ name: "Tu simulación", ...active, own }, ...comparison].map(
                (row) => (
                  <tr key={row.name}>
                    <td>
                      {row.name}
                      {row.halted && " · suspendido"}
                    </td>
                    <td>{money(row.unpaid)}</td>
                    <td>
                      {row.irr === null ? "Sin cobros" : pct(row.irr * 100)}
                    </td>
                    <td>{money(row.result)}</td>
                    <td>{money(row.headroom)}</td>
                    <td>
                      {money(row.own.result)}
                      {row.own.firstGap && " · suspendido"}
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
        <p>
          La base supone crecimiento mensual de solicitudes del 4 % y pérdidas
          del 1,5 % por ciclo. Las licencias parten de 3 instituciones a $1,8
          millones mensuales cada una, con un alta trimestral hasta 13. Solo la
          fila con apoyos incluye un fondo de $30 millones y hasta $24 millones
          por desembolsos.
        </p>
        <p>
          El estrés supone crecimiento del 1 %, pérdidas del 2 %, licencias de
          $1,62 millones y un alta cada cuatro meses hasta 13, sin apoyos. Todas
          las licencias suponen cobro completo, $480.000 al mes de servicio y $1
          millón de activación por institución. El precio se mantiene aunque se
          coloquen menos créditos. Son hipótesis comerciales.
        </p>
      </details>
    </section>
  );
}
