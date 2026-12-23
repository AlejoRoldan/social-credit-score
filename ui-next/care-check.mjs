import { chromium } from "playwright-core";
import { testInstant } from "../backend/fixtures/catalog-clock.mjs";
import { mock } from "node:test";
mock.method(Date, "now", () => testInstant);
import assert from "node:assert/strict";
import * as D from "../backend/domain/v10-state.mjs";
import { registerDisbursement } from "../backend/domain/finance-state.mjs";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  await p.clock.setFixedTime(testInstant);
  p.setDefaultTimeout(2600);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(new URL("./dist/index.html", import.meta.url).href);
  await p.getByRole("button", { name: "Saltar intro" }).click();
  const b = (name) => p.getByRole("button", { name, exact: true });
  const click = (name) => b(name).first().click();
  const profile = (id) => p.locator("select").selectOption(id);
  const shot = async (name) => {
    for (const width of [320, 470, 390]) {
      await p.setViewportSize({ width, height: 844 });
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name,
      );
    }
    await p.waitForTimeout(350);
    await p.screenshot({ path: "dist/" + name + ".png" });
  };
  const key = "entrevecinos-humanista-12";
  await click("Explorar las demos");
  await shot("guia");
  await p.getByText("Pedir ayuda en privado").first().click();
  await shot("ayuda");
  assert(await b("Registrar solicitud de ayuda").isDisabled());
  await click("Bajaron mis ingresos o ventas");
  await click("Registrar solicitud de ayuda");
  await p.getByText("Tu solicitud quedó registrada").waitFor();
  await shot("guardada");
  await click("Volver a mi cuota");
  await click("Otros momentos");
  await p.getByText("Tengo una cuota pendiente").click();
  await shot("cuota");
  await p.getByText("Registrar el pago").first().click();
  await click("Confirmar pago simulado");
  await p.getByText("Cuota 4 pagada").waitFor();
  await click("Otros momentos");
  await p.getByText("Mi solicitud no fue aprobada").click();
  await shot("respuesta");
  await click("Revisar otras opciones");
  assert(await b("Enviar a nueva votación").isDisabled());
  await click("$200.000");
  await click("8");
  await shot("comparar");
  await click("Enviar a nueva votación");
  await p.getByText(/Nueva propuesta/).waitFor();
  await profile("ana");
  await click("Revisar y votar");
  await p.locator(".fc-total").getByText("$25.467").waitFor();
  await click("Otros momentos");
  await click("Inicio");
  assert.equal(
    await p.evaluate((key) => sessionStorage.getItem(key), key),
    null,
  );
  const s = D.createDemoState();
  D.respondToInvitation(s, "luz", "confirmed");
  D.submitApplication(s);
  for (const m of D.supporters.slice(0, 5))
    D.recordVote(s, m.id, 1, 1, "approve");
  registerDisbursement(s, D.getDisbursementAuthorization(s));
  await p.evaluate(
    ([key, s]) => sessionStorage.setItem(key, JSON.stringify(s)),
    [key, s],
  );
  await p.reload();
  await click("Ver mi crédito");
  await click("Cuota pendiente y ayuda");
  await p.getByText("Pedir ayuda en privado").first().click();
  await click("Tuve un gasto imprevisto");
  await click("Registrar solicitud de ayuda");
  await p.getByText("Tu solicitud quedó registrada").waitFor();
  await p.reload();
  await click("Cuota pendiente y ayuda");
  await p.getByText("Consultar mi ayuda privada").first().click();
  await p.getByText("Tuve un gasto imprevisto").waitFor();
  await profile("ana");
  assert.equal(await p.getByText("Tuve un gasto imprevisto").count(), 0);
  assert.equal(await b("Cuota pendiente y ayuda").count(), 0);
  assert.deepEqual(errors, []);
  console.log("V5 OK");
} finally {
  await browser.close();
}
