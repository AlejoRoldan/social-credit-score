import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import * as D from "../backend/domain/v10-state.mjs";
import {
  catalog,
  assess,
  quote,
  verify,
  colombiaDay,
} from "../backend/domain/credit-engine-state.mjs";
import { registerDisbursement } from "../backend/domain/finance-state.mjs";
import { getLoanAccount } from "../backend/domain/loan-account-state.mjs";
import { testInstant } from "../backend/fixtures/catalog-clock.mjs";
import { mock } from "node:test";
mock.method(Date, "now", () => testInstant);
const testDay = colombiaDay();
for (const zone of ["personal", "urbana"])
  for (const amount of D.amounts)
    for (const weeks of D.terms) {
      const input = {
        zone,
        amount,
        weeks,
        reason: D.reasons[zone === "personal" ? 3 : 0],
      };
      const plan = quote(input, testDay);
      assert(plan.ea <= catalog[plan.segment].rate && plan.ea < plan.cap);
      assert.equal(plan.total, plan.installment * weeks);
      assert.equal(plan.schedule.at(-1).balance, 0);
      assert.equal(
        plan.schedule.reduce((a, r) => a + r.principalCop, 0),
        amount,
      );
      assert.equal(
        plan.schedule.reduce((a, r) => a + r.interestCop, 0),
        plan.interest,
      );
      assert(verify(plan, testDay));
      assert(!verify(plan, "2026-12-18"));
      for (const day of ["2026-11-30", "2027-01-01", "2026-12-32", null])
        assert(!assess(input, day).ok);
      for (const day of ["2026-12-01", "2026-12-31"])
        assert(assess(input, day).ok);
      for (const zone of ["rural", "", undefined])
        assert(!assess({ ...input, zone }, testDay).ok);
      assert(!assess(input, testDay, 1).ok);
      assert(!assess(input, testDay, 0, 500).ok);
      assert(!assess(input, testDay, 12000).ok);
      const s = D.createDemoState();
      D.updateDraft(s, input);
      D.respondToInvitation(s, "luz", "confirmed");
      assert(D.submitApplication(s));
      for (const m of D.supporters.slice(0, 5))
        assert(D.recordVote(s, m.id, 1, 1, "approve"));
      const auth = D.getDisbursementAuthorization(s);
      assert(auth);
      const modified = structuredClone(s);
      Object.assign(
        modified.sent.application,
        quote({ ...input, weeks: weeks === 4 ? 5 : 4 }, testDay),
      );
      assert(!registerDisbursement(modified, auth).created);
      for (const patch of [
        { fees: 1 },
        { total: 1 },
        { cap: 999 },
        { policyId: "fake" },
        { schedule: [] },
        { day: "2027-01-01" },
      ]) {
        const t = structuredClone(s);
        Object.assign(t.sent.application, patch);
        assert(!D.getDisbursementAuthorization(t));
        assert(!registerDisbursement(t, auth).created);
      }
      assert(registerDisbursement(s, auth).created);
      assert(!registerDisbursement(s, auth).created);
      const a = getLoanAccount(s, "diana");
      assert.deepEqual(
        a.installments.map((r) => r.allocation),
        plan.schedule,
      );
      assert.deepEqual(
        a.installments.map((t) => t.dueDate),
        plan.schedule.map((t) => t.dueDate),
      );
    }
console.log("18 planes y controles OK");
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  await p.clock.setFixedTime(testInstant);
  p.setDefaultTimeout(3500);
  await p.context().setOffline(true);
  await p.goto(
    new URL(process.argv[2] || "dist/index.html", import.meta.url).href,
  );
  const b = (name) => p.getByRole("button", { name, exact: true }).first();
  const click = (name) => b(name).click();
  const shot = async (name, selector) => {
    for (const width of [320, 470, 390]) {
      await p.setViewportSize({ width, height: 844 });
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + width,
      );
    }
    await p.evaluate(
      (selector) =>
        window.scrollTo(
          0,
          selector
            ? document.querySelector(selector).getBoundingClientRect().top +
                scrollY -
                20
            : 0,
        ),
      selector,
    );
    await p.waitForTimeout(330);
    await p.screenshot({ path: "dist/v10-" + name + ".png" });
  };
  await click("Saltar intro");
  await click("Simular mi préstamo");
  await shot("consumo");
  await p.locator(".fc-total").getByText("$60.746", { exact: true }).waitFor();
  await click("Otra zona");
  assert(!(await b("Elegir motivo").count()));
  await click("Negocio urbano");
  await p.locator(".fc-total").getByText("$61.170", { exact: true }).waitFor();
  await shot("negocio");
  await p.getByText("Detalle de cada cuota").click();
  await click("Cuota 5");
  await shot("cuota", ".fc-note");
  await p.getByText("Detalle de cada cuota").click();
  await p.getByText("Tasa y referencia de usura").click();
  await shot("referencia", ".fc");
  await click("Elegir motivo");
  await click("Revisar solicitud");
  await shot("revision");
  await p.reload();
  await click("Actividad");
  await click("Simular costos del operador");
  await shot("costos");
  await click("Negocio urbano");
  await shot("margen");
  await p.getByLabel(/Descuento inicial/).press("End");
  await p.getByText(/Operación bloqueada/).waitFor();
  await shot("bloqueo", ".fc-lab label:nth-of-type(2)");
  await p.getByLabel("Fecha de origen").fill("2027-01-01");
  await p.getByText(/Falta una referencia/).waitFor();
  await click("Restablecer controles");
  await p.getByText(/Dentro del filtro/).waitFor();
  await p.reload();
  await click("Simular mi préstamo");
  await p.clock.setFixedTime(new Date("2027-01-01T05:00:00Z"));
  await p.evaluate(() => window.dispatchEvent(new Event("focus")));
  await p.getByText("Simulación en pausa").waitFor();
  assert.equal(await p.locator(".fc-total").count(), 0);
  await p.reload();
  await p.getByText(/Falta una referencia vigente/).first().waitFor();
  await click("Simular mi préstamo");
  await p.getByText("Simulación en pausa").waitFor();
  assert.equal(await p.locator(".fc-total").count(), 0);
  assert.deepEqual(errors, []);
  console.log("V10 OK");
} finally {
  await browser.close();
}
