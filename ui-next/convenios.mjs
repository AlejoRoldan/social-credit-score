import { project, initial } from "./proyeccion.mjs";
import { blend } from "./mixta.mjs";

export const profiles = [
  [
    "Fundación",
    "Fundación Raíces",
    "Emprendedoras del valle",
    "Emprendedoras",
    "Fortalecer pequeños negocios",
  ],
  [
    "Empresa",
    "Grupo Horizonte",
    "Bienestar en equipo",
    "Trabajadores",
    "Acompañar gastos imprevistos",
  ],
  [
    "Fondo de empleados",
    "Fondo Encuentro",
    "Red de apoyo",
    "Asociados",
    "Facilitar el acceso al crédito",
  ],
  [
    "Caja de compensación",
    "Caja Senderos",
    "Hogares con futuro",
    "Familias",
    "Apoyar la economía familiar",
  ],
  [
    "Cooperativa",
    "Cooperativa Laurel",
    "Comercio de barrio",
    "Asociados",
    "Financiar compras de inventario",
  ],
  [
    "Entidad territorial",
    "Municipio del Valle",
    "Oportunidades locales",
    "Emprendedoras",
    "Ampliar la cobertura territorial",
  ],
];
export const groups = [
  "Emprendedoras",
  "Trabajadores",
  "Asociados",
  "Familias",
];
// Posiciones esquemáticas y solicitudes mensuales ilustrativas por población.
export const places = [
  { city: "Medellín", area: "Manrique", x: 64, y: 37, d: [180, 210, 120, 230] },
  { city: "Medellín", area: "Robledo", x: 32, y: 43, d: [145, 165, 110, 190] },
  { city: "Medellín", area: "Belén", x: 35, y: 66, d: [110, 185, 115, 155] },
  { city: "Bello", area: "Niquía", x: 53, y: 14, d: [125, 155, 85, 165] },
  { city: "Envigado", area: "La Mina", x: 70, y: 77, d: [80, 120, 95, 130] },
  { city: "Itagüí", area: "Santa María", x: 46, y: 88, d: [135, 190, 90, 145] },
];
export const plans = [
  {
    name: "Semilla",
    base: 890000,
    unit: 2200,
    limit: 1,
    feature: "Informe trimestral",
  },
  {
    name: "Comunidad",
    base: 1800000,
    unit: 1200,
    limit: 5,
    feature: "Informe mensual y marca compartida",
  },
  {
    name: "Territorio",
    base: 3900000,
    unit: 600,
    limit: 15,
    feature: "Informes a medida e integración API",
  },
];
export function start(i = 0) {
  const [, brand, title, group] = profiles[i];
  return {
    i,
    brand,
    title,
    group,
    place: 0,
    budget: 10000000,
    term: 12,
    fund: true,
    plan: 1,
    fee: plans[1].base,
    unit: plans[1].unit,
    loss: initial.loss,
    grant: 8000,
  };
}
export function simulate(c, fund = c.fund) {
  const volume = places[c.place].d[groups.indexOf(c.group)];
  const mix = {
    ...blend,
    clients: 1,
    maximum: 1,
    fee: c.fee,
    perLoan: c.unit,
    until: c.term,
    reserve: fund ? c.budget : 0,
    limit: fund ? c.term : 0,
    grant: c.grant,
    budget: fund ? 0 : c.budget,
    term: fund ? 0 : c.term,
  };
  const r = project(
    { ...initial, volume, growth: 0, loss: c.loss },
    "debt",
    mix,
  );
  let spent = 0,
    people = 0;
  const rows = r.months.slice(0, c.term).map((t) => {
    const applied = t.covered + t.support;
    spent += applied;
    people += t.count;
    return {
      month: t.month,
      count: t.count,
      people,
      applied,
      spent,
      left: c.budget - spent,
      license: t.b2b,
      cost: t.service + t.setup,
      lost: t.bad,
      gap: fund ? t.bad - t.covered : t.count * c.grant - t.support,
    };
  });
  const sum = (k) => rows.reduce((n, t) => n + t[k], 0);
  const fees = sum("license"),
    cost = spent + fees;
  return {
    rows,
    volume,
    people,
    spent,
    fees,
    cost,
    per: people ? cost / people : 0,
    capital: people * initial.principal,
    margin: fees - sum("cost"),
    gap: sum("gap"),
    lost: sum("lost"),
    end: rows.find((t) => t.left < 0.01)?.month,
  };
}
export function csv(c) {
  const { rows } = simulate(c);
  const safe = (x) =>
    '"' +
    String(x)
      .replace(/[\r\n]/g, " ")
      .replace(/^\s*[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  return (
    "\ufeff" +
    [
      [
        "Simulación COP",
        c.brand,
        c.title,
        profiles[c.i][0],
        places[c.place].city,
        places[c.place].area,
        c.group,
      ],
      [
        "Modalidad",
        c.fund ? "Primera pérdida" : "Apoyo por crédito",
        "Presupuesto",
        c.budget,
        "Pérdida %",
        String(c.loss).replace(".", ","),
        "Apoyo unitario si aplica",
        c.grant,
      ],
      [
        "Plan",
        plans[c.plan].name,
        "Base mensual",
        c.fee,
        "Por crédito",
        c.unit,
      ],
      [
        "Mes",
        "Créditos",
        "Personas estimadas acumuladas",
        "Aplicado",
        "Acumulado",
        "Disponible",
        "Factura B2B",
        "Costo directo B2B",
        "Pérdida",
        "Sin cubrir",
      ],
      ...rows.map((t) => Object.values(t).map(Math.round)),
    ]
      .map((row) => row.map(safe).join(";"))
      .join("\r\n")
  );
}
