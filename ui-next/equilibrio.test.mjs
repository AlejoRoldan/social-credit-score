import { test } from "node:test";
import assert from "node:assert/strict";
import { project } from "./proyeccion.mjs";
import { plans } from "./convenios.mjs";
import { institutional, pilot, unitEconomics } from "./equilibrio.mjs";

test("el ciclo V10 completo separa margen, estructura y precio mínimo", () => {
  const { unit, mix } = institutional();
  assert.equal(unit.scheduled, 4578);
  assert.equal(unit.collected, 4509.33);
  assert.equal(unit.lost, 4500);
  assert.equal(unit.gap, 3990.67);
  assert.equal(Math.ceil(unit.netRequired), 15991);
  assert.equal(unit.usageFloor, 8571);
  assert.equal(unit.feeFloor, 3028445);
  assert.equal(unit.clientsFloor, 6);
  assert.equal(Math.round(unit.monthly), -3685335);
  const six = institutional({ clients: 6, expand: false });
  assert.equal(Math.round(six.unit.monthly), 24665);
  assert.equal(six.unit.usageFloor, 1151);
  assert.equal(six.unit.feeFloor, 1795890);
  assert.equal(unitEconomics({ ...pilot, volume: 0 }, mix).netRequired, null);
  assert.equal(unitEconomics(pilot, { ...mix, fee: 0 }).clientsFloor, null);
});

test("se factura una vez por crédito, sin apoyo ni deuda, en los tres planes", () => {
  for (const plan of plans) {
    const r = institutional({ plan });
    assert.equal(r.clientMonths, 303);
    assert.equal(r.revenue, 303 * plan.base + r.count * plan.unit);
    assert.equal(r.net, r.revenue - 303 * 480000 - 13 * 1000000);
    assert.equal(r.mix.reserve + r.mix.budget, 0);
  }
  const base = institutional();
  assert.equal(base.revenue, 571243200);
  assert.equal(base.count, 21536);
  assert.equal(Math.round(base.result), 77444159);
  assert.equal(Math.round(institutional({ usage: false }).result), 56159459);
  const expired = institutional({ until: 12 });
  assert.equal(expired.clientMonths, 54);
  assert.equal(expired.revenue, 104809200);
  assert.ok(expired.result < 0);
});

test("la tarifa de equilibrio a 36 meses cumple demanda, reserva y resultado al peso", () => {
  for (const [options, expected] of [
    [{}, 1478322],
    [{ stress: true }, 1798381],
    [{ stress: true, clients: 5 }, 1502968],
    [{ clients: 6, expand: false }, 1786571],
    [{ usage: false }, 1566732],
  ]) {
    const { mix, minimumFee } = institutional(options);
    assert.equal(minimumFee, expected);
    for (const fee of [minimumFee - 1, minimumFee]) {
      const r = project(
        { ...pilot, loss: options.stress ? 2 : 1.5 },
        "internal",
        { ...mix, fee },
      );
      assert.ok(
        r.months.every((m) => m.count === m.demand && m.cash >= m.book * 0.15),
      );
      assert.equal(
        r.months.reduce((s, m) => s + m.result, 0) >= 0,
        fee === minimumFee,
      );
    }
  }
  assert.equal(institutional({ until: 0 }).minimumFee, null);
});

test("el punto de equilibrio cambia con las altas y el estrés", () => {
  for (const [stress, floor] of [
    [false, 6],
    [true, 8],
  ]) {
    for (const clients of [floor - 1, floor]) {
      const r = institutional({ stress, clients, expand: false });
      assert.equal(r.result > 0, clients === floor);
    }
  }
  const scenario = (clients) => institutional({ clients, stress: true });
  assert.equal(Math.round(scenario(3).result), -38341566);
  assert.equal(Math.round(scenario(4).result), -2654455);
  assert.equal(Math.round(scenario(5).result), 30545545);
  assert.throws(() => scenario(0));
  assert.throws(() => scenario(14));
});
