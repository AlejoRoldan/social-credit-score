import { catalog, inPeriod } from "../backend/domain/credit-engine-state.mjs";
import { writeFileSync } from "node:fs";
import { installmentAt, effectiveAnnual } from "./cost-review.mjs";
import { base, economy } from "./economia.mjs";
function start() {
  const $ = (id) => document.getElementById(id);
  const fmt = (n) => Math.round(n).toLocaleString("es-CO");
  const money = (n) => (n < 0 ? "−" : "") + "$" + fmt(Math.abs(n));
  const labels = {
    principal: "Monto por crédito",
    weeks: "Semanas",
    share: "Productivo urbano (%)",
    consumer: "Consumo (% EA)",
    business: "Popular productivo urbano (% EA)",
    funding: "Costo del capital (% EA)",
    loss: "Pérdida neta por ciclo (%)",
    tech: "Plataforma",
    identity: "Validación",
    payout: "Desembolso",
    collection: "Recaudo por cuota",
    support: "Atención y cobranza",
    acquisition: "Adquisición por crédito",
    fixed: "Estructura mensual",
    volume: "Créditos al mes",
    partner: "Apoyo externo por crédito",
    buffer: "Colchón de liquidez (%)",
  };
  const groups = {
    "Oferta y mezcla": ["principal", "weeks", "share", "consumer", "business"],
    "Riesgo y operación por crédito": [
      "funding",
      "loss",
      "tech",
      "identity",
      "payout",
      "collection",
      "support",
      "acquisition",
    ],
    "Escala y liquidez": ["fixed", "volume", "partner", "buffer"],
  };
  for (const [title, keys] of Object.entries(groups)) {
    $("fields").innerHTML +=
      "<fieldset><legend>" +
      title +
      "</legend>" +
      keys
        .map(
          (k) =>
            "<label>" +
            labels[k] +
            (k === "weeks"
              ? '<select id="weeks"><option>4</option><option>5</option><option>8</option></select>'
              : '<input required type="number" min="' +
                (["principal", "volume"].includes(k) ? 1 : 0) +
                '" max="' +
                ([
                  "share",
                  "loss",
                  "funding",
                  "business",
                  "consumer",
                  "buffer",
                ].includes(k)
                  ? 100
                  : k === "volume"
                    ? 1000000
                    : 100000000000) +
                '" step="' +
                (["principal", "volume"].includes(k) ? 1 : "any") +
                '" id="' +
                k +
                '">') +
            "</label>",
        )
        .join("") +
      "</fieldset>";
  }
  function table(headers, rows) {
    return (
      '<div class="scroll"><table><thead><tr>' +
      headers.map((h) => "<th>" + h + "</th>").join("") +
      "</tr></thead><tbody>" +
      rows
        .map(
          (r) => "<tr>" + r.map((c) => "<td>" + c + "</td>").join("") + "</tr>",
        )
        .join("") +
      "</tbody></table></div>"
    );
  }
  function render() {
    try {
      if (!$("fields").checkValidity())
        throw Error("Completa los campos con valores válidos.");
      const p = Object.fromEntries(
        Object.keys(base).map((k) => [k, +$(k).value]),
      );
      const x = economy(p),
        s = x.stage(p.volume);
      const points = x.threshold && x.threshold < 1e7 ? [x.threshold] : [];
      const warning =
        (p.share < 100 && p.consumer >= catalog.consumo.cap * 100) ||
        (p.share > 0 && p.business >= catalog.urbano.cap * 100);
      const costs = [
        ["Ingreso por intereses", x.interest],
        ["Operación", x.operations],
        ["Pérdida esperada", x.loss],
        ["Costo del capital", x.funding],
      ];
      const max = Math.max(1, ...costs.map((r) => r[1]));
      $("result").innerHTML =
        (!inPeriod(new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Bogota" }).format(Date.now()))
          ? '<p class="alert">Sin referencia vigente. Estos resultados son históricos.</p>'
          : warning
          ? '<p class="alert">Una tasa alcanza o excede la referencia del catálogo. Descartar como oferta.</p>'
          : "") +
        '<div class="hero"><small>Resultado económico mensual · COP</small><strong>' +
        money(s.result) +
        "</strong><p>Margen por crédito con apoyo · " +
        money(x.net) +
        "</p><p>Equilibrio · " +
        (x.threshold
          ? fmt(x.threshold) + " créditos al mes"
          : "Inalcanzable con esta mezcla") +
        "</p></div>" +
        "<h2>Lo que paga el vecino</h2>" +
        table(
          ["Modalidad", "Cuota", "Interés total", "Margen¹"],
          [
            ["Consumo", x.c],
            ["Popular urbano", x.b],
          ].map(([title, o]) => [
            title,
            money(o.payment),
            money(o.interest),
            money(o.margin),
          ]),
        ) +
        "<p>¹ Antes de fijos y apoyo. Plataforma y otros cobros al vecino · $0. Cuotas iguales vencidas cada siete días, redondeadas hacia abajo al peso.</p><h2>Por crédito promedio</h2>" +
        costs
          .map(
            ([k, v]) =>
              '<div class="line">' +
              k +
              "<b>" +
              money(v) +
              '</b></div><div class="bar"><i style="width:' +
              (v / max) * 100 +
              '%"></i></div>',
          )
          .join("") +
        "<p>Margen sin apoyo · <b>" +
        money(x.margin) +
        "</b>. Para cubrir también los fijos a este volumen se requieren " +
        money(s.required) +
        " de apoyo total por operación. Faltante adicional · " +
        money(Math.max(0, s.required - p.partner)) +
        ".</p>" +
        "<h2>Expansión a régimen estable</h2>" +
        table(
          [
            "Créditos/mes",
            "Resultado/mes",
            "Capital²",
            "Apoyo unitario requerido",
          ],
          [...new Set([50, 200, 500, 1000, p.volume, ...points])]
            .sort((a, b) => a - b)
            .map((n) => {
              const a = x.stage(n);
              return [
                fmt(n),
                money(a.result),
                money(a.capital),
                money(a.required),
              ];
            }),
        ) +
        "<p>² Cartera media de " +
        money(s.portfolio) +
        " al volumen elegido, más el colchón indicado. No cubre pérdidas de arranque, retrasos, impuestos ni picos de caja.</p>" +
        "<h2>Si suben las pérdidas</h2>" +
        table(
          ["Pérdida por ciclo", "Margen con apoyo", "Resultado mensual"],
          [
            ...new Set([
              p.loss,
              Math.min(100, p.loss + 1),
              Math.min(100, p.loss + 3),
            ]),
          ].map((loss) => {
            const a = economy({ ...p, loss });
            return [
              loss.toFixed(2) + " %",
              money(a.net),
              money(a.stage(p.volume).result),
            ];
          }),
        );
    } catch (e) {
      $("result").textContent = e.message;
    }
  }
  function set(values) {
    for (const k in values) $(k).value = values[k];
    render();
  }
  $("fields").oninput = render;
  $("fields").onsubmit = (e) => e.preventDefault();
  $("reset").onclick = () => set(base);
  $("ally").onclick = () => set({ ...base, partner: 12000 });
  $("lean").onclick = () =>
    set({
      ...base,
      weeks: 8,
      principal: 400000,
      funding: 8,
      loss: 0.5,
      identity: 200,
      collection: 60,
      acquisition: 100,
      tech: 200,
      payout: 300,
      support: 400,
    });
  set(base);
}
const html = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Entrevecinos · Economía del crédito</title>
<style>*{box-sizing:border-box}body{margin:auto;max-width:1200px;padding:clamp(12px,3vw,36px);background:linear-gradient(150deg,#fff3dc,#e4f1e6 45%,#fcf7ed);color:#163c32;font:16px/1.5 system-ui}h1,h2,strong{font:600 2em/1.1 Georgia}h1{font-size:clamp(32px,5vw,55px);margin:.4em 0}h2{font-size:24px}small,legend{font-weight:750}main{display:grid;grid-template-columns:36% 1fr;gap:22px;margin:20px 0}section,fieldset,footer{background:#ffffffbf;border:1px solid white;border-radius:24px;padding:18px;min-width:0}fieldset{margin:0 0 16px}legend{padding:0 5px}label,.line{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:8px 0;font-size:14px}input,select{width:43%;padding:9px;border-radius:10px;border:1px solid #90ac9f;color:inherit;font-size:16px}button{background:#164d41;border:0;color:white;padding:13px 17px;border-radius:32px;margin:4px 3px;font-weight:bold;cursor:pointer}button:first-child{background:#a93918}.hero{background:linear-gradient(120deg,#103e34,#216854);padding:22px;border-radius:18px;color:white}.hero strong{display:block;margin:14px 0;color:#ffdc94;overflow-wrap:anywhere}.hero p{margin:4px 0}.scroll{overflow:auto}table{border-collapse:collapse;width:100%;font-size:14px;text-align:right}td,th{border-bottom:1px solid #dae3d5;padding:9px 6px}td:first-child,th:first-child{text-align:left}.bar{height:9px;background:#e3ede3;border-radius:8px;overflow:hidden}.bar i{display:block;height:100%;background:#bf532e}.bar:first-of-type i{background:#197357}p{font-size:15px}a{color:#115346}.alert{color:#922808;font-weight:bold} @media(max-width:760px){main{display:flex;flex-direction:column}section{order:-1}input{width:46%}}@media print{button{display:none}body{padding:0}main{display:block}.scroll{overflow:visible}}</style>
<small>ENTREVECINOS　/　ESTUDIO INTERNO　·　17 DIC 2026</small><h1>¿Cuándo se sostiene el crédito?</h1>
<p>Hipótesis editables en COP. El operador presta y asume los costos. Los tres botones restablecen todas las variables. Ningún escenario es una tarifa aprobada.</p>
<button id="reset">Base sin apoyo</button><button id="ally">Aliado hipotético</button><button id="lean">Operación eficiente</button>
<main><form id="fields"></form><section id="result" aria-live="polite"></section></main>
<footer><h2>Cómo leer el modelo</h2><p>La tasa efectiva anual se convierte a períodos de 7 días con año de 365. Se suma el saldo inicial de cada semana para estimar fondeo y cartera promedio, con originación uniforme y 365/84 semanas por mes. La pérdida neta por ciclo es una fracción del capital, después de recuperaciones. Se supone cobro completo de intereses. Los retrasos pueden empeorar el resultado.</p>
<p>La estructura mensual agrupa personal, soporte fijo, cumplimiento e infraestructura. El apoyo es un aporte hipotético del aliado sin recobro al usuario. El escenario eficiente supone menores costos y pérdidas y mayor monto y plazo. Exige validación antes de escalar. La mezcla corresponde a créditos de igual monto y plazo. No cambiar la clasificación para cobrar una tasa mayor.</p>
<p>Referencias del ${catalog.from} al ${catalog.until} según la <a href="${catalog.source}">SFC</a> · Consumo y ordinario ${(catalog.consumo.cap * 100).toLocaleString("es-CO")} % EA y popular productivo urbano ${(catalog.urbano.cap * 100).toLocaleString("es-CO")} % EA. La modalidad se debe acreditar. No se evalúan otras modalidades. Requiere validación jurídica. No autoriza desembolsos. <a href="https://normograma.superservicios.gov.co/NORMOGRAMA/compilacion/docs/ley_2439_2024.htm">Ley 2439, art. 7</a>.</p></footer>
<script>const catalog=${JSON.stringify(catalog)};${inPeriod};const base=${JSON.stringify(base)};${installmentAt};${effectiveAnnual};${economy};(${start})();</script></html>`;
writeFileSync(process.argv[2] || "dist/Modelo-Entrevecinos.html", html);
