import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
import { project, initial, cases } from "./proyeccion.mjs";
const eq = (a, b) => assert(Math.abs(a - b) < 0.001, [a, b].join(" vs "));
for (const mode of ["debt", "equity"])
  for (const patch of [
    ...Object.values(cases),
    { contribution: 1000000, equity: 0 },
    { loss: 20 },
    { rate: 0, volume: 0, fixed: 0 },
    { volume: 5000, growth: 12, principal: 400000 },
  ]) {
    const p = { ...initial, ...patch },
      r = project(p, mode);
    assert.equal(r.months.length, 36);
    let total = 0,
      capital = 0,
      interestDue = 0;
    for (const m of r.months) {
      total += m.received;
      eq(total, m.cumulative);
      eq(
        m.cash,
        m.opening +
          m.collected +
          m.interest +
          m.subsidy -
          m.disbursed -
          m.operations -
          m.fixed -
          m.provision -
          m.paidInterest -
          m.principalBack -
          m.dividend,
      );
      capital += m.disbursed - m.collected - m.bad;
      eq(capital, m.book);
      interestDue += m.coupon - m.paidInterest;
      eq(interestDue, m.arrears);
      assert(m.count <= m.demand && m.received >= 0 && m.book >= 0);
      if (mode === "equity") {
        assert.equal(m.coupon + m.principalBack, 0);
        if (m.month % 12 !== 0) eq(m.dividend, 0);
        eq(m.distribution, m.dividend * r.ownership);
      } else {
        eq(m.distribution, 0);
        if (m.month < 36) eq(m.principalBack, 0);
      }
    }
    if (mode === "debt") eq(total + r.unpaid, p.contribution + 36 * r.coupon);
  }
eq(project({ ...initial, volume: 0, fixed: 0 }, "debt").irr, 0.12);
assert(project(initial, "debt").irr < 0.12);
assert(project({ ...initial, ...cases.Adverso }, "debt").irr < 0);
assert.throws(() => project({ ...initial, loss: -1 }, "debt"));
assert(
  project({ ...initial, ...cases.Adverso }, "debt").unpaid >
    initial.contribution,
);
assert(
  project({ ...initial, ...cases.ConAliado }, "equity").end.cumulative > 0,
);
console.log("Flujos 36 meses OK");
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 980 },
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  await p.context().setOffline(true);
  p.setDefaultTimeout(3500);
  const load = async (s) => {
    await p.goto(new URL("dist/" + s + ".html", import.meta.url).href);
    await p.evaluate(() => document.fonts.ready);
  };
  const click = async (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  async function shot(s) {
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(160);
    await p.screenshot({ path: "dist/v11-" + s + ".png" });
    for (const width of [320, 390, 820, 1100, 1440]) {
      await p.setViewportSize({ width, height: 980 });
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        s + " " + width,
      );
      if (width === 390)
        await p.screenshot({ path: "dist/v11-" + s + "-movil.png" });
    }
  }
  await load("Operaciones");
  await shot("resumen");
  await click("Riesgo");
  await shot("riesgo");
  await p.locator(".op-person").first().click();
  await click("Marcar para seguimiento");
  await click("Registrar una cuota");
  await click("Confirmar pago simulado");
  await p.getByText(/Cuota registrada/).waitFor();
  await click("Cerrar");
  await click("Cartera");
  await click("Seguimiento (1)");
  assert.equal(await p.locator(".op-person").count(), 1);
  await p.reload();
  await click("Cartera");
  await click("Seguimiento (1)");
  assert.equal(await p.locator(".op-person").count(), 1);
  await p.getByLabel("Estado de cartera").selectOption("Activos");
  await p.getByPlaceholder("Nombre, barrio o código").fill("Belén");
  await shot("cartera");
  for (const [t, s] of [
    ["Liquidez", "liquidez"],
    ["Rentabilidad", "margen"],
    ["Impacto social", "impacto"],
    ["Proyección", "crecimiento"],
  ]) {
    await click(t);
    await shot(s);
  }
  await click("Caja");
  await click("Adverso");
  await p
    .getByText(/faltante/)
    .first()
    .waitFor();
  await click("Inversionistas");
  await p.getByText(/Adverso ·/).waitFor();
  await load("Inversionistas");
  const panel = p.getByRole("region", { name: "Viabilidad del préstamo" });
  await panel.getByText("Comparar alternativas a 36 meses").click();
  const current = panel.getByRole("row", { name: /Tu simulación/ });
  assert.match(await current.innerText(), /45\.442\.905/);
  await p.getByRole("switch").click();
  assert.match(await current.innerText(), /12\.187\.296/);
  assert.match(await current.innerText(), /−\$284\.043\.137/);
  assert.match(await panel.innerText(), /17\.061 créditos frente a 19\.823/);
  assert.match(await current.innerText(), /−\$312\.187\.296/);
  assert.match(await panel.innerText(), /−\$3\.991 por crédito/);
  assert.match(
    await panel.getByRole("row", { name: /6 iniciales/ }).innerText(),
    /25\.557\.656/,
  );
  assert(!(await p.locator(".op-nav").count()));
  await p.getByText("¿Cuánto deben aportar las instituciones?").click();
  const pricing = p.getByRole("region", { name: "Equilibrio institucional" });
  assert.match(await pricing.innerText(), /77\.444\.159/);
  await pricing.getByLabel("Factura institucional").selectOption("0");
  assert.match(await pricing.innerText(), /56\.159\.459/);
  await pricing.getByLabel("Factura institucional").selectOption("1");
  await pricing.getByLabel("Condiciones").selectOption("1");
  await pricing.getByLabel("Instituciones iniciales").selectOption("5");
  assert.match(await pricing.innerText(), /30\.545\.545/);
  assert.match(await pricing.innerText(), /1\.502\.968/);
  await pricing.getByLabel("Contratación").selectOption("0");
  assert.match(await pricing.innerText(), /−\$107\.623\.788/);
  await pricing.getByLabel("Plan del aliado").selectOption("0");
  assert.match(await pricing.innerText(), /Se supera el límite/);
  assert.match(await current.innerText(), /12\.187\.296/);
  await shot("aporte");
  const download = p.waitForEvent("download");
  await click("Exportar CSV");
  const csv = fs
    .readFileSync(await (await download).path(), "utf8")
    .replaceAll('"', "")
    .split("\r\n")
    .map((r) => r.split(";"));
  for (const [j, mode] of ["equity", "debt"].entries()) {
    const result = project(initial, mode);
    for (const m of result.months) {
      const row = csv[36 * j + m.month];
      assert.equal(row.length, csv[0].length);
      assert.equal(+row[csv[0].indexOf("Acumulado")], Math.round(m.cumulative));
      assert.equal(+row[csv[0].indexOf("Caja final")], Math.round(m.cash));
    }
  }
  await click("Participación");
  assert.equal(await panel.count(), 0);
  await click("Con aliado");
  await shot("socio");
  await p.locator(".op-field input").first().fill("25000000");
  await p.locator(".op-field input").first().blur();
  await p.getByText(/Mismo aporte de .25.000.000/).waitFor();
  await load("index");
  await click("Saltar intro");
  await click("Actividad");
  await click("Centro de operaciones");
  await click("App del vecino");
  await p.getByRole("heading", { name: "Actividad" }).waitFor();
  assert.deepEqual(errors, []);
  console.log("Operaciones V11 OK");
} finally {
  await browser.close();
}
