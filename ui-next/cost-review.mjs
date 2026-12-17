import { loanDetails, amounts, terms } from "../backend/domain/demo-state.mjs";

// Escenario de estudio. Nunca autoriza una operación.
export function installmentAt(amount, weeks, annual) {
  if (
    !Number.isFinite(amount) ||
    amount <= 0 ||
    !Number.isInteger(weeks) ||
    weeks <= 0 ||
    !Number.isFinite(annual) ||
    annual < 0
  )
    throw new RangeError("Datos de simulación inválidos");
  if (!annual) return amount / weeks;
  const logWeekly = (Math.log1p(annual) * 7) / 365;
  return (amount * Math.expm1(logWeekly)) / -Math.expm1(-weeks * logWeekly);
}

// Desembolso neto al inicio y pagos vencidos cada siete días.
export function effectiveAnnual(net, payments) {
  if (
    !Number.isFinite(net) ||
    net <= 0 ||
    !payments.length ||
    !payments.every((p) => Number.isFinite(p) && p >= 0) ||
    payments.reduce((a, b) => a + b, 0) < net
  )
    throw new RangeError("Flujos inválidos");
  let lo = 0,
    hi = 1;
  const pv = (r) =>
    payments.reduce((sum, p, i) => sum + p / (1 + r) ** (i + 1), 0);
  while (pv(hi) > net) hi *= 2;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (pv(mid) > net) lo = mid;
    else hi = mid;
  }
  return Math.expm1((Math.log1p(hi) * 365) / 7);
}

export function scenarios(annual) {
  return amounts.flatMap((amount) =>
    terms.map((weeks) => {
      const plan = loanDetails({ amount, weeks, reason: "" });
      const installment = Math.floor(installmentAt(amount, weeks, annual));
      return {
        amount,
        weeks,
        oldPayment: plan.installment,
        oldEA: effectiveAnnual(amount, Array(weeks).fill(plan.installment)),
        installment,
        totalCost: weeks * installment - amount,
        ea: effectiveAnnual(amount, Array(weeks).fill(installment)),
      };
    }),
  );
}
