// Tres acuerdos hipotéticos. El fondo restringido no forma parte de la caja operativa.
export const blend = {
  reserve: 30000000,
  coverage: 100,
  limit: 24,
  grant: 4000,
  budget: 24000000,
  term: 12,
  clients: 3,
  interval: 3,
  maximum: 13,
  fee: 1800000,
  service: 480000,
  setup: 1000000,
  until: 36,
};
export const termsMix = {
  reserve: ["Fondo inicial", 0, 150000000, 1000000],
  coverage: ["Cobertura del principal perdido (%)", 0, 100, 5],
  limit: ["Vigencia del fondo (meses)", 0, 36, 1],
  grant: ["Apoyo por crédito", 0, 20000, 500],
  budget: ["Presupuesto institucional", 0, 150000000, 1000000],
  term: ["Vigencia del apoyo (meses)", 0, 36, 1],
  clients: ["Clientes iniciales", 0, 40, 1],
  interval: ["Meses entre nuevas altas", 1, 12, 1],
  maximum: ["Tope de clientes", 0, 60, 1],
  fee: ["Licencia por mes", 0, 8000000, 50000],
  service: ["Servicio por cliente al mes", 0, 5000000, 10000],
  setup: ["Activación por cliente", 0, 10000000, 50000],
  until: ["Meses con contratos", 0, 36, 1],
};
export function checkMix(m) {
  return (
    Object.entries(termsMix).every(
      ([k, [, lo, hi]]) =>
        Number.isSafeInteger(m[k]) && m[k] >= lo && m[k] <= hi,
    ) && m.clients <= m.maximum
  );
}
export function agreements(m) {
  if (!checkMix(m))
    throw new Error("Revisa los acuerdos y el límite de clientes.");
  const usage = m.perLoan ?? 0;
  if (!Number.isSafeInteger(usage) || usage < 0 || usage > 20000) throw new Error("Tarifa de uso inválida");
  let reserve = m.reserve,
    remaining = m.budget,
    prev = 0;
  return (month, count, bad) => {
    const active =
      month <= m.until
        ? Math.min(m.maximum, m.clients + Math.floor((month - 1) / m.interval))
        : 0;
    const b2b = active * m.fee + (active ? count * usage : 0),
      service = active * m.service,
      setup = Math.max(0, active - prev) * m.setup;
    prev = active;
    const support = month <= m.term ? Math.min(remaining, count * m.grant) : 0;
    remaining -= support;
    const covered =
      month <= m.limit ? Math.min(reserve, (bad * m.coverage) / 100) : 0;
    reserve -= covered;
    return {
      active,
      b2b,
      service,
      setup,
      support,
      remaining,
      covered,
      reserve,
      uncovered: bad - covered,
    };
  };
}
export const mixHeadings = [
  "Clientes B2B",
  "Facturación B2B",
  "Servicio B2B",
  "Activación B2B",
  "Apoyo institucional",
  "Presupuesto sin usar",
  "Pérdida cubierta",
  "Fondo sin usar",
  "Pérdida a cargo del operador",
  "Resultado recurrente antes de provisión",
];
export function stats(run) {
  const sum = (k) => run.months.reduce((s, m) => s + m[k], 0);
  const last = run.months.slice(-12);
  return {
    sum,
    year: last.reduce((s, m) => s + m.recurring, 0),
    good: last.filter((m) => m.recurring >= 0).length,
    depletion: run.months.find((m) => m.covered > 0 && m.reserve === 0)?.month,
    grantEnd: run.months.find((m) => m.support > 0 && m.remaining === 0)?.month,
    first:
      run.months.findIndex(
        (m, i) =>
          m.recurring >= 0 &&
          run.months[i + 1]?.recurring >= 0 &&
          run.months[i + 2]?.recurring >= 0,
      ) + 1,
    net: sum("b2b") - sum("service") - sum("setup"),
  };
}
