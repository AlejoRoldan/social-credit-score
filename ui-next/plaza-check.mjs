import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(2600);
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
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
    await p.waitForTimeout(320);
    await p.screenshot({ path: "dist/v8-" + name + ".png" });
  };
  const profile = (id) => p.getByLabel("Perfil de comunidad").selectOption(id);
  await click("Saltar intro");
  await shot("inicio");
  await click("Vida del círculo");
  await shot("plaza");
  await click(/^Proyectos/);
  await click("Probar como Ana");
  await click("Proponer proyecto");
  await click("Huerta del barrio");
  await p.getByPlaceholder("20000").fill("61000");
  assert(await b("Abrir votación").isDisabled());
  await p.getByPlaceholder("20000").fill("25000");
  await click("Abrir votación");
  for (const who of ["Ana", "Camilo", "Elena", "José", "Luz"]) {
    await click(who);
    await click("Votar a favor");
    assert.equal(await b("Votar a favor").count(), 0);
    if (who === "Elena") await shot("votos");
  }
  await click("Revisar giro");
  await click("Simular giro");
  await p.getByText("$95.000", { exact: true }).waitFor();
  await shot("fondo");
  await click("Apertura");
  await p.getByText("$120.000", { exact: true }).waitFor();
  await click("Último giro");
  await click("Ver proyectos");
  await click("Proponer proyecto");
  await click("Libros para compartir");
  await p.getByPlaceholder("20000").fill("35000");
  await click("Abrir votación");
  await click("Votar en contra");
  await click("Confirmar voto en contra");
  await p.getByText(/No hubo unanimidad/).waitFor();
  await click("Volver");
  await click(/^Reconocimientos/);
  await click("Diana");
  await click("Por cuidar el barrio");
  await shot("gracias");
  await click("Publicar reconocimiento");
  await shot("muro");
  await profile("diana");
  await click(/^Notificaciones/);
  await shot("avisos");
  await click("Marcar todas");
  await p.getByText(/0 sin leer/).waitFor();
  await click("Volver");
  await click(/^Salud del círculo/);
  await shot("salud");
  await click(/Proyectos$/);
  await p.getByText(/1 de 2 propuestas/).waitFor();
  await click("Volver");
  await click("Inicio");
  await p.reload();
  await p.locator(".hero").getByText("$95.000").waitFor();
  await click(/Abrir libreta/);
  await p.getByText("Huerta del barrio", { exact: true }).waitFor();
  await click("Ocultar saldo");
  assert(!(await p.locator("main").innerText()).includes("$"));
  await click("Explorar evolución del fondo");
  assert(!(await p.locator("main").innerText()).includes("$"));
  await click(/^Notificaciones/);
  await p.getByText(/0 sin leer/).waitFor();
  await p.evaluate(() =>
    sessionStorage.setItem(
      "entrevecinos-12-grupo",
      JSON.stringify({
        name: "Los del café",
        style: 0,
        invites: [{ id: "mateo", answer: "yes", note: "Hola" }],
      }),
    ),
  );
  await p.reload();
  await click("Vida del círculo");
  await click(/^Reconocimientos/);
  await click("Mateo");
  await click("Por escuchar con cariño");
  await click("Publicar reconocimiento");
  const message = p.getByText(/agradeció a Mateo/);
  await message.waitFor();
  await profile("ana");
  assert.equal(await message.count(), 0);
  await profile("mateo");
  await message.waitFor();
  await click("Volver");
  assert.equal(await b(/^Proyectos/).count(), 0);
  assert.deepEqual(errors, []);
  console.log("V8 OK");
} finally {
  await browser.close();
}
