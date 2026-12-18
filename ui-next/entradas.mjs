import { readFileSync, writeFileSync } from "node:fs";
const html = readFileSync("dist/index.html", "utf8");
for (const [file, surface, title] of [
  ["Operaciones", "ops", "Centro de operaciones"],
  ["Inversionistas", "invest", "Simulador de aportes"],
]) {
  writeFileSync(
    "dist/" + file + ".html",
    html
      .replace("<html ", '<html data-surface="' + surface + '" ')
      .replace(
        /<title>.*?<\/title>/,
        "<title>Entrevecinos · " + title + "</title>",
      ),
  );
}
