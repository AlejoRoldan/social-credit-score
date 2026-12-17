import { installmentAt, effectiveAnnual } from "./cost-review.mjs";
export const base = {
  principal: 300000,
  weeks: 5,
  share: 40,
  consumer: 24,
  business: 40,
  funding: 12,
  loss: 1.5,
  tech: 400,
  identity: 800,
  payout: 500,
  collection: 200,
  support: 800,
  acquisition: 500,
  fixed: 6000000,
  volume: 500,
  partner: 0,
  buffer: 15,
};
export function economy(p) {
  if (
    Object.keys(base).some((k) => !Number.isFinite(p[k]) || p[k] < 0) ||
    !p.principal ||
    !p.volume ||
    !Number.isInteger(p.volume) ||
    ![4, 5, 8].includes(p.weeks) ||
    p.share > 100 ||
    p.loss > 100
  )
    throw new Error("Revisa los campos");
  const operations =
    p.tech +
    p.identity +
    p.payout +
    p.collection * p.weeks +
    p.support +
    p.acquisition;
  const loss = (p.principal * p.loss) / 100;
  function line(rate) {
    const payment = Math.floor(installmentAt(p.principal, p.weeks, rate / 100));
    const interest = payment * p.weeks - p.principal;
    if (interest < 0)
      throw new Error(
        "La cuota redondeada no cubre el capital. Revisa la tasa.",
      );
    const ea = effectiveAnnual(p.principal, Array(p.weeks).fill(payment));
    const weekly = Math.expm1((Math.log1p(ea) * 7) / 365);
    let outstanding = p.principal,
      exposure = 0;
    for (let i = 0; i < p.weeks; i++) {
      exposure += outstanding;
      outstanding = outstanding * (1 + weekly) - payment;
    }
    const funding =
      exposure * Math.expm1((Math.log1p(p.funding / 100) * 7) / 365);
    const margin = interest - funding - loss - operations;
    return { payment, interest, ea, exposure, funding, margin };
  }
  const c = line(p.consumer),
    b = line(p.business);
  const avg = (k) => c[k] + ((b[k] - c[k]) * p.share) / 100;
  const margin = avg("margin"),
    net = margin + p.partner;
  const threshold = net > 0 ? Math.max(1, Math.ceil(p.fixed / net)) : null;
  function stage(n) {
    const portfolio = (avg("exposure") * n * 84) / 365;
    return {
      n,
      portfolio,
      capital: portfolio * (1 + p.buffer / 100),
      result: net * n - p.fixed,
      required: Math.max(0, Math.ceil(p.fixed / n - margin)),
    };
  }
  return {
    c,
    b,
    operations,
    loss,
    interest: avg("interest"),
    funding: avg("funding"),
    margin,
    net,
    threshold,
    stage,
  };
}
