import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, project, cases } from "./proyeccion.mjs";
import {
  references,
  compareDebt,
  debtSummary,
  withoutLoan,
} from "./viabilidad.mjs";

function close(a, b) {
  assert.ok(Math.abs(a - b) < 0.001, `${a} vs ${b}`);
}

test("el faltante base corresponde solo a capital y no se incluye en la TIR", () => {
  const run = project(initial, "debt");
  const report = debtSummary(run, initial.buffer);
  assert.equal(run.total, 19823);
  close(run.end.arrears, 0);
  close(run.end.cash + run.end.book, 0);
  close(run.end.principalBack, 37812703.668);
  close(run.end.cumulative, 54892530.95);
  close(report.unpaid, 12187296.332);
  close(report.direct, -79107469.05);
  close(report.result, -312187296.332);
  assert.equal(Math.round(report.perLoan), -3991);
  close(report.irr * 100, 3.753787);
  const pv = run.months.reduce(
    (s, m) => s + m.received / (1 + report.irr) ** (m.month / 12),
    0,
  );
  close(pv, initial.contribution);
});

test("la deuda, el resultado y la reserva se concilian en cada escenario", () => {
  const rows = compareDebt();
  references.forEach(({ changes, mix }, i) => {
    const p = { ...initial, ...changes };
    const r = project(p, "debt", mix);
    const row = rows[i];
    close(r.end.cumulative + row.unpaid, p.contribution + 36 * r.coupon);
    close(p.equity + row.result + row.unpaid, r.end.cash + r.end.book);
    close(row.headroom, r.end.cash - r.end.book * 0.15);
    assert.equal(row.halted, false);
  });
  const [, cut, licenses, mixed, slow, stress, five, six] = rows;
  close(cut.unpaid, 0);
  close(cut.irr, 0.12);
  assert.equal(Math.round(cut.headroom), 7381);
  assert.deepEqual(
    [cut, licenses, mixed, slow, stress, five, six].map((row) =>
      Math.round(row.result),
    ),
    [-297922619, -252219, 45442905, 41926270, -77425974, -4972344, 25557656],
  );
});

test("el estrés compara de una a seis instituciones sin apoyos ni doble conteo", () => {
  const { changes, mix } = references.at(-1);
  for (let clients = 1; clients <= 6; clients++) {
    const p = { ...initial, ...changes };
    const r = project(p, "debt", { ...mix, clients });
    assert.ok(r.months.every((m) => m.covered + m.support + m.subsidy === 0));
    const report = debtSummary(r, p.buffer);
    assert.equal(report.result > 0, clients === 6);
    close(report.unpaid, 0);
    assert.ok(report.headroom > 0);
  }
});

test("con caja propia se excluyen aportes, intereses y distribuciones", () => {
  const { changes, mix } = references[4];
  const p = { ...initial, ...changes };
  const r = project(p, "internal", mix);
  const own = withoutLoan(p, mix);
  assert.equal(r.months[0].opening, initial.equity);
  assert.equal(r.ownership, 0);
  assert.equal(r.irr, null);
  assert.equal(r.unpaid, 0);
  assert.equal(r.net, 0);
  for (const m of r.months) {
    close(m.coupon + m.dividend + m.principalBack + m.received, 0);
    assert.equal(m.count, m.demand);
  }
  assert.equal(own.total, 21536);
  assert.equal(own.total, project(p, "debt", mix).total);
  assert.equal(Math.round(own.result), 56159459);
  assert.equal(Math.round(own.minimum), 121623066);
  close(r.end.book + r.end.cash, p.equity + own.result);
  assert.deepEqual(
    withoutLoan({ ...p, contribution: 1000000, rate: 0 }, mix),
    own,
  );
  assert.equal(withoutLoan({ ...initial, equity: 0 }).firstGap, 1);
});

test("distingue cero originaciones, interés vencido y reserva insuficiente", () => {
  const p = { ...initial, volume: 0, equity: 0 };
  const r = project(p, "debt");
  const report = debtSummary(r, p.buffer);
  assert.equal(report.perLoan, null);
  assert.ok(report.halted && r.end.arrears > 0);
  close(report.unpaid, p.contribution + r.end.arrears);
  const supported = project({ ...initial, ...cases.ConAliado }, "debt");
  assert.ok(debtSummary(supported, 15).headroom < 0);
  close(debtSummary(supported, 0).headroom, supported.end.cash);
  assert.throws(() => debtSummary(project(initial, "equity"), 15), /préstamo/);
});
