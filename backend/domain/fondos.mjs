// Núcleo del piloto V14. Los importes son pesos enteros. Una institución por estado.
export const roles = [
  "Dirección",
  "Administración",
  "Analista",
  "Asesor de campo",
  "Tesorería",
  "Auditoría",
  "Inversionista",
  "Beneficiario",
];
export const entities = [
  "Fundación Raíces",
  "Cooperativa Laurel",
  "Fondo Horizonte",
];
export const types = {
  fund: "Crear fondo",
  credit: "Desembolso",
  pay: "Recaudo",
  in: "Aporte",
  out: "Retiro",
  hold: "Reserva",
  free: "Liberación",
  expense: "Gasto",
  income: "Ingreso operativo",
  extend: "Reestructuración",
  reverse: "Reverso",
  match: "Conciliación",
  close: "Cierre mensual",
  follow: "Seguimiento",
};
const rules = {
  fund: [0, 1],
  credit: [0, 1, 2, 3],
  pay: [0, 1, 4],
  in: [0, 1, 4],
  out: [0, 1, 4],
  hold: [0, 1, 4],
  free: [0, 1, 4],
  expense: [0, 1, 4],
  income: [0, 1, 4],
  extend: [0, 1, 2],
  reverse: [0, 1, 4],
  match: [0, 1, 4],
  close: [0, 1, 4],
  follow: [0, 1, 2, 3],
};
export const can = (role, k) =>
  typeof k === "string" && Object.hasOwn(rules, k) && rules[k].includes(role);
export const approve = (role, k) =>
  [0, 1].includes(role) || (role === 4 && ["credit", "extend"].includes(k));
export const dual = (k) => !["pay", "match", "follow"].includes(k);
export const total = (list, fn) => list.reduce((a, x) => a + fn(x), 0);
const check = (ok, msg) => {
  if (!ok) throw new Error(msg);
};
const clean = (s) => {
  check(
    typeof s === "string" && s.trim().length >= 2 && s.length <= 80,
    "Escribe entre 2 y 80 caracteres.",
  );
  return s.trim();
};
const money = (n) => {
  check(
    Number.isSafeInteger(n) && n > 0 && n <= 1e12,
    "Usa pesos enteros positivos hasta un billón.",
  );
  return n;
};
export const nextMonth = (date, n = 1) => {
  const d = new Date(date + "T00:00:00Z");
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n + 1, 0))
    .toISOString()
    .slice(0, 10);
};
const plan = (date, amount, months) => {
  check(
    Number.isInteger(months) && months >= 1 && months <= 36 && amount >= months,
    "Elige de 1 a 36 cuotas con al menos un peso cada una.",
  );
  const base = Math.floor(amount / months);
  return Array.from({ length: months }, (_, i) => ({
    due: nextMonth(date, i + 1),
    left: i === months - 1 ? amount - base * i : base,
  }));
};
export const balance = (l) => total(l.schedule, (t) => t.left);
export function days(l, date) {
  const due = l.schedule.find((x) => x.left > 0);
  return due
    ? Math.max(0, (Date.parse(date) - Date.parse(due.due)) / 86400000)
    : 0;
}
export function metrics(f) {
  const loans = f.loans,
    book = total(loans, balance),
    deposit = f.capital,
    people = new Set(loans.map((l) => l.person.toLowerCase())).size;
  const par = (n) =>
    book
      ? (100 * total(loans, (l) => (days(l, f.date) >= n ? balance(l) : 0))) /
        book
      : 0;
  const due = total(loans, (l) =>
    total(l.schedule, (t) => (t.due <= f.date ? t.left : 0)),
  );
  const denominator = f.recovered + due;
  return {
    book,
    cash: f.cash,
    hold: f.hold,
    available: f.cash - f.hold,
    capital: deposit,
    placed: f.placed,
    recovered: f.recovered,
    people,
    active: loans.filter((l) => balance(l) > 0).length,
    par30: par(30),
    par90: par(90),
    due,
    rotation: deposit > 0 ? f.placed / deposit : null,
    use: f.cash + book ? (100 * book) / (f.cash + book) : null,
    collection: denominator ? (100 * f.recovered) / denominator : null,
    oss: f.expense ? (100 * f.income) / f.expense : null,
    cost: people ? f.expense / people : null,
    income: f.income,
    expense: f.expense,
  };
}
function empty(id, name, date) {
  return {
    id,
    name,
    date,
    cash: 0,
    capital: 0,
    hold: 0,
    placed: 0,
    recovered: 0,
    expense: 0,
    income: 0,
    loans: [],
    moves: [],
    closes: [],
    bank: null,
  };
}
function run(f, a, id, who) {
  const k = a.kind,
    amt = a.amount || 0;
  const loan = f.loans.find((l) => l.id === a.loan);
  let undo = null,
    delta = 0;
  if (["pay", "extend", "follow"].includes(k))
    check(loan && balance(loan) > 0, "Selecciona un crédito activo.");
  if (
    [
      "in",
      "fund",
      "out",
      "pay",
      "credit",
      "hold",
      "free",
      "expense",
      "income",
    ].includes(k)
  )
    money(amt);
  if (k === "in" || k === "fund") {
    delta = amt;
    f.capital += amt;
  } else if (k === "out") {
    check(amt <= f.capital, "El retiro supera los aportes netos.");
    delta = -amt;
    f.capital -= amt;
  } else if (k === "hold") f.hold += amt;
  else if (k === "free") f.hold -= amt;
  else if (k === "expense") {
    f.expense += amt;
    delta = -amt;
  } else if (k === "income") {
    f.income += amt;
    delta = amt;
  } else if (k === "credit") {
    const person = clean(a.person);
    f.loans.push({
      id,
      person,
      amount: amt,
      date: f.date,
      schedule: plan(f.date, amt, a.months),
    });
    f.placed += amt;
    delta = -amt;
  } else if (k === "pay") {
    check(
      !f.moves.some(
        (t) =>
          t.kind === "pay" && t.note.toLowerCase() === a.note.toLowerCase(),
      ),
      "Esta referencia ya se registró en el fondo.",
    );
    check(amt <= balance(loan), "El recaudo supera el saldo del crédito.");
    undo = structuredClone(loan.schedule);
    let rest = amt;
    for (const t of loan.schedule) {
      const n = Math.min(t.left, rest);
      t.left -= n;
      rest -= n;
    }
    f.recovered += amt;
    delta = amt;
  } else if (k === "extend") {
    loan.schedule = plan(f.date, balance(loan), a.months);
  } else if (k === "reverse") {
    const m = f.moves.find((t) => t.id === a.target);
    check(
      m &&
        m.kind === "pay" &&
        m.date === f.date &&
        f.moves
          .filter(
            (v) =>
              v.loan === m.loan &&
              ["pay", "extend", "reverse"].includes(v.kind),
          )
          .at(-1) === m,
      "Solo puedes corregir el último recaudo vigente del mes por crédito.",
    );
    f.loans.find((l) => l.id === m.loan).schedule = structuredClone(m.undo);
    f.recovered -= m.amount;
    delta = -m.amount;
  } else if (k === "match") {
    check(
      Number.isSafeInteger(a.amount) &&
        amt >= 0 &&
        amt <= Number.MAX_SAFE_INTEGER,
      "Saldo bancario inválido.",
    );
    f.bank = amt;
  } else if (k === "close") {
    check(f.bank === f.cash, "Concilia el saldo exacto antes del cierre.");
    f.closes.push({ date: f.date, ...metrics(f), by: who, id });
  } else check(k === "follow", "Movimiento desconocido.");
  f.cash += delta;
  check(
    f.cash >= f.hold && f.hold >= 0,
    "Saldo disponible o reserva insuficiente.",
  );
  check(
    [f.cash, f.capital, f.placed, f.recovered, f.income, f.expense].every(
      Number.isSafeInteger,
    ) && f.cash + f.placed - f.recovered === f.capital + f.income - f.expense,
    "El movimiento no cuadra o excede los límites.",
  );
  if (!["match", "follow"].includes(k)) f.bank = null;
  f.moves.push({
    id,
    date: f.date,
    kind: k,
    amount: k === "reverse" ? -delta : amt,
    delta,
    cash: f.cash,
    hold: f.hold,
    note: a.note,
    loan:
      k === "credit"
        ? id
        : k === "reverse"
          ? f.moves.find((v) => v.id === a.target).loan
          : a.loan,
    who,
    undo,
  });
  if (k === "close") f.date = nextMonth(f.date);
}
export function institution(org, name) {
  return {
    org,
    orgName: clean(name),
    rev: 0,
    funds: [empty(1, "Fondo inicial", "2026-12-31")],
    pending: [],
    audit: [],
  };
}
export function seed(org) {
  const s = { org, rev: 0, funds: [], pending: [], audit: [] };
  for (let j = 0; j < 2; j++) {
    const f = empty(
      j + 1,
      ["Emprendedoras del valle", "Comercio de barrio"][j],
      "2026-06-30",
    );
    const unit = (org + 1) * (j ? 500000 : 1000000);
    const add = (kind, n, extra = {}) =>
      run(
        f,
        { kind, amount: n * unit, note: "Apertura de prueba", ...extra },
        -1 - f.moves.length,
        "Demo",
      );
    add("fund", 100);
    add("credit", 30, { months: 15, person: "Taller Luna" });
    add("credit", 18, { months: 12, person: "Café Roble" });
    f.date = "2026-10-31";
    add("credit", 12, { months: 6, person: "Huerta Sol" });
    add("pay", 12, { loan: -2 });
    f.date = "2026-12-31";
    add("hold", 4);
    s.funds.push(f);
  }
  return s;
}
function normalize(input) {
  const { kind } = input;
  const a = { kind, note: clean(input.note) };
  if (
    [
      "in",
      "fund",
      "out",
      "pay",
      "credit",
      "hold",
      "free",
      "expense",
      "income",
      "match",
    ].includes(kind)
  )
    a.amount = input.amount;
  if (["credit", "extend"].includes(kind)) a.months = input.months;
  if (kind === "fund") a.name = clean(input.name);
  if (kind === "credit") a.person = clean(input.person);
  if (["pay", "extend", "follow"].includes(kind)) a.loan = input.loan;
  if (kind === "reverse") a.target = input.target;
  return a;
}
export function change(state, role, input) {
  check(
    input && input.rev === state.rev,
    "La sesión cambió. Actualiza antes de continuar.",
  );
  check(Number.isInteger(role) && role >= 0 && role < 6, "Perfil de consulta.");
  const s = structuredClone(state),
    id = ++s.rev,
    who = roles[role];
  const decision = ["approve", "reject"].includes(input.kind);
  const request = decision ? s.pending.find((p) => p.id === input.id) : null;
  if (decision)
    check(
      request && request.role !== role && approve(role, request.a.kind),
      "Se requiere otra persona autorizada.",
    );
  else check(can(role, input.kind), "Tu perfil no permite esta acción.");
  const a = request ? request.a : normalize(input);
  const fund = request ? request.fund : input.fund;
  const newFund = a.kind === "fund";
  const f = newFund
    ? empty(
        Math.max(...s.funds.map((x) => x.id)) + 1,
        a.name,
        s.funds
          .map((x) => x.date)
          .sort()
          .at(-1),
      )
    : s.funds.find((x) => x.id === fund);
  check(f, "Fondo no disponible.");
  if (!decision && a.kind === "reverse") {
    const payment = f.moves.find((x) => x.id === a.target && x.kind === "pay");
    check(payment, "Recaudo no disponible.");
    a.amount = payment.amount;
    a.loan = payment.loan;
  }
  if (!decision && a.kind === "close") a.amount = f.cash;
  const entry = {
    id,
    who,
    action: input.kind,
    request: request?.id,
    kind: a.kind,
    note: a.note,
    amount: a.amount,
    fund: newFund ? a.name : f.name,
    date: f.date,
    at: new Date().toISOString(),
    details: a,
  };
  if (decision) s.pending = s.pending.filter((p) => p !== request);
  if (input.kind !== "reject") {
    if (newFund)
      check(
        !s.funds.some((x) => x.name.toLowerCase() === a.name.toLowerCase()),
        "Nombre de fondo duplicado.",
      );
    if (request)
      check(
        request.date === f.date && request.version === f.moves.length,
        "El fondo cambió. Rechaza la solicitud y créala de nuevo.",
      );
    if (!newFund && a.kind === "close")
      check(
        !s.pending.some((p) => p.fund === fund),
        "Resuelve primero las demás solicitudes del fondo.",
      );
    if (!newFund)
      check(
        !s.pending.some((p) => p.fund === fund && p.a.kind === "close"),
        "Hay un cierre pendiente.",
      );
    if (!decision && dual(a.kind)) {
      run(structuredClone(f), a, id, who);
      s.pending.push({
        id,
        role,
        fund: newFund ? null : fund,
        name: f.name,
        date: f.date,
        version: f.moves.length,
        a,
      });
    } else {
      run(f, a, id, who);
      if (newFund) s.funds.push(f);
    }
  }
  s.audit.push(entry);
  return s;
}
export function visible(s, role) {
  if (role === 6)
    return {
      org: s.org,
      orgName: s.orgName,
      rev: s.rev,
      summary: s.funds.map((f) => ({
        name: f.name,
        date: f.date,
        ...metrics(f),
      })),
    };
  if (role === 7)
    return {
      org: s.org,
      orgName: s.orgName,
      rev: s.rev,
      personal: s.funds.map((f) => ({
        name: f.name,
        date: f.date,
        loans: f.loans.filter((l) => l.id === -2),
      })),
    };
  return s;
}
export function projection(f, extra, growth, loss, cost) {
  let cash = f.cash + extra,
    queue = f.loans.flatMap((l) => l.schedule.map((t) => ({ ...t }))),
    date = f.date;
  return Array.from({ length: 12 }, (_, i) => {
    date = nextMonth(date);
    const due = total(queue, (t) => (t.due <= date ? t.left : 0));
    queue = queue.filter((t) => t.due > date);
    const bad = Math.round((due * loss) / 100),
      paid = due - bad;
    cash += paid - cost;
    const demand = Math.round(f.capital * 0.08 * (1 + growth / 100) ** i);
    const amount = Math.min(demand, Math.max(0, cash - f.hold));
    if (amount >= 6) queue.push(...plan(date, amount, 6));
    const placed = amount >= 6 ? amount : 0;
    cash -= placed;
    return {
      date,
      paid,
      bad,
      placed,
      cash,
      available: cash - f.hold,
      book: total(queue, (t) => t.left),
    };
  });
}
