import { initial, project, samplePlan } from "./proyeccion.mjs";
import { blend, stats, termsMix } from "./mixta.mjs";
import { plans } from "./convenios.mjs";

// Referencia comercial independiente de la oferta de préstamo y de los fondos.
export const pilot = { ...initial, growth: 1, subsidy: 0 };

export function terms(plan, clients, expand, stress, usage) {
  if (
    !plans.includes(plan) ||
    !Number.isInteger(clients) ||
    clients < 1 ||
    clients > blend.maximum
  )
    throw new Error("Revisa el plan y las instituciones iniciales.");
  return {
    ...blend,
    budget: 0,
    reserve: 0,
    clients,
    maximum: expand ? blend.maximum : clients,
    interval: stress ? 4 : blend.interval,
    fee: stress ? Math.round(plan.base * 0.9) : plan.base,
    perLoan: usage ? plan.unit : 0,
  };
}

// Cohorte completa, sin truncar las semanas que caen después del cierre.
// La activación se reparte en 12 meses solo para evaluar el precio del primer año.
export function unitEconomics(p, mix) {
  const interest = (urban) =>
    samplePlan(p.principal, p.weeks, urban).schedule.reduce(
      (s, w) => s + w.interestCop,
      0,
    );
  const personal = interest(false),
    business = interest(true);
  const scheduled = personal + ((business - personal) * p.share) / 100;
  const collected = scheduled * (1 - p.loss / 100);
  const lost = (p.principal * p.loss) / 100;
  const gap = lost + p.unit - collected;
  const afterUsage = gap - mix.perLoan;
  const service = mix.service + mix.setup / 12;
  const license = mix.fee - service;
  const needed = p.fixed + p.volume * afterUsage;
  const monthly = mix.clients * license - needed;
  return {
    scheduled,
    collected,
    lost,
    gap,
    afterUsage,
    monthly,
    netRequired: p.volume ? gap + p.fixed / p.volume : null,
    usageFloor: p.volume
      ? Math.max(
          0,
          Math.ceil(gap + (p.fixed - mix.clients * license) / p.volume),
        )
      : null,
    feeFloor: Math.max(0, Math.ceil(service + needed / mix.clients)),
    clientsFloor:
      needed <= 0 ? 0 : license > 0 ? Math.ceil(needed / license) : null,
  };
}

// A volumen completo los costos son fijos respecto de la licencia y la
// provisión absorbe solo una fracción del ingreso adicional. Exigir toda la
// demanda evita que la reducción de desembolsos parezca un ahorro sostenible.
export function minimumFee(p, mix) {
  const covers = (fee) => {
    const r = project(p, "internal", { ...mix, fee });
    return (
      !r.firstGap &&
      r.months.every(
        (m) => m.count === m.demand && m.cash >= (m.book * p.buffer) / 100,
      ) &&
      stats(r).sum("result") >= 0
    );
  };
  let low = 0,
    high = termsMix.fee[2];
  if (!covers(high)) return null;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (covers(mid)) high = mid;
    else low = mid + 1;
  }
  return low;
}

// El motor reconoce una sola tarifa de uso por crédito y paga cada alta de contado.
export function institutional({
  plan = plans[1],
  clients = 3,
  expand = true,
  stress = false,
  usage = true,
  until = 36,
} = {}) {
  const p = { ...pilot, loss: stress ? 2 : pilot.loss };
  const mix = { ...terms(plan, clients, expand, stress, usage), until };
  const run = project(p, "internal", mix);
  const { sum, year, good, net } = stats(run);
  return {
    mix,
    unit: unitEconomics(p, mix),
    minimumFee: minimumFee(p, mix),
    count: run.total,
    demand: sum("demand"),
    clientMonths: sum("active"),
    revenue: sum("b2b"),
    net,
    result: sum("result"),
    provision: sum("provision"),
    lastYear: year,
    good,
    firstGap: run.firstGap,
    minimum: Math.min(
      ...run.months.map((m) => m.cash - (m.book * p.buffer) / 100),
    ),
  };
}
