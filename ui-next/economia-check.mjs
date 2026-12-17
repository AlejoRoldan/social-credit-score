import assert from "node:assert/strict";
import { base, economy } from "./economia.mjs";
import { scenarios, effectiveAnnual } from "./cost-review.mjs";
import { chromium } from "playwright-core";
const rows = scenarios(0.24);
assert.equal(rows.length, 9);
for (const r of rows) {
  assert(r.oldEA > 2 && r.ea <= 0.24 && r.ea > 0.239);
}
assert(effectiveAnnual(299000, Array(5).fill(60746)) > 0.24);
const x = economy(base);
assert.equal(x.threshold, null);
assert.equal(x.stage(500).required, 17887);
assert.equal(x.c.interest, 3730);
const y = economy({ ...base, partner: 12000 });
assert.equal(y.threshold, 982);
assert(y.stage(982).result >= 0 && y.stage(981).result < 0);
assert.equal(y.c.payment, x.c.payment);
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(3500);
  await p.context().setOffline(true);
  await p.goto(
    new URL("./dist/Modelo-Entrevecinos.html", import.meta.url).href,
  );
  await p.getByText(/Inalcanzable/).waitFor();
  await p.locator("#ally").click();
  await p.getByText(/982 créditos al mes/).waitFor();
  await p.locator("#lean").click();
  await p.getByText(/2.126 créditos al mes/).waitFor();
  await p.locator("#consumer").fill("30");
  await p.locator(".alert").waitFor();
  await p.locator("#reset").click();
  for (const width of [360, 1200]) {
    await p.setViewportSize({ width, height: 920 });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  console.log("Economía OK");
} finally {
  await browser.close();
}
