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
  p.setDefaultTimeout(3000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(new URL("dist/index.html", import.meta.url).href);
  await p.locator(".intro").waitFor();
  await p.evaluate(() => document.fonts.ready);
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  for (const [i, action] of [
    "Cómo funciona",
    "Ver un ejemplo",
    "Quién ve mis datos",
    "Entrar como Diana",
  ].entries()) {
    for (const [width, height] of [
      [320, 640],
      [470, 920],
      [390, 844],
    ]) {
      await p.setViewportSize({ width, height });
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "overflow " + i + " " + width,
      );
      await p.screenshot({ path: "dist/i" + i + "-" + width + ".png" });
    }
    if (i === 2) {
      await click("$400.000");
      await p.getByText("$80.994", { exact: true }).waitFor();
      await click("Paso anterior");
      await click("Ver un ejemplo");
      await p.getByText("$404.970", { exact: true }).waitFor();
    }
    await click(action);
  }
  await p.locator(".hero").waitFor();
  await p.reload();
  await p.locator(".hero").waitFor();
  await click("Simular mi préstamo");
  assert.equal(await p.locator("#amount").inputValue(), "1");
  await click("Volver");
  await click("Actividad");
  await click("Volver a la bienvenida");
  await click("Cómo funciona");
  await click("Ver un ejemplo");
  await click("Quién ve mis datos");
  await click("Explorar las ocho situaciones");
  await p.locator(".guide").waitFor();
  assert.deepEqual(errors, []);
  console.log("Onboarding OK");
} finally {
  await browser.close();
}
