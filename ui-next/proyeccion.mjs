import { agreements } from "./mixta.mjs";
import {
  catalog,
  quote,
  purposes,
} from "../backend/domain/credit-engine-state.mjs";

// Hipótesis para un negocio nuevo, separadas del corte de cartera ficticio.
export const initial = {
  contribution: 50000000,
  equity: 300000000,
  valuation: 300000000,
  payout: 40,
  rate: 12,
  volume: 500,
  growth: 4,
  share: 40,
  principal: 300000,
  weeks: 5,
  loss: 1.5,
  unit: 4000,
  fixed: 6000000,
  buffer: 15,
  subsidy: 0,
  provision: 25,
};
export const cases = {
  Base: {},
  ConAliado: { subsidy: 12000 },
  Adverso: { loss: 4, growth: 1, unit: 5500, fixed: 7000000 },
  Eficiente: {
    loss: 0.5,
    growth: 5,
    unit: 1680,
    principal: 400000,
    weeks: 8,
    share: 65,
    volume: 800,
  },
};
export const inputs = {
  contribution: ["Aporte", 1000000, 1000000000, 1000000],
  equity: ["Caja inicial del operador", 0, 3000000000, 1000000],
  valuation: ["Valoración antes del aporte", 1000000, 5000000000, 1000000],
  payout: ["Reparto anual (%)", 0, 100, 5],
  rate: ["Interés del préstamo (% EA)", 0, 24, 0.5],
  volume: ["Créditos solicitados en el mes 1", 0, 5000, 10],
  growth: ["Crecimiento mensual (%)", 0, 12, 0.5],
  share: ["Negocios urbanos (%)", 0, 100, 5],
  principal: ["Monto por crédito", 200000, 400000, 100000],
  weeks: ["Plazo en semanas", 4, 8, 1],
  loss: ["Pérdida por ciclo (%)", 0, 20, 0.1],
  unit: ["Operación por crédito", 0, 20000, 10],
  fixed: ["Costos fijos al mes", 0, 30000000, 100000],
  buffer: ["Reserva sobre cartera (%)", 0, 50, 1],
  subsidy: ["Apoyo de aliado por crédito", 0, 20000, 100],
  provision: ["Provisión sobre excedente (%)", 0, 60, 1],
};
export function valid(p) {
  return (
    Object.entries(inputs).every(
      ([k, [, lo, hi]]) => Number.isFinite(p[k]) && p[k] >= lo && p[k] <= hi,
    ) &&
    [200000, 300000, 400000].includes(p.principal) &&
    [4, 5, 8].includes(p.weeks) &&
    [
      "volume",
      "principal",
      "unit",
      "fixed",
      "subsidy",
      "contribution",
      "equity",
      "valuation",
    ].every((k) => Number.isSafeInteger(p[k]))
  );
}
export function samplePlan(amount, weeks, urban) {
  return quote(
    {
      amount,
      weeks,
      reason: purposes[urban ? 0 : 3],
      zone: urban ? "urbana" : "personal",
    },
    catalog.from, // Escenario del catálogo, independiente de las solicitudes nuevas.
  );
}
// Un egreso al mes 0 y cobros no negativos. El saldo impago no es un flujo.
export function annualCashYield(contribution, months) {
  if (!months.some((m) => m.received > 0)) return null;
  let low = -1,
    high = 1;
  for (let i = 0; i < 80; i++) {
    const rate = (low + high) / 2;
    const pv = months.reduce(
      (s, m) => s + m.received / (1 + rate) ** m.month,
      0,
    );
    if (pv > contribution) low = rate;
    else high = rate;
  }
  return Math.expm1(Math.log1p(high) * 12);
}
/** @param {typeof import('./mixta.mjs').blend} [mix] */
export function project(p, mode, mix) {
  const settle = mix ? agreements(mix) : null;
  if (mix && p.subsidy !== 0)
    throw new Error("No se permite duplicar el apoyo por crédito.");
  if (!valid(p) || !["equity", "debt", "internal"].includes(mode))
    throw new Error("Revisa las hipótesis");
  // Comparación sin aportante externo, con la misma caja propia y convenios.
  const debt = mode === "debt",
    contribution = mode === "internal" ? 0 : p.contribution,
    ownership =
      mode === "equity" ? contribution / (p.valuation + contribution) : 0;
  const plans = [
    samplePlan(p.principal, p.weeks, false),
    samplePlan(p.principal, p.weeks, true),
  ];
  const coupon = debt
    ? p.contribution * Math.expm1(Math.log1p(p.rate / 100) / 12)
    : 0;
  const ratio = p.loss / 100,
    months = [],
    queue = [];
  let cash = p.equity + contribution,
    book = 0,
    week = 0,
    retained = 0,
    yearProfit = 0,
    arrears = 0,
    cumulative = 0,
    total = 0,
    halted = false;
  for (let month = 1; month <= 36; month++) {
    const weeks = Math.floor((month * 52) / 12) - week;
    const demand = Math.round(p.volume * (1 + p.growth / 100) ** (month - 1));
    let count = 0,
      interest = 0,
      collected = 0,
      bad = 0,
      paidInterest = 0,
      principalBack = 0,
      dividend = 0,
      provision = 0,
      urban = 0;
    const opening = cash;
    cash -= p.fixed;
    for (let j = 0; j < weeks; j++) {
      week++;
      const due = queue[week] || { capital: 0, interest: 0 };
      book = Math.max(0, book - due.capital);
      collected += due.capital * (1 - ratio);
      bad += due.capital * ratio;
      interest += due.interest * (1 - ratio);
      cash += (due.capital + due.interest) * (1 - ratio);
      // Para deuda se reserva el principal al entrar en los últimos plazos.
      const target = debt && week + p.weeks > 156 ? p.contribution : 0;
      const free = cash - target - (book * p.buffer) / 100 - coupon - arrears;
      const requested =
        Math.floor((demand * (j + 1)) / weeks) -
        Math.floor((demand * j) / weeks);
      const n = halted
        ? 0
        : Math.min(
            requested,
            Math.max(
              0,
              Math.floor(free / (p.principal * (1 + p.buffer / 100) + p.unit)),
            ),
          );
      const businesses =
        Math.round(((total + n) * p.share) / 100) -
        Math.round((total * p.share) / 100);
      total += n;
      count += n;
      urban += businesses;
      book += n * p.principal;
      cash -= n * (p.principal + p.unit - p.subsidy);
      if (n)
        plans.forEach((plan, k) =>
          plan.schedule.forEach((row) => {
            const slot = (queue[week + row.number] ??= {
              capital: 0,
              interest: 0,
            });
            const size = k ? businesses : n - businesses;
            slot.capital += size * row.principalCop;
            slot.interest += size * row.interestCop;
          }),
        );
    }
    // Los tres acuerdos se liquidan al cierre, después de las cobranzas de la semana.
    const flows = settle?.(month, count, bad);
    const trading = flows ? flows.b2b - flows.service - flows.setup : 0;
    const aid = flows ? flows.covered + flows.support : 0;
    cash += trading + aid;
    const recurring =
      interest - bad - count * p.unit - p.fixed - coupon + trading;
    const gross = recurring + count * p.subsidy + aid;
    yearProfit += gross;
    if (month % 12 === 0) {
      provision = (Math.max(0, yearProfit) * p.provision) / 100;
      yearProfit = 0;
      cash -= provision;
    }
    const result = gross - provision;
    retained += result;
    arrears += coupon;
    paidInterest = Math.min(arrears, Math.max(0, cash));
    cash -= paidInterest;
    arrears -= paidInterest;
    if (debt && month === 36) {
      principalBack = Math.min(p.contribution, Math.max(0, cash));
      cash -= principalBack;
    }
    if (mode === "equity" && month % 12 === 0) {
      dividend = Math.min(
        (Math.max(0, retained) * p.payout) / 100,
        Math.max(0, cash - (book * p.buffer) / 100 - p.fixed),
      );
      cash -= dividend;
      retained -= dividend;
    }
    if (cash < 0 || arrears > 0.01) halted = true;
    const distribution = dividend * ownership;
    const received = paidInterest + principalBack + distribution;
    cumulative += received;
    const value = ownership * Math.max(0, cash + book * (1 - ratio));
    const outstanding = debt ? p.contribution - principalBack : 0;
    months.push({
      month,
      opening,
      demand,
      count,
      urban,
      disbursed: count * p.principal,
      collected,
      interest,
      bad,
      operations: count * p.unit,
      subsidy: count * p.subsidy,
      fixed: p.fixed,
      coupon,
      provision,
      result,
      book,
      cash,
      arrears,
      paidInterest,
      principalBack,
      outstanding,
      dividend,
      distribution,
      received,
      cumulative,
      value,
      halted,
      ...(flows ? { ...flows, recurring } : {}),
    });
  }
  const end = months[35];
  return {
    mode,
    months,
    end,
    ownership,
    coupon,
    total,
    irr: debt ? annualCashYield(p.contribution, months) : null,
    unpaid: end.arrears + end.outstanding,
    net: end.cumulative - contribution,
    change: end.value + end.cumulative - contribution,
    firstGap: months.find((r) => r.halted)?.month,
    rate: catalog.id,
  };
}
