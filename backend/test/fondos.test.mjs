import { test } from "node:test";
import assert from "node:assert/strict";
import {
  change,
  seed,
  metrics,
  projection,
  visible,
  balance,
} from "../domain/fondos.mjs";
function scenario() {
  let s = seed(0);
  const send = (role, kind, data = {}) =>
    (s = change(s, role, {
      rev: s.rev,
      fund: 1,
      note: "Prueba",
      kind,
      ...data,
    }));
  const approve = (kind, data) => {
    send(1, kind, data);
    send(0, "approve", { id: s.rev });
  };
  return { send, approve, state: () => s, f: () => s.funds[0] };
}
test("Separación de fondos, recaudo parcial, reverso y colocación", () => {
  const { send, approve, state, f } = scenario();
  const other = state().funds[1];
  assert.equal(metrics(f()).available, 48000000);
  send(4, "pay", { amount: 1000000, loan: -3 });
  assert.equal(f().cash, 53000000);
  assert.throws(() => send(4, "pay", { amount: 1000000, loan: -3 }));
  approve("reverse", { target: 1 });
  assert.equal(f().cash, 52000000);
  assert.throws(() => send(1, "reverse", { target: 1 }));
  approve("credit", { person: "Luz", amount: 10000000, months: 6 });
  assert.equal(metrics(f()).book, 58000000);
  assert.equal(metrics(f()).available, 38000000);
  assert.equal(metrics(f()).placed, 70000000);
  assert.equal(balance(f().loans.at(-1)), 10000000);
  assert.deepEqual(state().funds[1], other);
});
test("Permisos, solicitudes obsoletas, aislamiento de vistas y doble aprobación", () => {
  const { state, send } = scenario();
  for (const role of [2, 3, 5, 6, 7])
    assert.throws(() => send(role, "out", { amount: 1000 }));
  for (const role of [6, 7]) assert(!visible(state(), role).funds);
  assert(!JSON.stringify(visible(state(), 7)).includes("Café Roble"));
  send(1, "in", { amount: 12000 });
  assert.throws(() => send(1, "approve", { id: 1 }));
  assert.throws(() => send(2, "approve", { id: 1 }));
  send(4, "pay", { amount: 2000, loan: -2 });
  assert.throws(() => send(0, "approve", { id: 1 }));
  send(0, "reject", { id: 1 });
  assert.equal(state().pending.length, 0);
  assert.throws(() => send(1, "match", { fund: 100, amount: 0 }));
  assert.throws(() => send(1, "match", { rev: 0, amount: 0 }));
});
test("Conciliación, cierre, bloqueo de mes y recuperación anticipada", () => {
  const { f, send } = scenario();
  send(4, "match", { amount: 1 });
  assert.throws(() => send(1, "close"));
  send(4, "match", { amount: f().cash });
  send(1, "close");
  assert.throws(() => send(4, "pay", { loan: -2, amount: 1 }));
  send(0, "approve", { id: 3 });
  assert.equal(f().date, "2027-01-31");
  send(4, "pay", { loan: -2, amount: 18000000 });
  assert.equal(f().closes[0].book, 48000000);
  assert.equal(metrics(f()).book, 30000000);
  assert.equal(metrics(f()).active, 2);
  assert.throws(() => send(4, "pay", { loan: -2, amount: 100 }));
});
test("Nuevos fondos, reservas, costos, ingresos y escenarios", () => {
  const { f, send, approve, state } = scenario();
  assert.throws(() => send(1, "free", { amount: 5000000 }));
  assert.throws(() => send(1, "out", { amount: 48000001 }));
  assert.throws(() => send(1, "expense", { amount: -100 }));
  approve("fund", { name: "Programa rural", amount: 250000 });
  assert.equal(state().funds[2].cash, 250000);
  approve("expense", { amount: 25000 });
  approve("income", { amount: 50000 });
  approve("extend", { loan: -3, months: 8 });
  assert.equal(metrics(f()).oss, 200);
  assert.equal(f().loans[1].schedule.length, 8);
  const before = structuredClone(f());
  const r = projection(f(), 1000000, 3, 2, 100000);
  assert.equal(r.length, 12);
  for (const [i, t] of r.entries())
    assert.equal(
      t.book + t.cash,
      (i
        ? r[i - 1].book + r[i - 1].cash
        : metrics(f()).book + f().cash + 1000000) -
        t.bad -
        100000,
    );
  assert.deepEqual(f(), before);
});
