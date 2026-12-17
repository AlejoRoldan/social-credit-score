import { Marca } from "./Marca";
import {
  BadgeCheck,
  Check,
  ChevronRight,
  Heart,
  Printer,
  Star,
  Sun,
  ArrowRight,
  ArrowLeft,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Barrio, Circle, Portrait } from "./Barrio";
import {
  getLoanAccount,
  payNextInstallment,
} from "../backend/domain/loan-account-state.mjs";
import { registerDisbursement } from "../backend/domain/finance-state.mjs";
import * as D from "../backend/domain/v10-state.mjs";

type Account = NonNullable<ReturnType<typeof getLoanAccount>>;
const cop = (n: number) => "$" + n.toLocaleString("es-CO");
const date = (day: string) =>
  new Intl.DateTimeFormat("es-CO", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(day));
function Sparkles() {
  return (
    <div aria-hidden className="sparks">
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i * 2 * Math.PI) / 18,
          r = i % 2 ? 44 : 38;
        return (
          <i
            key={i}
            style={{
              left: 50 + Math.cos(a) * r + "%",
              top: 50 + Math.sin(a) * r + "%",
              animationDelay: (i % 5) * 0.09 + 0.18 + "s",
              color: ["#ffc668", "#ff9364", "#a6e3bd"][i % 3],
            }}
          >
            {i % 3 ? "✦" : "●"}
          </i>
        );
      })}
    </div>
  );
}
export function Milestone({
  approved,
  ids,
  amount,
  weeks,
  blocked = false,
  supporter = false,
}: {
  approved: boolean;
  ids: number[];
  amount: number;
  weeks: number;
  blocked?: boolean;
  supporter?: boolean;
}) {
  return (
    <section className="moment">
      <div className={"stage " + (approved ? "yes" : "together")}>
        <Sparkles />
        {approved ? (
          <>
            <div className="seal">
              <BadgeCheck size={76} strokeWidth={1.6} />
            </div>
            <div className="faces">
              {ids.map((i) => (
                <Portrait key={i} index={i} />
              ))}
            </div>
          </>
        ) : (
          <Circle indices={ids} total={ids.length} done={ids.length} />
        )}
      </div>
      <small>
        {approved
          ? ids.length + " de " + ids.length + " votos a favor"
          : ids.length + " respaldos confirmados"}
      </small>
      <h1>
        {approved
          ? "Tu círculo dijo que sí"
          : supporter
            ? "¡Completaste el círculo!"
            : "¡Ya tienes tu grupo!"}
      </h1>
      <p>
        {supporter
          ? approved
            ? "Tu voto quedó registrado. El grupo aprobó la solicitud de Diana."
            : "Con tu apoyo, Diana reunió los cinco respaldos que necesitaba. Ahora puede enviar la solicitud a votación."
          : approved
            ? "Tu círculo aprobó tu solicitud de " +
              cop(amount) +
              " a " +
              weeks +
              " semanas."
            : "Cinco vecinos te respaldan. Ahora puedes enviarles tu solicitud para que voten."}
      </p>
      {approved && (
        <p className={blocked ? "error" : "note"}>
          {blocked
            ? "Necesitamos revisar la cotización antes del desembolso."
            : "El desembolso aún está pendiente. Este ejercicio simula el crédito con dinero ficticio."}
        </p>
      )}
    </section>
  );
}
export function Journey({
  account: a,
  open,
}: {
  account: Account;
  open?: (n: number) => void;
}) {
  const total = a.installments.length;
  return (
    <>
      <h1>Mi crédito</h1>
      <div className="journey">
        <div className="meter">
          <svg viewBox="0 0 110 110" aria-hidden>
            <circle
              cx="55"
              cy="55"
              r="47"
              fill="none"
              stroke="#ffffff28"
              strokeWidth="8"
            />
            <motion.circle
              cx="55"
              cy="55"
              r="47"
              stroke="#ffd48c"
              fill="none"
              strokeLinecap="round"
              strokeWidth="8"
              transform="rotate(-90 55 55)"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: a.paidCount / total }}
              transition={{
                duration: matchMedia("(prefers-reduced-motion:reduce)").matches
                  ? 0
                  : 0.8,
              }}
            />
          </svg>
          <strong>
            {a.paidCount}/{total}
          </strong>
        </div>
        <div>
          <span>Saldo pendiente</span>
          <strong>{cop(a.outstandingCop)}</strong>
          <span>{cop(a.paidCop)} pagados</span>
        </div>
      </div>
      <h2>{a.next ? "Tus cuotas semanales" : "Todas las cuotas pagadas"}</h2>
      <p className="sub">
        {a.next
          ? "Próxima cuota de " +
            cop(a.next.amountCop) +
            " · " +
            date(a.next.dueDate)
          : "Saldo en cero. Puedes consultar cada comprobante."}
      </p>
      <div className="schedule">
        {a.installments.map((t) => {
          const content = (
            <>
              <span className="number">
                {t.paid ? <Check size={18} /> : t.number}
              </span>
              <span>
                Cuota {t.number}
                <small>{date(t.dueDate)}</small>
              </span>
              <span>
                {cop(t.amountCop)}
                <small>
                  {t.paid ? "Pagada" : t === a.next ? "Próxima" : "Pendiente"}
                </small>
              </span>
              {t.paid && open && <ChevronRight size={16} />}
            </>
          );
          return t.paid && open ? (
            <button
              className="row"
              key={t.number}
              onClick={() => open(t.number)}
              aria-label={"Comprobante de cuota " + t.number}
            >
              {content}
            </button>
          ) : (
            <div className="row" key={t.number}>
              {content}
            </div>
          );
        })}
      </div>
    </>
  );
}
export function Ticket({ account: a, n }: { account: Account; n: number }) {
  const t = a.installments[n - 1];
  if (!t?.paid) return null;
  return (
    <section className="proof">
      <article className="ticket">
        <div className="ticket-head">
          <Marca /> entrevecinos <small>Demo</small>
        </div>
        <div className="stamp">
          <Check size={34} strokeWidth={3} />
        </div>
        <h1>Cuota {n} pagada</h1>
        <strong>
          {cop(t.amountCop)} <small>COP</small>
        </strong>
        <div className="tear" />
        <dl>
          {[
            ["Titular", "Diana"],
            ["Cuota", n + " de " + a.installments.length],
            ["Vencimiento", date(t.dueDate)],
            ...(t.allocation
              ? [
                  ["Abono a capital", cop(t.allocation.principalCop)],
                  ["Interés de la cuota", cop(t.allocation.interestCop)],
                  ["Capital restante", cop(t.allocation.balance)],
                ]
              : []),
            [
              "Cuotas por pagar",
              cop((a.installments.length - n) * t.amountCop),
            ],
            ["Referencia", t.reference],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p>Pago simulado · Sin valor bancario</p>
        <div className="ticket-art">
          <Barrio />
        </div>
      </article>
      <button className="link" onClick={() => window.print()}>
        <Printer size={17} /> Imprimir o guardar en PDF
      </button>
    </section>
  );
}
export function Finish({ account: a }: { account: Account }) {
  return (
    <section className="moment finish">
      <div className="stage sunset">
        <Barrio />
        <Sparkles />
        <div className="seal">
          <Sun size={76} />
          <Heart fill="#aa391a" />
        </div>
      </div>
      <small>
        <Star size={15} /> Crédito terminado
      </small>
      <h1>¡Lo lograste, Diana!</h1>
      <p>
        Pagaste tus {a.paidCount} cuotas. Tu círculo te acompañó y hoy cierras
        este crédito.
      </p>
      <div className="ledger">
        <p>
          Total pagado <b>{cop(a.paidCop)}</b>
        </p>
        <p>
          Saldo pendiente <b>{cop(a.outstandingCop)}</b>
        </p>
      </div>
    </section>
  );
}
function example(paid: number) {
  const s = D.createDemoState();
  D.respondToInvitation(s, "luz", "confirmed");
  D.submitApplication(s);
  for (const m of D.supporters.slice(0, 5) as { id: string }[])
    D.recordVote(s, m.id, 1, 1, "approve");
  registerDisbursement(s, D.getDisbursementAuthorization(s));
  for (let i = 1; i <= paid; i++) {
    const a = getLoanAccount(s, "diana")!;
    payNextInstallment(s, "diana", {
      requestId: a.requestId,
      version: a.version,
      number: i,
    });
  }
  return getLoanAccount(s, "diana")!;
}
export function Tour({ exit }: { exit: () => void }) {
  const [i, set] = useState(0);
  const sample = example(i === 4 ? 5 : 3);
  const names = [
    "Respaldos",
    "Aprobación",
    "Comprobante",
    "Progreso",
    "Cierre",
  ];
  useEffect(() => {
    window.scrollTo(0, 0);
    const h = document.querySelector("h1");
    h?.setAttribute("tabindex", "-1");
    h?.focus({ preventScroll: true });
  }, [i]);
  return (
    <div className="phone tour">
      <header>
        <button aria-label="Salir del recorrido" onClick={exit}>
          <X size={20} /> Salir
        </button>
        <span>Demo · {i + 1} de 5</span>
      </header>
      <nav aria-label="Momentos">
        {names.map((name, j) => (
          <button
            key={name}
            aria-label={name}
            aria-current={j === i ? "step" : undefined}
            onClick={() => set(j)}
          >
            <i />
          </button>
        ))}
      </nav>
      <main key={i}>
        {i < 2 ? (
          <Milestone
            approved={i === 1}
            ids={[0, 1, 2, 3, 4]}
            amount={300000}
            weeks={5}
          />
        ) : i === 2 ? (
          <Ticket account={sample} n={3} />
        ) : i === 3 ? (
          <Journey account={sample} />
        ) : (
          <Finish account={sample} />
        )}
      </main>
      <footer>
        {i > 0 && (
          <button aria-label="Momento anterior" onClick={() => set(i - 1)}>
            <ArrowLeft />
          </button>
        )}
        <button className="cta" onClick={() => (i < 4 ? set(i + 1) : exit())}>
          {i === 4 ? "Volver al inicio" : names[i + 1]}
          <ArrowRight />
        </button>
      </footer>
    </div>
  );
}
