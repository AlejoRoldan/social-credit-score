import { Marca } from "./Marca";
import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  HeartHandshake,
  LockKeyhole,
  MessagesSquare,
  Route,
  Sparkles,
  Wallet,
  ChevronLeft,
} from "lucide-react";
import {
  getLoanAccount,
  helpReasons,
  payNextInstallment,
} from "../backend/domain/loan-account-state.mjs";
import * as D from "../backend/domain/demo-state.mjs";
import { registerDisbursement } from "../backend/domain/finance-state.mjs";
type Account = NonNullable<ReturnType<typeof getLoanAccount>>;
type Plan = ReturnType<typeof D.createDemoState>["draft"];
const cop = (n: number) => "$" + n.toLocaleString("es-CO");
const date = (s: string) =>
  new Date(s).toLocaleDateString("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

export function scenario(mode: string) {
  const s = D.createDemoState();
  D.respondToInvitation(s, "luz", "confirmed");
  D.submitApplication(s);
  for (const [i, m] of (D.supporters.slice(0, 5) as { id: string }[]).entries())
    D.recordVote(
      s,
      m.id,
      1,
      1,
      mode === "vote" && i === 0 ? "reject" : "approve",
    );
  if (mode !== "vote") {
    registerDisbursement(s, D.getDisbursementAuthorization(s));
    for (let i = 1; i <= 3; i++) {
      const a = getLoanAccount(s, "diana")!;
      payNextInstallment(s, "diana", {
        requestId: a.requestId,
        version: a.version,
        number: i,
      });
    }
  }
  return s;
}
const cases = [
  {
    id: "support",
    label: "Pedir ayuda en privado",
    info: "Elige qué quieres contar.",
    icon: MessagesSquare,
  },
  {
    id: "pending",
    label: "Tengo una cuota pendiente",
    info: "Revisa la fecha y tus opciones.",
    icon: CalendarDays,
  },
  {
    id: "vote",
    label: "Mi solicitud no fue aprobada",
    info: "Compara otra propuesta.",
    icon: Route,
  },
];
export function Guide({
  choose,
  exit,
}: {
  choose: (id: string) => void;
  exit: () => void;
}) {
  return (
    <div className="phone guide">
      <header>
        <button onClick={exit}>
          <ChevronLeft size={20} /> Inicio
        </button>
        <strong className="flex items-center gap-1 font-serif">
          <Marca />
          entrevecinos
        </strong>
      </header>
      <main>
        <h1>Momentos del crédito</h1>
        <p className="sub">
          Prueba cada situación con los datos de Diana. Tu simulación queda
          intacta.
        </p>
        <h2>Cuando algo se complica</h2>
        {cases.map(({ id, label, info, icon: Icon }) => (
          <button
            className={"option example " + id}
            key={id}
            onClick={() => choose(id)}
          >
            <span>
              <Icon />
            </span>
            <div>
              {label}
              <small>{info}</small>
            </div>
            <ChevronRight size={18} />
          </button>
        ))}
        <h2>Del respaldo al último pago</h2>
        <button className="option example" onClick={() => choose("tour")}>
          <span>
            <Sparkles />
          </span>
          <div>
            Ver los cinco momentos<small>Aprobación, cuotas y cierre.</small>
          </div>
          <ChevronRight size={18} />
        </button>
      </main>
    </div>
  );
}
function Landscape({ kind }: { kind: string }) {
  return (
    <div aria-hidden className={"landscape " + kind}>
      <svg viewBox="0 0 356 144" preserveAspectRatio="xMidYMid slice">
        <circle cx="272" cy="53" r="54" fill="#ffefb0" opacity=".35" />
        <circle className="dawn" cx="272" cy="53" r="34" fill="#ffda8d" />
        <path
          className="mist"
          d="M10 40q8-9 20-7q20-24 42 0q16-2 26 7ZM184 35q9-9 18-6q10-14 25 0q10-2 18 6Z"
          fill="#fff9dc"
          opacity=".65"
        />
        <path
          d="M0 56Q54 34 126 88Q206 28 261 81Q322 31 356 54V144H0"
          fill="#91ae8d"
        />
        <path d="M0 68Q41 48 133 98T356 65V144H0" fill="#508577" />
        <path d="M0 78Q70 116 163 94T356 87V144H0" fill="#276052" />
        <path d="M0 112Q82 78 166 120Q266 95 356 115V144H0" fill="#123f38" />
        <path
          d="M136 144Q136 133 202 123T231 91Q297 111 222 126T207 144"
          fill="#f6d89d"
        />
        {[
          [21, 84],
          [49, 78],
          [70, 95],
          [275, 97],
          [312, 80],
          [332, 91],
        ].map(([x, y], i) => (
          <g key={x} transform={"translate(" + x + " " + y + ")"}>
            <path
              d="M0 0l12 -10 12 10v20H0Z"
              fill={["#f3c879", "#e88959", "#fff1ce"][i % 3]}
            />
            <path
              d="M-2 1l14 -12 14 12"
              fill="none"
              stroke="#953b24"
              strokeWidth="3"
            />
            <path d="M4 3h6v6H4zM14 5h6v15h-6z" fill="#193b34" />
          </g>
        ))}
        <path
          d="M0 132Q20 94 75 118T126 144H0M264 144Q270 93 312 122Q327 107 356 108V144"
          fill="#10382e"
        />
      </svg>
      <span className="emblem">
        {kind === "pending" ? (
          <CalendarDays />
        ) : kind === "vote" ? (
          <Route />
        ) : kind === "saved" ? (
          <Check />
        ) : (
          <HeartHandshake />
        )}
      </span>
    </div>
  );
}
export function Support({
  account,
  send,
  back,
}: {
  account: Account;
  send: (reason: string) => void;
  back: () => void;
}) {
  const [reason, pick] = useState("");
  const saved = account.helpReason;
  return (
    <section className="care">
      <Landscape kind={saved ? "saved" : "support"} />
      <div className="eyebrow">
        <LockKeyhole size={15} />
        Ayuda privada
      </div>
      {saved ? (
        <>
          <h1>Tu solicitud quedó registrada</h1>
          <p>
            Guardamos el motivo en esta simulación. Solo aparece en el perfil de
            Diana.
          </p>
          <div className="soft">
            <strong>{saved}</strong>
            <p>
              La demo no envía mensajes. El saldo y la fecha de tu cuota siguen
              iguales.
            </p>
          </div>
        </>
      ) : (
        <>
          <h1>¿Qué está pasando?</h1>
          <p>Elige un motivo. No necesitas dar más detalles.</p>
          <div role="group" aria-label="Motivo de ayuda">
            {helpReasons.map((r) => (
              <button
                className="option choice"
                key={r}
                aria-pressed={reason === r}
                onClick={() => pick(r)}
              >
                {r}
                <span>{reason === r && <Check size={16} />}</span>
              </button>
            ))}
          </div>
          <p className="privacy-note">
            Solo se guarda en el perfil de Diana en esta demo. No se avisa al
            círculo ni se cambia la fecha de pago.
          </p>
        </>
      )}
      <footer>
        <button
          className="cta"
          disabled={!saved && !reason}
          onClick={() => (saved ? back() : send(reason))}
        >
          {saved ? "Volver a mi cuota" : "Registrar solicitud de ayuda"}
          <ArrowRight />
        </button>
      </footer>
    </section>
  );
}
export function Pending({
  account: a,
  go,
}: {
  account: Account;
  go: (s: string) => void;
}) {
  const t = a.next!;
  return (
    <section className="care">
      <Landscape kind="pending" />
      <div className="eyebrow">
        Cuota {t.number} de {a.installments.length} · Pendiente
      </div>
      <h1>Tu cuota pendiente</h1>
      <div className="soft due">
        <strong>{cop(t.amountCop)}</strong>
        <span>Vencimiento · {date(t.dueDate)}</span>
        <div className="ticks" aria-hidden>
          {a.installments.map((x) => (
            <i
              key={x.number}
              className={x.paid ? "paid" : x.number === t.number ? "now" : ""}
            />
          ))}
        </div>
        <p>
          {a.paidCount === 0
            ? "Esta es tu primera cuota."
            : a.paidCount === 1
              ? "Ya pagaste una cuota."
              : "Ya pagaste " + a.paidCount + " cuotas."}{" "}
          Saldo pendiente de {cop(a.outstandingCop)}.
        </p>
      </div>
      <h2>¿Qué prefieres hacer?</h2>
      <button className="option example" onClick={() => go("payment")}>
        <span>
          <Wallet />
        </span>
        <div>
          Registrar el pago<small>Revisa el valor antes de confirmar.</small>
        </div>
        <ChevronRight size={18} />
      </button>
      <button className="option example" onClick={() => go("support")}>
        <span>
          <LockKeyhole />
        </span>
        <div>
          {a.helpReason
            ? "Consultar mi ayuda privada"
            : "Pedir ayuda en privado"}
          <small>
            {a.helpReason
              ? "Revisa lo que registraste."
              : "Si esta semana se complicó."}
          </small>
        </div>
        <ChevronRight size={18} />
      </button>
      <button className="link" onClick={() => go("loan")}>
        Ver todas mis cuotas <ChevronRight size={16} />
      </button>
    </section>
  );
}
export function Declined({
  details,
  revise,
  home,
}: {
  details: Plan;
  revise: () => void;
  home: () => void;
}) {
  return (
    <section className="care">
      <Landscape kind="vote" />
      <div className="eyebrow">Resultado de la votación</div>
      <h1>Solicitud no aprobada</h1>
      <p>
        Esta vez el grupo no llegó a un acuerdo. Para aprobar la solicitud se
        necesitan todos los votos a favor.
      </p>
      <div className="soft">
        <strong>
          {cop(details.amount)} a {details.weeks} semanas
        </strong>
        <p>No hubo desembolso. Esta solicitud no generó una deuda.</p>
      </div>
      <p>
        Puedes ajustar el monto o el plazo y pedir una nueva votación. También
        puedes volver más tarde.
      </p>
      <button className="link" onClick={home}>
        Volver al inicio
      </button>
      <footer>
        <button className="cta" onClick={revise}>
          Revisar otras opciones
          <ArrowRight />
        </button>
      </footer>
    </section>
  );
}
export function Revision({
  details,
  submit,
}: {
  details: Plan;
  submit: (p: Plan) => void;
}) {
  const [draft, set] = useState<Plan>({
    amount: details.amount,
    reason: details.reason,
    weeks: details.weeks,
  });
  const before = D.loanDetails(details),
    after = D.loanDetails(draft);
  const changed =
    details.amount !== draft.amount || details.weeks !== draft.weeks;
  const valid = D.checkCost(after).withinLimit;
  return (
    <section className="care compare">
      <h1>Otra propuesta</h1>
      <p>Compara las cuotas antes de volver a pedir apoyo.</p>
      {(["amount", "weeks"] as const).map((field) => (
        <fieldset key={field}>
          <legend>{field === "amount" ? "Monto" : "Plazo en semanas"}</legend>
          <div>
            {(field === "amount" ? D.amounts : D.terms).map((n) => (
              <button
                key={n}
                aria-pressed={n === draft[field]}
                onClick={() => set({ ...draft, [field]: n })}
              >
                {field === "amount" ? cop(n) : n}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="soft prices" aria-live="polite">
        <div>
          <span>En COP</span>
          <b>Anterior</b>
          <b>Nueva</b>
        </div>
        {(
          [
            ["Semanal", "installment"],
            ["Interés", "interest"],
            ["Total", "total"],
          ] as const
        ).map(([label, k]) => (
          <div key={k}>
            <span>{label}</span>
            <span>{cop(before[k])}</span>
            <b>{cop(after[k])}</b>
          </div>
        ))}
      </div>
      {!valid ? (
        <p className="error">
          A 4 semanas el costo supera el límite de la demo. Aunque te aprueben,
          el desembolso quedará bloqueado. Elige 5 u 8 semanas.
        </p>
      ) : !changed ? (
        <p className="sub">
          Cambia el monto o el plazo para preparar otra propuesta.
        </p>
      ) : (
        <p className="sub">
          El motivo y el grupo serán los mismos. La votación comenzará de cero.
        </p>
      )}
      <footer>
        <button
          disabled={!changed}
          className="cta"
          onClick={() => submit(draft)}
        >
          Enviar a nueva votación
          <ArrowRight />
        </button>
      </footer>
    </section>
  );
}
