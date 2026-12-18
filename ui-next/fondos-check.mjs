import { chromium } from "playwright-core";
import { startFunds } from "../backend/fondos-server.mjs";
import { once } from "node:events";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { unzipSync } from "fflate";
const dir = mkdtempSync(join(tmpdir(), "ev-fondos-")),
  db = join(dir, "fondos.sqlite");
let instance = startFunds(db, 0, "Fundación Piloto");
const url = () => "http://127.0.0.1:" + instance.server.address().port;
const api = async (i, input) =>
  fetch(url() + "/funds", {
    method: input ? "POST" : "GET",
    headers: {
      Authorization: instance.codes[i]?.key || "invalid",
      "Content-Type": "application/json",
    },
    body: input ? JSON.stringify(input) : undefined,
  });
const stop = async () => {
  const s = instance.server;
  s.closeAllConnections();
  await new Promise((r) => s.close(r));
};
const browser = await chromium.launch({ channel: "chrome" });
try {
  assert.equal((await api(-1)).status, 401);
  const s = async (i) => (await (await api(i)).json()).state;
  const second = await s(8);
  assert.equal((await s(24)).orgName, "Fundación Piloto");
  assert.equal((await s(24)).funds[0].cash, 0);
  assert.equal(
    (
      await api(25, {
        kind: "in",
        amount: 5000,
        fund: 1,
        note: "Aporte",
        rev: 0,
        org: 0,
      })
    ).status,
    200,
  );
  assert.equal((await s(0)).pending.length, 0);
  assert.equal((await s(24)).pending.length, 1);
  const request = {
    kind: "pay",
    rev: 0,
    fund: 1,
    amount: 1000,
    loan: -2,
    note: "T-1200",
  };
  assert.equal((await api(5, request)).status, 400);
  assert.deepEqual(
    (await Promise.all([api(4, request), api(4, request)]))
      .map((x) => x.status)
      .sort(),
    [200, 409],
  );
  assert.deepEqual(await s(8), second);
  assert(!JSON.stringify(await s(6)).includes("Taller Luna"));
  await stop();
  instance = startFunds(db, 0, "Fundación Piloto");
  await once(instance.server, "listening");
  assert.equal((await s(0)).funds[0].cash, 52001000);
  assert.equal(instance.codes.length, 32);
  const p = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
    locale: "es-CO",
  });
  const errs = [];
  p.on("pageerror", (e) => {
    errs.push(e.message);
    console.log(e.message);
  });
  p.setDefaultTimeout(3500);
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  const fill = (label, value) =>
    p.getByLabel(label, { exact: true }).fill(value);
  const sign = async (i) => {
    await fill("Clave de acceso", instance.codes[i].key);
    await click("Entrar");
    await p.locator("h1").filter({ hasText: "Fondos rotativos" }).waitFor();
  };
  await p.goto(url());
  await sign(1);
  await click("Cartera");
  await click("Desembolso");
  await fill("Código o alias único del beneficiario", "Luz");
  await fill("Valor en COP", "10000000");
  await fill("Concepto o referencia", "Solicitud A");
  await click("Enviar a aprobación");
  await p.getByText(/Solicitud enviada/).waitFor();
  await click("Salir");
  await sign(0);
  await p
    .getByRole("button", { name: /Gobierno/ })
    .first()
    .click();
  await click("Aprobar");
  await p.getByText(/Registro guardado/).waitFor();
  assert.equal((await s(0)).funds[0].cash, 42001000);
  await click("Salir");
  await p.context().setOffline(true);
  await p.goto(new URL("./dist/Fondos.html", import.meta.url).href);
  for (const [i, name] of [
    "Fondos",
    "Mapa del dinero",
    "Tesorería",
    "Cartera",
    "Indicadores",
    "Expansión",
    "Gobierno",
    "Informe",
  ].entries()) {
    await click(name);
    for (const width of [320, 390, 960, 1280, 1440]) {
      await p.setViewportSize({ width, height: 1000 });
      await p.waitForTimeout(60);
      const overflow = await p.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if ([390, 1440].includes(width))
        await p.screenshot({
          path: "dist/v14-" + i + "-" + width + ".png",
          fullPage: true,
        });
      if (overflow > 1) errs.push(name + width + " desborde " + overflow);
    }
  }
  await p.pdf({
    path: "dist/Junta-V14.pdf",
    preferCSSPageSize: true,
    printBackground: true,
  });
  const download = p.waitForEvent("download");
  await click("Excel");
  await (await download).saveAs("dist/Fondo-V14.xlsx");
  const parts = unzipSync(readFileSync("dist/Fondo-V14.xlsx"));
  assert(parts["xl/worksheets/s2.xml"]);
  await click("Tesorería");
  await click("Conciliación");
  await fill("Saldo del extracto en COP", "52000000");
  await fill("Concepto o referencia", "Extracto 01");
  await click("Registrar");
  await p.getByText(/Registro guardado/).waitFor();
  await click("Cierre mensual");
  await fill("Concepto o referencia", "Diciembre");
  await click("Enviar a aprobación");
  await p.getByText(/Solicitud enviada/).waitFor();
  await p.getByLabel("Perfil", { exact: true }).selectOption("0");
  await p
    .getByRole("button", { name: /Gobierno/ })
    .first()
    .click();
  await click("Aprobar");
  await p.getByText(/Registro guardado/).waitFor();
  await p.reload();
  await p
    .getByText(/2027-01-31/)
    .first()
    .waitFor();
  await click("Informe");
  await p.getByLabel("Corte", { exact: true }).selectOption("0");
  await p.getByText(/Cierre aprobado/).waitFor();
  assert.deepEqual(errs, []);
  console.log(
    "V14 OK · SQLite, roles, concurrencia, cierre, impresión y Excel",
  );
} finally {
  await browser.close();
  await stop();
}
