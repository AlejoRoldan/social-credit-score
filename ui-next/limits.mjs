import { chromium } from "playwright-core";
import { testInstant } from "../backend/fixtures/catalog-clock.mjs";
import { mock } from "node:test";
mock.method(Date, "now", () => testInstant);
import assert from "node:assert/strict";
import * as D from "../backend/domain/v10-state.mjs";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await p.clock.setFixedTime(testInstant);
  p.setDefaultTimeout(3200);
  await p.goto(new URL("./dist/index.html", import.meta.url).href);
  await p.getByRole("button", { name: "Saltar intro" }).click();
  const btn = (name) => p.getByRole("button", { name }).first();
  for (const weeks of [4, 5]) {
    const s = D.createDemoState();
    D.updateDraft(s, { ...s.draft, weeks });
    D.respondToInvitation(s, "luz", "confirmed");
    D.submitApplication(s);
    for (const m of D.supporters.slice(0, 5))
      D.recordVote(
        s,
        m.id,
        1,
        1,
        weeks === 5 && m.id === "ana" ? "reject" : "approve",
      );
    await p.evaluate(
      (s) =>
        sessionStorage.setItem("entrevecinos-humanista-12", JSON.stringify(s)),
      s,
    );
    await p.reload();
    if (weeks === 4) {
      await btn("Ver aprobación").click();
      await btn("Simular desembolso").waitFor();
      continue;
    } else {
      await btn("Ver seguimiento").click();
      await p.getByRole("heading", { name: "Solicitud no aprobada" }).waitFor();
    }
    assert.equal(await btn("Simular desembolso").count(), 0);
  }
  console.log("Cuatro semanas y voto negativo verificados");
} finally {
  await browser.close();
}
