import { chromium } from "playwright-core";
import { testInstant } from "../backend/fixtures/catalog-clock.mjs";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  await p.clock.setFixedTime(testInstant);
  p.setDefaultTimeout(3200);
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  await p.context().setOffline(true);
  await p.goto(
    new URL(process.argv[2] || "dist/index.html", import.meta.url).href,
  );
  const btn = (name) =>
    p.getByRole("button", { name, exact: typeof name === "string" }).first();
  const click = (name) => btn(name).click();
  const shot = async (name) => {
    for (const width of [320, 470, 390]) {
      await p.setViewportSize({ width, height: 844 });
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + width,
      );
    }
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(300);
    await p.screenshot({ path: "dist/v9-" + name + ".png" });
  };
  await click("Saltar intro");
  await shot("inicio");
  await click("Progreso");
  await shot("progreso");
  await click("Abrir mi jardín financiero");
  await shot("jardin");
  await click("Jardín");
  await p.getByText(/Vista previa/).waitFor();
  await shot("vista");
  await click("Volver");
  await click(/^Mi confianza/);
  await shot("confianza");
  await p.locator(".ev-chips button").last().click();
  await click("Volver");
  await click(/^Mis metas/);
  await click("Mi negocio");
  await p.getByLabel("Ya tengo").fill("100000");
  await p.getByLabel("Aporte semanal").press("ArrowRight");
  await p.getByText(/15 semanas/).waitFor();
  await shot("metas");
  await click("Guardar meta");
  await p.getByPlaceholder("Valor en pesos").fill("300001");
  assert(await btn("Registrar avance").isDisabled());
  await p.getByPlaceholder("Valor en pesos").fill("300000");
  await click("Registrar avance");
  await p.getByText("¡Meta cumplida!").waitFor();
  await click("Ver mi jardín");
  await click(/^Mi panorama/);
  await p.getByLabel("Semana del crédito").press("ArrowRight");
  await shot("panorama");
  await click("4 semanas");
  await p.getByText(/Interés total.*3.104/).waitFor();
  await click("Ocultar saldo");
  assert(!(await p.locator("main").innerText()).includes("$"));
  await click("Mostrar saldo");
  await click("Volver");
  await click(/^Aprende/);
  await click(/Cuánto cuesta/);
  await shot("aprende");
  await click("$60.746");
  await p.getByText("Inténtalo de nuevo").waitFor();
  for (const [i, n] of [1, 0, 1, 0, 1, 0].entries()) {
    await p.locator(".ev-row").nth(n).click();
    await p.getByText("¡Así es!").waitFor();
    await click(i === 5 ? "Volver a mi jardín" : "Siguiente historia");
  }
  await shot("florece");
  await click(/^Mi historia/);
  await shot("historia");
  const wait = p.waitForEvent("download");
  await p.getByRole("link", { name: "Descargar tarjeta" }).click();
  assert.equal((await wait).suggestedFilename(), "mi-jardin.svg");
  await p.reload();
  await click("Progreso");
  await p.getByText("5 de 5 etapas").waitFor();
  await p.getByText("6 de 6 historias").waitFor();
  await p.getByLabel("Cambiar perfil de prueba").selectOption("ana");
  assert.equal(await btn("Progreso").count(), 0);
  assert.deepEqual(errors, []);
  console.log("V9 OK");
} finally {
  await browser.close();
}
