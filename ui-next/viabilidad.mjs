import { blend } from "./mixta.mjs";
import { initial, project } from "./proyeccion.mjs";

// El principal del préstamo es financiación. Solo sus intereses afectan el resultado.
export function debtSummary(run, buffer) {
  if (run.mode !== "debt")
    throw new Error("Se requiere un préstamo al operador.");
  const sum = (key) => run.months.reduce((s, m) => s + m[key], 0);
  const direct = sum("interest") - sum("bad") - sum("operations");
  return {
    direct,
    perLoan: run.total ? direct / run.total : null,
    result: sum("result"),
    headroom: run.end.cash - (run.end.book * buffer) / 100,
    unpaid: run.unpaid,
    irr: run.irr,
    halted: Boolean(run.firstGap),
  };
}

/** @param {typeof blend} [mix] */
export function withoutLoan(p, mix) {
  const run = project(p, "internal", mix);
  return {
    total: run.total,
    result: run.months.reduce((s, m) => s + m.result, 0),
    minimum: Math.min(
      ...run.months.map((m) => m.cash - (m.book * p.buffer) / 100),
    ),
    firstGap: run.firstGap,
  };
}

const licenses = { ...blend, reserve: 0, budget: 0 };
const stress = { ...licenses, interval: 4, fee: 1620000 };
const slower = { growth: 1 };
const adverse = { ...slower, loss: 2 };

// Casos fijos para poder reproducir la revisión aunque se edite el simulador.
export const references = [
  { name: "Base sin convenios", changes: {} },
  { name: "Fijos de $5,5 M al mes", changes: { fixed: 5500000 } },
  { name: "Solo licencias", changes: {}, mix: licenses },
  { name: "Licencias y apoyos", changes: {}, mix: blend },
  { name: "Solo licencias · crecimiento 1 %", changes: slower, mix: licenses },
  { name: "Estrés · 3 iniciales", changes: adverse, mix: stress },
  {
    name: "Estrés · 5 iniciales",
    changes: adverse,
    mix: { ...stress, clients: 5 },
  },
  {
    name: "Estrés · 6 iniciales",
    changes: adverse,
    mix: { ...stress, clients: 6 },
  },
];

export function compareDebt() {
  return references.map(({ name, changes, mix }) => {
    const p = { ...initial, ...changes };
    return {
      name,
      ...debtSummary(project(p, "debt", mix), p.buffer),
      own: withoutLoan(p, mix),
    };
  });
}
