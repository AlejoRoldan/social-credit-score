import { chromium } from "playwright-core";
import { testInstant } from "../backend/fixtures/catalog-clock.mjs";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  p.on("pageerror", console.error);
  await p.clock.setFixedTime(testInstant);
  p.setDefaultTimeout(2400);
  await p.goto(new URL("./dist/index.html", import.meta.url).href);
  await p.getByRole("button", { name: "Saltar intro" }).click();
  const click = (name) => p.getByRole("button", { name }).first().click();
  const person = (id) => p.locator("select").selectOption(id);
  async function check() {
    for (const width of [320, 390, 470]) {
      await p.setViewportSize({ width, height: 844 });
      if (await p.locator("button.card").count())
        assert((await p.locator("button.card").boundingBox()).height < 300);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    await p.setViewportSize({ width: 390, height: 844 });
  }
  await check();
  await p.setViewportSize({ width: 320, height: 780 });
  await p.screenshot({ path: "dist/small.png" });
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(450);
  await p.screenshot({ path: "dist/home.png" });
  await click("Explorar las demos");
  await click("Ver los cinco momentos");
  for (const [i, name] of [
    "Aprobación",
    "Comprobante",
    "Progreso",
    "Cierre",
    "Volver al inicio",
  ].entries()) {
    await check();
    await p.waitForTimeout(300);
    await p.screenshot({ path: "dist/m" + i + ".png" });
    if (i === 2) await p.pdf({ path: "dist/prueba.pdf", format: "A4" });
    await p.locator("footer .cta").click();
  }
  await click("Ocultar saldo");
  assert(!(await p.locator(".hero").innerText()).includes("$"));
  await click("Abrir libreta");
  assert(!(await p.locator(".breakdown").innerText()).includes("$"));
  await click("Mostrar saldo");
  await check();
  const tab = (title) =>
    p.locator("nav").getByRole("button", { name: title }).click();
  await tab("Círculo");
  await check();
  await tab("Actividad");
  await check();
  await tab("Inicio");
  await click("Simular mi préstamo");
  await check();
  await click("4 sem.");
  await p.locator(".fc-total").getByText("$75.776", { exact: true }).waitFor();
  await click("8 sem.");
  await click("$400.000");
  await p.locator(".fc-total").getByText("$50.934").waitFor();
  await click("Elegir motivo");
  await click("Cubrir un gasto");
  await click("Revisar solicitud");
  await click("Reunir respaldos");
  await click("Luz");
  await click("Ver invitación");
  await click("Confirmar respaldo");
  await p.getByText("¡Completaste el círculo!").waitFor();
  await click("Continuar como Diana");
  await click("Revisar solicitud");
  await click("Enviar al grupo");
  for (const id of ["ana", "camilo", "elena", "jose", "luz"]) {
    await person(id);
    await click("Revisar y votar");
    await click("Votar a favor");
  }
  await p.reload();
  await p.getByText("Solicitud aprobada").waitFor();

  await click("Ver aprobación");
  await click("Simular desembolso");
  for (let n = 1; n <= 8; n++) {
    await click("Registrar cuota " + n);
    await click("Confirmar pago simulado");
    if (n < 8) {
      await p.getByText("Cuota " + n + " pagada").waitFor();
      await click("Ver mis cuotas");
    }
  }
  await p.getByText("¡Lo lograste, Diana!").waitFor();
  await click("Ver último comprobante");
  await p.getByText("SIM-V1-C8").waitFor();
  await click("Ver mis cuotas");
  await click("Comprobante de cuota 1");
  await p.getByText("$356.538").waitFor();
  await p.reload();
  await click("Progreso");
  await click("Mi panorama");
  await p.getByText("¡Terminaste de pagar!").waitFor();
  await p.getByText("$0", { exact: true }).waitFor();
  await p.reload();
  await click("Ver cierre del crédito");
  await person("ana");
  assert((await p.getByText("Ver cierre del crédito").count()) === 0);
  console.log("OK");
} finally {
  await browser.close();
}
