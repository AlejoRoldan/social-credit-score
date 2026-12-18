import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { start, simulate, profiles, plans, csv } from "./convenios.mjs";

const eq = (a, b) => assert(Math.abs(a - b) < 0.01);
for (const i of profiles.keys())
  for (const fund of [false, true])
    for (const plan of plans)
      for (const budget of [1000000, 150000000]) {
        const c = {
          ...start(i),
          budget,
          fee: plan.base,
          unit: plan.unit,
          fund,
        };
        const r = simulate(c);
        eq(r.spent, Math.min(budget, fund ? r.lost : r.people * c.grant));
        eq(r.fees, c.term * c.fee + c.unit * r.people);
        eq(r.cost, r.spent + r.fees);
        assert(r.rows.every((v) => v.left >= 0));
      }
eq(simulate({ ...start(), loss: 0 }).spent, 0);
assert(csv({ ...start(), title: "=1+1" }).includes("'=1+1"));
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
    locale: "es-CO",
  });
  const errors = [];
  p.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  p.setDefaultTimeout(3000);
  await p.context().setOffline(true);
  const load = (s) =>
    p.goto(new URL("dist/" + s + ".html", import.meta.url).href);
  await load("Aliados");
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  for (const [i, name] of [
    "Inicio",
    "Territorios",
    "Programa",
    "Impacto",
    "Planes",
    "Informe",
    "Confianza",
  ].entries()) {
    await click(name);
    for (const width of [320, 390, 820, 1050, 1440]) {
      await p.setViewportSize({ width, height: 1000 });
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + width,
      );
      if ([390, 1440].includes(width)) {
        await p.waitForTimeout(110);
        await p.screenshot({
          path: "dist/v13-" + i + "-" + width + ".png",
          fullPage: true,
        });
      }
    }
    if (i === 5) {
      await click("Mes 3");
      await p.getByText(/540 personas estimadas hasta el mes 3/).waitFor();
      await click("Mes 12");
      await p.pdf({
        path: "dist/Informe-V13.pdf",
        preferCSSPageSize: true,
        printBackground: true,
      });
    }
  }
  await click("Exportar CSV");
  await click("Territorios");
  await p.getByLabel("Municipio").selectOption("Bello");
  await click("Diseñar programa");
  await p.getByLabel("Nombre del aliado").fill("Fondo Piloto");
  await click("Continuar");
  await p.getByLabel("Duración").selectOption("6");
  await click("Continuar");
  await click("Apoyo por crédito");
  await click("Comparar impacto");
  await click("Revisar precios");
  await p.getByRole("button", { name: /^Semilla/ }).click();
  await click("Ver propuesta e informe");
  await p.getByText("Fondo Piloto", { exact: true }).waitFor();
  await p.reload();
  await p.getByText("Niquía · Bello").waitFor();
  await click("Restablecer demo");
  await click("Informe");
  const download = p.waitForEvent("download");
  await click("Exportar CSV");
  await (await download).saveAs("dist/Programa-V13.csv");
  await load("Operaciones");
  await click("Portal de aliados");
  await click("Operaciones");
  await p.locator(".op-nav").waitFor();
  assert.deepEqual(errors, []);
  console.log("V13 OK");
} finally {
  await browser.close();
}
