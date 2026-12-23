import { chromium } from "playwright-core";
import { testInstant } from "../backend/fixtures/catalog-clock.mjs";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await p.clock.setFixedTime(testInstant);
  p.setDefaultTimeout(3500);
  p.on("pageerror", (e) => console.log("error", e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  await p.goto(new URL("dist/index.html", import.meta.url).href);
  await p.getByRole("button", { name: "Saltar intro" }).click();
  await p.locator(".hero").waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(900);
  for (const width of [320, 470, 390]) {
    await p.setViewportSize({ width, height: 844 });
    await p.screenshot({ path: "dist/p" + width + ".png" });
  }
  await p.evaluate(() => {
    const original = document.startViewTransition.bind(document);
    document.startViewTransition = (fn) => {
      const t = original(fn);
      window.ready = t.ready.then(() => {
        window.anims = document
          .getAnimations()
          .filter((a) => a.effect.pseudoElement?.includes("view-transition"));
        for (const a of window.anims) {
          a.pause();
          a.currentTime = 0;
        }
        return window.anims.map((a) => a.effect.pseudoElement);
      });
      window.done = t.finished;
      return t;
    };
  });
  let n = 0;
  for (const [tab, name] of [
    ["Libreta", "wallet"],
    ["Inicio", "wallet"],
    ["Círculo", "circle"],
    ["Inicio", "circle"],
  ]) {
    await p.locator("nav").getByRole("button", { name: tab }).click();
    const list = await p.evaluate(() => window.ready);
    assert(
      !list.includes(
        "::view-transition-group(" +
          (name === "wallet" ? "circle" : "wallet") +
          ")",
      ),
    );
    assert(
      list.includes("::view-transition-group(" + name + ")"),
      list.join(","),
    );
    for (const t of [0, 30, 60, 90, 120, 150, 180, 220, 260, 320, 400]) {
      await p.evaluate(
        (t) => window.anims.forEach((a) => (a.currentTime = t)),
        t,
      );
      await p.screenshot({ path: "dist/frame" + n++ + ".png" });
    }
    await p.evaluate(() => {
      window.anims.forEach((a) => a.finish());
      return window.done;
    });
    await p.waitForTimeout(400);
    await p.screenshot({ path: "dist/" + tab + ".png" });
  }
  console.log("Transiciones verificadas");
} finally {
  await browser.close();
}
