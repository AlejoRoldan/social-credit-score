const fs = require("fs");
const font = (k) =>
  fs
    .readFileSync(
      "node_modules/@fontsource-variable/" +
        k +
        "/files/" +
        k +
        "-latin-wght-normal.woff2",
    )
    .toString("base64");
const svg = fs.readFileSync("simbolo.svg", "utf8");
const palette = [
  ["Bosque", "#104A3E"],
  ["Terracota", "#AC3D1C"],
  ["Papel", "#F8F5EC"],
  ["Salvia", "#DCEBDC"],
  ["Sol", "#FFCC76"],
  ["Tinta", "#122F29"],
];
fs.writeFileSync(
  "dist/Marca-Entrevecinos.html",
  `<!doctype html><html lang="es-CO"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Entrevecinos · Guía de identidad</title>
<style>@font-face{font-family:Manrope;src:url(data:font/woff2;base64,${font("manrope")});font-weight:200 800}@font-face{font-family:Fraunces;src:url(data:font/woff2;base64,${font("fraunces")});font-weight:100 900}
*{box-sizing:border-box}body{background:#e6eada;color:#122f29;font:16px/1.52 Manrope,Arial;margin:0}main{max-width:860px;margin:auto;padding:clamp(22px,5vw,56px);background:#f8f5ec}header,.brand{display:flex;align-items:center;gap:14px}header{justify-content:space-between;padding-bottom:24px;border-bottom:1px solid #cad7ca}small{letter-spacing:.08em;text-transform:uppercase;font-weight:750;color:#104a3e}.brand{font:650 clamp(23px,4vw,38px) Fraunces;letter-spacing:-.05em}.brand svg{width:1.36em}h1,h2,h3{font:520 30px/1.1 Fraunces;letter-spacing:-.04em;margin:0}h1{font-size:clamp(38px,7vw,66px);max-width:560px}em{color:#ac3d1c;font-style:normal;display:block}article{display:grid;grid-template-columns:1fr 26%;gap:24px;align-items:center;margin:34px 0}article svg{width:100%;padding:12%;border:1px solid #bdccc2;border-radius:50%}p{margin:10px 0 0}section{margin:28px 0 0}ul{list-style:none;padding:0;display:grid;grid-template-columns:repeat(6,1fr);gap:8px}i{display:block;height:66px;border:1px solid #112f291c;border-radius:13px;margin-bottom:8px}li{font-size:14px}li b{display:block}code{font-size:13px}aside{background:#104a3e;color:#fffef9;padding:24px;border-radius:26px;display:grid;grid-template-columns:1fr 1fr;gap:18px}aside h3{color:#ffcc76}aside p{font-size:14px}strong{font-variant-numeric:tabular-nums}footer{margin-top:30px;border-top:1px solid #cad7ca;padding-top:18px;font-size:14px} @media(max-width:620px){article{display:block}article svg{display:none}ul{grid-template-columns:repeat(3,1fr)}aside{grid-template-columns:1fr}header small{font-size:10px;text-align:right}}@media print{@page{size:A4;margin:0}main{padding:12mm}body{print-color-adjust:exact}section{break-inside:avoid}}
</style><main><header><span class="brand">${svg}entrevecinos</span><small>Identidad visual · V6</small></header>
<article><div><h1>El crédito empieza <em>entre vecinos.</em></h1><p>Cinco casas rodean un punto de encuentro. Cada una representa uno de los cinco respaldos que necesita Diana para presentar su solicitud.</p></div>${svg}</article>
<section><h2>El color del barrio</h2><ul>${palette.map(([n, c]) => '<li><i style="background:' + c + '"></i><b>' + n + "</b><code>" + c + "</code></li>").join("")}</ul><p>Usa bosque para los saldos, terracota para la acción principal y tinta sobre papel para la lectura. Acompaña los estados con texto o un icono.</p></section>
<section><aside><div><h3>Fraunces</h3><p>Títulos y cifras principales · Peso 520</p><h3 style="margin-top:12px;color:white">Hola, Diana.</h3></div><div><h3 style="font-family:Manrope;font-weight:720">Manrope</h3><p>Controles y lectura · Pesos 400 a 750</p><p><strong>5 cuotas de $66.000</strong></p></div></aside></section>
<section><h2>Cómo hablamos</h2><p>Cuenta qué pasó y qué puede hacer la persona. Ante una cuota pendiente, muestra el valor y la fecha. Ofrece registrar el pago o pedir ayuda en privado, sin presionar.</p></section>
<footer>Mantén el símbolo sobre un fondo claro y deja a su alrededor un espacio equivalente al punto central. Conserva el movimiento breve del barrio y respeta la preferencia de movimiento reducido.</footer></main></html>`,
);
