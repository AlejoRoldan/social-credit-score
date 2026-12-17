import { calcAPCA } from "apca-w3";
import { readFileSync } from "node:fs";
const css = readFileSync("tokens.css", "utf8");
const colors = Object.fromEntries(
  [...css.matchAll(/--color-(\w+):\s*(#\w+)/g)].map((m) => [m[1], m[2]]),
);
for (const [fg, bg] of [
  ["ink", "paper"],
  ["muted", "paper"],
  ["forest", "sage"],
  ["sheet", "clay"],
  ["sheet", "forest"],
  ["gold", "forest"],
  ["alert", "coral"],
]) {
  console.log(fg, bg, Math.round(calcAPCA(colors[fg], colors[bg])));
}
