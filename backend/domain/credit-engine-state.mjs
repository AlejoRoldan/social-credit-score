import { installmentAt, effectiveAnnual } from "./credit-math-state.mjs";

// Catálogo cerrado de la simulación. Nunca aceptar tasas enviadas por el cliente.
export const catalog = Object.freeze({
  id: "CO-1908-2026-v1",
  from: "2026-12-01",
  until: "2026-12-31",
  source:
    "https://www.superfinanciera.gov.co/publicaciones/10116342/superfinanciera-certifica-el-interes-bancario-corriente/",
  consumo: Object.freeze({
    name: "Consumo y ordinario",
    rate: 0.24,
    cap: 0.2927,
  }),
  urbano: Object.freeze({
    name: "Popular productivo urbano",
    rate: 0.4,
    cap: 0.9191,
  }),
});

// El catálogo se valida en la fecha civil colombiana, incluso fuera del país.
const localDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Bogota",
  year: "numeric", month: "2-digit", day: "2-digit",
});
export function colombiaDay(now = Date.now()) {
  return localDate.format(now);
}

export const unavailable = "Falta una referencia vigente para esta fecha. Las nuevas solicitudes están pausadas.";
export const purposes = Object.freeze([
  "Comprar insumos para el negocio",
  "Reparar el equipo de trabajo",
  "Comprar herramientas de trabajo",
  "Cubrir un gasto personal imprevisto",
  "Reparar un electrodoméstico del hogar",
]);
export function classify(reason, zone) {
  const i = purposes.indexOf(reason);
  if (i < 0) return null;
  if (i >= 3) return zone === "personal" ? "consumo" : null;
  return zone === "urbana" ? "urbano" : null;
}
export function inPeriod(day, period = catalog) {
  if (typeof day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const date = new Date(day);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day &&
    day >= period.from && day <= period.until;
}
export function assess(
  { amount, weeks, reason, zone },
  day,
  upfront = 0,
  perPayment = 0,
) {
  const segment = classify(reason, zone);
  if (!segment)
    return {
      ok: false,
      issue: "Se necesita verificar el destino y la zona de la actividad.",
    };
  if (!inPeriod(day))
    return { ok: false, issue: unavailable };
  if (![200000, 300000, 400000].includes(amount) || ![4, 5, 8].includes(weeks))
    return { ok: false, issue: "Monto o plazo fuera del piloto." };
  if (
    ![upfront, perPayment].every(
      (n) => Number.isSafeInteger(n) && n >= 0 && n < amount,
    )
  )
    return { ok: false, issue: "Cargos inválidos." };
  const policy = catalog[segment];
  const installment = Math.floor(installmentAt(amount, weeks, policy.rate));
  const total = installment * weeks;
  const ea = effectiveAnnual(
    amount - upfront,
    Array(weeks).fill(installment + perPayment),
  );
  if (!Number.isFinite(ea) || ea >= policy.cap)
    return {
      ok: false,
      ea,
      issue:
        "El costo efectivo alcanza o supera la referencia. Operación bloqueada.",
    };
  if (upfront || perPayment)
    return { ok: false, ea, issue: "El piloto no admite cobros adicionales." };
  const weekly = Math.expm1((Math.log1p(ea) * 7) / 365);
  let balance = amount;
  const schedule = Array.from({ length: weeks }, (_, index) => {
    const number = index + 1;
    const interestCop =
      number === weeks ? installment - balance : Math.round(balance * weekly);
    const principalCop = installment - interestCop;
    balance -= principalCop;
    const dueDate = new Date(Date.parse(day) + number * 7 * 86400000)
      .toISOString()
      .slice(0, 10);
    return { number, dueDate, principalCop, interestCop, balance };
  });
  return {
    ok: true,
    plan: {
      amount,
      reason,
      zone,
      weeks,
      segment,
      day,
      policyId: catalog.id,
      frequency: "Cada semana",
      installment,
      interest: total - amount,
      total,
      ea,
      cap: policy.cap,
      fees: 0,
      schedule,
    },
  };
}
export function quote(input, day) {
  const result = assess(input, day);
  if (!result.ok || !result.plan) throw new RangeError(result.issue);
  return result.plan;
}
export function verify(plan, day) {
  if (!plan || !inPeriod(day) || plan.day !== day) return false;
  const { plan: fresh } = assess(plan, day);
  if (!fresh) return false;
  return (
    Object.keys(fresh).every(
      (k) => JSON.stringify(fresh[k]) === JSON.stringify(plan[k]),
    ) &&
    Object.keys(plan).every((k) => Object.hasOwn(fresh, k) || k === "applicant")
  );
}
