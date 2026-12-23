import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(2300);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.context().setOffline(true);
  await p.goto(
    new URL(process.argv[2] || "dist/index.html", import.meta.url).href,
  );
  const b = (name) =>
    p.getByRole("button", { name, exact: typeof name === "string" }).first();
  const click = (name) => b(name).click();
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
    await p.waitForTimeout(200);
    await p.screenshot({ path: "dist/c-" + name + ".png" });
  };
  await click("Saltar intro");
  await shot("inicio");
  await click(/Crear círculo de confianza/);
  assert(await b("Elegir vecinos").isDisabled());
  await p.getByPlaceholder("Ej. La cuadra del sol").fill("Los del cafecito");
  await click("Atardecer");
  await shot("crear");
  await click("Elegir vecinos");
  assert(await b("Personalizar invitaciones").isDisabled());
  const search = p.getByRole("searchbox");
  await search.fill("jose");
  await click("José");
  await search.fill("");
  for (const n of ["Ana", "Luz", "Elena", "Mateo"]) await click(n);
  await shot("vecinos");
  await click("Personalizar invitaciones");
  await click("Ana");
  await p
    .locator("textarea")
    .fill(
      "Nos conocemos desde la tienda de la esquina. ¿Te animas a formar parte del grupo?",
    );
  await shot("mensaje");
  await click("Revisar tarjetas");
  await shot("tarjeta");
  await click("Simular envío a 5 vecinos");
  await click(/Ver conexión con Ana/);
  await p.getByText(/Nos conocemos/).waitFor();
  await shot("invitada");
  await click("Decidir después");
  await click(/Ver conexión con Ana/);
  await click("Unirme al círculo");
  await shot("bienvenida");
  await click("Ver conexiones como Diana");
  await click(/Ver conexión con José/);
  assert.equal(await p.getByText(/Nos conocemos/).count(), 0);
  await click("Unirme al círculo");
  await click("Ver conexiones como Diana");
  await shot("mapa");
  await click(/Ver conexión con Luz/);
  await click("Declinar");
  await click("Seguir pensando");
  await click("Declinar");
  await click("Confirmar que declino");
  await click("Volver como Diana");
  await click("Invitar a más vecinos");
  assert.equal(await b("Ana").count(), 0);
  await click("Elegir todos");
  await click("Personalizar invitaciones");
  await click("Revisar tarjetas");
  await click("Simular envío a 2 vecinos");
  await p.reload();
  await p.getByText("4 de 5 respaldos").waitFor();
  await p.locator("select").selectOption("invitation-mateo");
  await click("Unirme al círculo");
  await click("Volver al inicio");
  await click(/Los del cafecito/);
  await p.getByText(/4 integrantes/).waitFor();
  await p.getByText("Declinó", { exact: true }).waitFor();
  await shot("mapa6");
  await click("Volver al inicio");
  await click("Actividad");
  await click("Reiniciar demo");
  await click("Reiniciar");
  await b(/Crear círculo de confianza/).waitFor();
  assert.deepEqual(errors, []);
  console.log("V7 OK");
} finally {
  await browser.close();
}
