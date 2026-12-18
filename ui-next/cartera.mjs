import { samplePlan } from "./proyeccion.mjs";
const first = [
  "Diana",
  "Elena",
  "Luis",
  "Camilo",
  "María",
  "Rosa",
  "Ana",
  "Luz",
  "Nicolás",
  "Mariana",
  "José",
  "Pilar",
  "Andrés",
  "Marta",
  "Sofía",
  "Óscar",
  "Laura",
  "Jaime",
];
const last = [
  "Mora",
  "López",
  "Ríos",
  "Ruiz",
  "Rojas",
  "Mejía",
  "Soto",
  "Ospina",
  "Posada",
  "Gómez",
  "Jaramillo",
  "Ramírez",
  "Moreno",
  "Torres",
  "Arias",
  "Gil",
  "Restrepo",
  "Ortiz",
  "Rivas",
  "Santos",
];
const districts = ["Belén", "Aranjuez", "La América", "Robledo", "Manrique"];
const plans = new Map();
export function fixtures() {
  let seed = 241117;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const loans = [];
  for (let age = 0; age < 150; age++) {
    const size = Math.round(
      10 + 4 * Math.sin(age / 12) + 8 * (1 - age / 150) + rand() * 7,
    );
    for (let i = 0; i < size; i++) {
      const urban = rand() < 0.44,
        weeks = [4, 5, 8][Math.floor(rand() * 3)],
        amount = 200000 + 100000 * Math.floor(3 * rand()),
        key = [amount, weeks, urban].join();
      if (!plans.has(key)) plans.set(key, samplePlan(amount, weeks, urban));
      const plan = plans.get(key);
      const due = Math.min(weeks, Math.floor(age / 7)),
        draw = rand();
      const lag = draw < 0.008 ? 6 : draw < 0.036 ? 2 : draw < 0.09 ? 1 : 0;
      const paid = age >= weeks * 7 + lag * 7 ? weeks : Math.max(0, due - lag);
      const index = loans.length;
      loans.push({
        id: "EV-" + (6200 - index),
        name:
          first[Math.floor(rand() * first.length)] +
          " " +
          last[Math.floor(rand() * last.length)],
        index: Math.floor(rand() * 8),
        district: districts[Math.floor(rand() * 5)],
        age,
        urban,
        plan,
        paid,
        lag,
        first: rand() < 0.38,
        lessons: Math.floor(rand() * 7),
      });
    }
  }
  return loans;
}
export const cutoff = Date.UTC(2026, 11, 17);
export function view(loan, extra = 0) {
  const { plan, age } = loan,
    paid = Math.min(plan.weeks, loan.paid + extra);
  const principal = paid ? plan.schedule[paid - 1].balance : plan.amount;
  const days = principal ? Math.max(0, age - 7 * (paid + 1)) : 0;
  const group =
    principal === 0
      ? "Cerrado"
      : days > 30
        ? "Más de 30 días"
        : days > 7
          ? "8 a 30 días"
          : days
            ? "1 a 7 días"
            : "Al día";
  const overdue =
    Math.max(0, Math.min(plan.weeks, Math.floor((age - 1) / 7)) - paid) *
    plan.installment;
  return {
    ...loan,
    paid,
    principal,
    days,
    group,
    overdue,
    next: cutoff + (7 * (paid + 1) - age) * 86400000,
  };
}
export function history(loans, changes) {
  return Array.from({ length: 13 }, (_, i) => {
    const day = (12 - i) * 7;
    let book = 0,
      late = 0,
      count = 0;
    for (const loan of loans) {
      const age = loan.age - day;
      if (age < 0) continue;
      const { plan } = loan;
      const paid = day
        ? Math.max(0, Math.min(plan.weeks, Math.floor(age / 7) - loan.lag))
        : loan.paid + (changes[loan.id]?.paid || 0);
      const balance = paid ? plan.schedule[paid - 1].balance : plan.amount;
      book += balance;
      if (balance) count++;
      if (age > 7 * (paid + 1)) late += balance;
    }
    return { day, book, late, count };
  });
}
