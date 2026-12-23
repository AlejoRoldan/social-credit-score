import { assess, colombiaDay, inPeriod, unavailable } from "../backend/domain/credit-engine-state.mjs";
import { Aliados } from "./Aliados";
import { CostCard, Destino, Laboratorio } from "./Costo";
import { Plaza, PlazaEntry, LedgerHistory } from "./Plaza";
import { canViewProject } from "../backend/domain/project-state.mjs";
import { Circulo, GroupEntry, readGroup, storeGroup } from "./Circulo";
import { Bienvenida } from "./Bienvenida";
import { Marca } from "./Marca";
import { Guide, scenario, Pending, Support, Declined, Revision } from "./Apoyo";
import { requestLoanHelp } from "../backend/domain/loan-account-state.mjs";
import { Milestone, Journey, Ticket, Finish, Tour } from "./Momentos";
import {
  getLoanAccount,
  payNextInstallment,
} from "../backend/domain/loan-account-state.mjs";
import { registerDisbursement } from "../backend/domain/finance-state.mjs";
import { Operaciones } from "./Operaciones";
import { Sparkles, LayoutDashboard } from "lucide-react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { useState, useEffect } from "react";
import { motion, MotionConfig } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  BookOpen,
  Check,
  Users,
  RotateCcw,
  LockKeyhole,
  Coins,
  House,
  Bell,
  Wallet,
  CircleCheck,
  Clock3,
  Eye,
  EyeOff,
  ChevronDown,
} from "lucide-react";
import * as D from "../backend/domain/v10-state.mjs";
import { getFinanceDashboard } from "../backend/domain/finance-state.mjs";
import { Barrio, Circle, Portrait } from "./Barrio";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/fraunces/index.css";
import "./style.css";
import { Bienestar, paymentMemory } from "./Bienestar";
import { Sprout } from "lucide-react";

const money = (n: number) => "$" + n.toLocaleString("es-CO");
const key = "entrevecinos-humanista-12";
const neighbors = D.supporters as readonly { id: string; name: string }[];
const members = [D.applicant, ...neighbors];
const css = getComputedStyle(document.documentElement);
const token = (name: string) =>
  Number(css.getPropertyValue("--spring-" + name));
const spring = {
  type: "spring" as const,
  mass: token("mass"),
  stiffness: token("stiffness"),
  damping: token("damping"),
};
function start() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || "null");
    if (saved && D.isStoredDemoState(saved))
      return saved as ReturnType<typeof D.createDemoState>;
  } catch {}
  return D.createDemoState();
}
function App({ sample, exit }: { sample?: string; exit?: () => void }) {
  const [ops, openOps] = useState(false);
  const [group, updateGroup] = useState(readGroup);
  const [ticket, selectTicket] = useState(1);
  const [manual, reviewZone] = useState(false);
  const [hidden, hide] = useState(false);
  const [state, set] = useState(() => (sample ? scenario(sample) : start()));
  const [started, begin] = useState(false);
  const [id, profile] = useState("diana");
  const [page, show] = useState<string>(() => {
    if (sample) return sample;
    try {
      if (sessionStorage.getItem(key + "-intro")) return "home";
    } catch {}
    return "intro";
  });
  const [warning, warn] = useState("");
  const me = members.find((m) => m.id === id)!;
  const owner = id === D.applicant.id;
  const fund = getFinanceDashboard(state, id)?.fund;

  const count = D.countConfirmed(state);
  const pending = D.getSupportStatus(state, id) === "pending";
  const inbox = D.getInbox(state, id)[0];
  const status = D.getApplicationStatus(state, id);
  const [today, setToday] = useState(() => colombiaDay());
  useEffect(() => {
    const refresh = () => setToday(colombiaDay());
    const timer = window.setInterval(refresh, 60_000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const active = inPeriod(today);
  const details = status?.application ?? inbox?.application ?? assess(state.draft, today).plan;
  const cost = D.checkCost(details);
  const round = status?.round ?? inbox?.rounds.at(-1);
  const closed = round && round.status !== "review";
  const account = getLoanAccount(state, id);
  const refused = owner && round?.status === "rejected";
  const approved = owner && round?.status === "approved";
  const ready = count >= D.minimumSupporters;
  const outcome = closed
    ? round.status === "approved"
      ? "Solicitud aprobada"
      : "Solicitud no aprobada"
    : round?.decision
      ? "Voto registrado"
      : "Votación abierta";

  const tabs = [
    { key: "home", title: "Inicio", icon: House },
    { key: "people", title: "Círculo", icon: Users },
    ...(owner && !sample
      ? [{ key: "progress", title: "Progreso", icon: Sprout }]
      : []),
    ...(fund ? [{ key: "fund", title: "Libreta", icon: Wallet }] : []),
    { key: "news", title: "Actividad", icon: Bell },
  ];
  const atTab = tabs.some((t) => t.key === page);
  function go(next: string) {
    reviewZone(false);
    warn("");
    if (next === page) {
      window.scrollTo(0, 0);
      return;
    }
    if (
      atTab &&
      tabs.some((t) => t.key === next) &&
      document.startViewTransition &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const route = [page, next];
      document.documentElement.dataset.shared = route.includes("home")
        ? route.includes("fund")
          ? "wallet"
          : route.includes("people")
            ? "circle"
            : "none"
        : "none";
      const change = document.startViewTransition(() =>
        flushSync(() => show(next)),
      );
      change.ready.catch(() => {});
    } else show(next);
  }

  function switchTo(next: string) {
    reviewZone(false);
    profile(next);
    warn("");
    show("home");
  }
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector("h1")?.setAttribute("tabindex", "-1");
    document.querySelector("h1")?.focus({ preventScroll: true });
  }, [page, id, account?.helpReason]);
  function save(action: (s: typeof state) => boolean, next?: string) {
    const copy = structuredClone(state);
    if (!action(copy)) {
      warn(
        inPeriod(colombiaDay()) ? "No pudimos guardar el cambio. Revisa tu perfil e intenta de nuevo." : unavailable,
      );
      return;
    }
    set(copy);
    if (next) go(next);
    try {
      if (!sample) sessionStorage.setItem(key, JSON.stringify(copy));
    } catch {
      warn("Los cambios solo durarán hasta recargar esta página.");
    }
  }
  function change(patch: Partial<typeof state.draft>) {
    save((s) => D.updateDraft(s, { ...s.draft, ...patch }));
  }
  const rows = details && <CostCard plan={details} />;
  const progress = (
    <div className="flex gap-2 my-3" aria-hidden>
      {Array.from(
        { length: round?.electorateSize ?? D.minimumSupporters },
        (_, i) => (
          <span
            key={i}
            className={
              "h-2 flex-1 rounded-full " +
              (i < (round ? round.approvals + round.rejections : count)
                ? "bg-forest"
                : "bg-rule")
            }
          />
        ),
      )}
    </div>
  );
  const summary = round
    ? outcome
    : owner
      ? ready
        ? "Tu grupo está listo"
        : count + " de " + D.minimumSupporters + " respaldos"
      : pending
        ? "Diana te invita"
        : D.getSupportStatus(state, id) === "declined"
          ? "Invitación declinada"
          : "Respaldaste a Diana";
  const primary = account
    ? account.next
      ? "Ver mi crédito"
      : "Ver cierre del crédito"
    : approved
      ? "Ver aprobación"
      : owner && !round && started
        ? ready
          ? "Revisar solicitud"
          : "Reunir respaldos"
        : round
          ? owner || closed || round.decision
            ? "Ver seguimiento"
            : "Revisar y votar"
          : owner
            ? "Simular mi préstamo"
            : pending
              ? "Ver invitación"
              : "Ver mi círculo";
  const action = (label: string, fn: () => void) => (
    <footer>
      <button className="cta" onClick={fn}>
        {label}
        <ArrowRight />
      </button>
    </footer>
  );
  const back: Record<string, string> = {
    lab: "news",
    garden: "progress",
    trust: "progress",
    goals: "progress",
    outlook: "progress",
    learn: "progress",
    memory: "progress",
    reason: "sim",
    review: "reason",
    group: owner && !state.sent ? "review" : "home",
    sim: "home",
    receipt: "loan",
    payment: "loan",
    finish: "loan",
    pending: "loan",
    support: "pending",
    revision: "vote",
  };
  const goHome = () => go("home");
  const home = page === "home";
  const ids = neighbors
    .map((m, i) => ({ i, status: D.getSupportStatus(state, m.id) }))
    .filter((a) => ["confirmed", "pending"].includes(a.status))
    .sort(
      (a, b) => Number(a.status === "pending") - Number(b.status === "pending"),
    )
    .map((a) => a.i);
  const circle = (
    <Circle
      indices={ids}
      total={Math.max(ids.length, 5)}
      done={round ? round.approvals + round.rejections : count}
    />
  );
  const events = account ? (
    <button className="event w-full" onClick={() => go("loan")}>
      <CircleCheck />
      {account.next
        ? account.paidCount +
          " de " +
          account.installments.length +
          " cuotas pagadas"
        : "Crédito terminado"}
      <ChevronRight />
    </button>
  ) : (
    <>
      {round ? (
        <div className="event">
          <LockKeyhole />
          Diana compartió su solicitud con el grupo.
        </div>
      ) : !owner ? (
        <div className="event">
          <Users />
          {summary}
        </div>
      ) : (
        members
          .slice(1)
          .reverse()
          .filter((m) => D.getSupportStatus(state, m.id) !== "uninvited")
          .slice(0, home ? 1 : neighbors.length)
          .map((m) => (
            <div className="event" key={m.id}>
              <Portrait index={neighbors.findIndex((n) => n.id === m.id)} />{" "}
              <span>
                {m.name}{" "}
                {
                  (
                    {
                      confirmed: "confirmó su respaldo",
                      pending: "tiene una invitación pendiente",
                      declined: "declinó la invitación",
                    } as Record<string, string>
                  )[D.getSupportStatus(state, m.id)]
                }
              </span>
              {D.getSupportStatus(state, m.id) === "confirmed" ? (
                <CircleCheck />
              ) : D.getSupportStatus(state, m.id) === "pending" ? (
                <Clock3 />
              ) : null}
            </div>
          ))
      )}
    </>
  );
  const confirmedIds = ids.filter(
    (i) => D.getSupportStatus(state, neighbors[i].id) === "confirmed",
  );
  function receipt(n: number) {
    selectTicket(n);
    go("receipt");
  }
  if (ops) return <Operaciones exit={() => openOps(false)} />;
  if (page === "community" || page.startsWith("invitation-"))
    return (
      <Circulo
        group={group}
        update={updateGroup}
        exit={goHome}
        initialGuest={
          page.startsWith("invitation-") ? page.slice(11) : undefined
        }
      />
    );
  if (page.startsWith("life-"))
    return (
      <Plaza
        initial={page.slice(5) as import("./Plaza").Section}
        viewer={id}
        group={group}
        state={state}
        save={save}
        warning={warning}
        hidden={hidden}
        hide={hide}
        exit={goHome}
      />
    );
  if (page === "intro" || page === "welcome")
    return (
      <Bienvenida
        replay={page === "welcome"}
        done={(target) => {
          try {
            sessionStorage.setItem(key + "-intro", "seen");
          } catch {}
          go(target);
        }}
      />
    );
  if (!active && (["guide", "tour", "sim", "reason", "review", "revision"].includes(page) ||
      page.startsWith("demo-") || sample)) {
    return (
      <div className="phone">
        <main>
          <h1>Simulación en pausa</h1>
          <p role="alert">{unavailable}</p>
          <button className="option" onClick={exit ?? goHome}>Volver al inicio</button>
        </main>
      </div>
    );
  }
  if (page === "guide")
    return (
      <Guide
        exit={goHome}
        choose={(name) => go(name === "tour" ? "tour" : "demo-" + name)}
      />
    );
  if (page.startsWith("demo-"))
    return <App key={page} sample={page.slice(5)} exit={() => go("guide")} />;
  if (page === "tour") return <Tour exit={goHome} />;
  const step = ["sim", "reason", "review"].indexOf(page);

  return (
    <div className="phone" data-page={page}>
      {sample && sample !== page && (
        <aside className="sandbox">
          <button onClick={exit}>
            Otros momentos <ChevronRight size={16} />
          </button>
          <span>Modo demo</span>
        </aside>
      )}
      <header>
        {sample === page ? (
          <button onClick={exit}>
            <ArrowLeft size={18} />
            Otros momentos
          </button>
        ) : home ? (
          <strong className="flex items-center gap-1 font-serif text-xl">
            <Marca />
            entrevecinos
          </strong>
        ) : (
          <button onClick={() => go(back[page] || "home")}>
            <ArrowLeft size={20} /> Volver
          </button>
        )}
        <label className="profile">
          <Portrait
            index={owner ? 7 : neighbors.findIndex((n) => n.id === id)}
          />{" "}
          {me.name} <ChevronDown size={16} />
          <select
            aria-label="Cambiar perfil de prueba"
            value={id}
            onChange={(e) =>
              e.target.value.startsWith("invitation-")
                ? go(e.target.value)
                : switchTo(e.target.value)
            }
          >
            {members
              .filter(
                (m) =>
                  m.id === "diana" ||
                  D.getSupportStatus(state, m.id) !== "uninvited",
              )
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            {!sample && owner && group && (
              <optgroup label="Invitaciones al círculo">
                {group.invites.map((x) => (
                  <option key={x.id} value={"invitation-" + x.id}>
                    Tarjeta de {neighbors.find((n) => n.id === x.id)?.name}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </label>
      </header>
      <motion.main
        key={page + id}
        initial={atTab ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {owner &&
          !sample &&
          [
            "progress",
            "garden",
            "trust",
            "goals",
            "outlook",
            "learn",
            "memory",
          ].includes(page) && (
            <Bienestar
              page={page}
              go={go}
              state={state}
              save={save}
              group={group}
              hidden={hidden}
              hide={hide}
            />
          )}
        {step >= 0 && (
          <div className="steps">
            <span>Paso {step + 1} de 3</span>
            {[0, 1, 2].map((i) => (
              <i key={i} className={i <= step ? "filled" : ""} />
            ))}
          </div>
        )}
        {!active && <p role="alert" className="error">{unavailable}</p>}
        {home && (
          <>
            <div className="between greeting">
              <h1>
                Hola, {me.name}
                <span className="text-clay">.</span>
              </h1>
              <button
                className="demo launch"
                onClick={() => (exit ? exit() : go("guide"))}
                aria-label="Explorar las demos"
              >
                <Sparkles size={16} />
                Ver demos
              </button>
            </div>
            <p className="sub">Así va tu círculo de confianza.</p>
            {!sample && !owner && group?.invites.some((i) => i.id === id) && (
              <button className="option" onClick={() => go("invitation-" + id)}>
                Mi invitación de Diana <ChevronRight />
              </button>
            )}
            {fund && (
              <div className="scene">
                <button className="hero" onClick={() => go("fund")}>
                  <Barrio />
                  <div className="relative">
                    <div className="flex items-center gap-2">
                      <Coins size={19} /> Fondo común
                    </div>
                    <strong className="block text-money font-serif font-medium my-1">
                      {hidden ? "••••••" : money(fund.balanceCop)}
                    </strong>
                    <div className="text-note">
                      {hidden ? "••••••" : money(fund.availableCop)} disponibles
                    </div>
                    <span className="flex items-center gap-2 mt-5 text-gold text-note">
                      <BookOpen size={17} /> Abrir libreta{" "}
                      <ChevronRight size={16} />
                    </span>
                  </div>
                </button>
                <button
                  className="privacy"
                  aria-label={hidden ? "Mostrar saldo" : "Ocultar saldo"}
                  onClick={() => hide(!hidden)}
                >
                  {hidden ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            )}
            {!sample && (
              <PlazaEntry
                id={id}
                state={state}
                group={group}
                open={(section) => go("life-" + section)}
              />
            )}

            <div className="between mt-5">
              <h2>{!sample && owner ? "Respaldos" : "Mi círculo"}</h2>
              <button className="link" onClick={() => go("people")}>
                Ver grupo <ChevronRight size={16} />
              </button>
            </div>
            <button
              className="card block w-full text-left"
              onClick={() => go(round ? "vote" : pending ? "invite" : "people")}
            >
              {circle}
              <div className="stats">
                <strong>{summary}</strong>
                {(owner || round) && progress}
                <div className="sub">
                  {round
                    ? round.approvals +
                      round.rejections +
                      " de " +
                      round.electorateSize +
                      " votos"
                    : owner
                      ? ready
                        ? "Ya puedes enviar tu solicitud."
                        : count === 4
                          ? "Te falta un respaldo para enviar tu solicitud."
                          : "Necesitas cinco respaldos para enviar tu solicitud."
                      : pending
                        ? "Decide si quieres respaldar su solicitud."
                        : "Consulta las novedades de tu grupo."}
                </div>
              </div>
            </button>
            {action(primary, () =>
              go(
                account
                  ? account.next
                    ? "loan"
                    : "finish"
                  : approved
                    ? "approved"
                    : owner && !round && started
                      ? ready
                        ? "review"
                        : "group"
                      : round
                        ? "vote"
                        : owner
                          ? "sim"
                          : pending
                            ? "invite"
                            : "people",
              ),
            )}
            {account?.next && (
              <button
                className="link pendingLink"
                onClick={() => go("pending")}
              >
                <Clock3 size={18} />
                Cuota pendiente y ayuda
                <ChevronRight size={16} />
              </button>
            )}
            {!sample && owner && (
              <GroupEntry group={group} open={() => go("community")} />
            )}
            <div className="between activity">
              <h2>Actividad reciente</h2>
              <button className="link" onClick={() => go("news")}>
                Ver todo <ChevronRight size={16} />
              </button>
            </div>
            {events}
          </>
        )}
        {page === "lab" && owner && !sample && <Laboratorio />}
        {page === "news" && (
          <>
            <h1>Actividad</h1>
            {!sample && (
              <PlazaEntry
                id={id}
                state={state}
                group={group}
                open={(section) => go("life-" + section)}
              />
            )}
            <p className="sub">Novedades de tu círculo de confianza.</p>
            <section className="glass-list">{events}</section>
            {owner && !sample && (
              <>
                <button
                  className="option"
                  onClick={() => {
                    window.scrollTo(0, 0);
                    openOps(true);
                  }}
                >
                  <LayoutDashboard />
                  Centro de operaciones
                  <ChevronRight />
                </button>
                <button className="option" onClick={() => go("lab")}>
                  <Coins />
                  Simular costos del operador
                  <ChevronRight />
                </button>
              </>
            )}
            {account && (
              <button className="option" onClick={() => go("loan")}>
                Mis cuotas y comprobantes
                <ChevronRight />
              </button>
            )}
            <button
              className="option"
              onClick={() => (exit ? exit() : go("guide"))}
            >
              <Sparkles /> Explorar las demos
              <ChevronRight />
            </button>
            {!sample && (
              <button className="option" onClick={() => go("welcome")}>
                <Marca size={24} />
                Volver a la bienvenida
                <ChevronRight />
              </button>
            )}
            <button className="link mt-4" onClick={() => go("reset")}>
              <RotateCcw size={16} />
              Reiniciar demo
            </button>
            {round && (
              <button className="option" onClick={() => go("vote")}>
                <LockKeyhole />
                {summary}
                <ChevronRight />
              </button>
            )}
            {!round && pending && (
              <button className="option" onClick={() => go("invite")}>
                Revisar invitación
                <ChevronRight />
              </button>
            )}
            <button className="link mt-4" onClick={() => go("people")}>
              Ver mi círculo <ChevronRight size={16} />
            </button>
          </>
        )}
        {page === "fund" && fund && (
          <>
            <h1>Libreta del círculo</h1>
            <p className="sub">Así se distribuye el saldo del fondo común.</p>
            <div className="distribution">
              <Barrio />
              <div className="fundInfo">
                <span
                  className="donut"
                  style={{
                    background:
                      "conic-gradient(#ffce88 " +
                      (fund.availableCop / fund.balanceCop) * 100 +
                      "%,#87bca3 0 " +
                      (1 - fund.commitmentsCop / fund.balanceCop) * 100 +
                      "%,#e98363 0)",
                  }}
                >
                  <Coins />
                </span>
                <span>
                  Disponible
                  <strong>
                    {hidden ? "••••••" : money(fund.availableCop)}
                  </strong>
                </span>
              </div>
            </div>
            <button className="link" onClick={() => hide(!hidden)}>
              {hidden ? <EyeOff size={18} /> : <Eye size={18} />}
              {hidden ? "Mostrar saldo" : "Ocultar saldo"}
            </button>
            <div className="ledger breakdown">
              <p>
                Saldo <b>{hidden ? "••••••" : money(fund.balanceCop)}</b>
              </p>
              <p>
                Reserva{" "}
                <b>{hidden ? "••••••" : "− " + money(fund.reserveCop)}</b>
              </p>
              <p>
                Compromisos{" "}
                <b>{hidden ? "••••••" : "− " + money(fund.commitmentsCop)}</b>
              </p>
              <p>
                Disponible <b>{hidden ? "••••••" : money(fund.availableCop)}</b>
              </p>
            </div>
            {canViewProject(id) && (
              <>
                <h2>Movimientos</h2>
                <LedgerHistory state={state} hidden={hidden} viewer={id} />
                {!sample && (
                  <button className="link" onClick={() => go("life-fund")}>
                    Explorar evolución del fondo
                    <ChevronRight size={16} />
                  </button>
                )}
              </>
            )}
          </>
        )}
        {page === "sim" && (
          <>
            <h1>Simula tu préstamo</h1>
            <p className="sub">Simulación del {today} · Elige el destino.</p>
            <Destino
              zone={manual ? "rural" : details.zone}
              choose={(zone) => {
                reviewZone(zone === "rural");
                if (zone !== "rural")
                  change({
                    zone,
                    reason: D.reasons[zone === "personal" ? 3 : 0],
                  });
              }}
            />
            {manual ? (
              <div role="alert" className="soft">
                Revisión necesaria. Para actividades rurales o con zona sin
                confirmar, el piloto no genera una cotización.
              </div>
            ) : (
              <>
                <section className="card mt-4">
                  {(["amount", "weeks"] as const).map((field) => {
                    const amount = field === "amount",
                      values = amount ? D.amounts : D.terms;
                    const format = (n: number) =>
                      amount ? money(n) : n + " sem.";
                    return (
                      <div key={field} className="mb-3">
                        <label htmlFor={field} className="between font-bold">
                          {amount ? "¿Cuánto necesitas?" : "Plazo"}
                          <span className="text-heading font-serif text-forest">
                            {format(details[field])}
                          </span>
                        </label>
                        <input
                          id={field}
                          aria-valuetext={format(details[field])}
                          type="range"
                          min={0}
                          max={values.length - 1}
                          value={values.indexOf(details[field])}
                          onChange={(e) =>
                            change({ [field]: values[+e.target.value] })
                          }
                        />
                        <div className="between text-note">
                          {values.map((n) => (
                            <button
                              key={n}
                              aria-pressed={details[field] === n}
                              onClick={() => change({ [field]: n })}
                            >
                              {format(n)}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </section>
                {rows}
                {action("Elegir motivo", () => go("reason"))}
              </>
            )}
          </>
        )}
        {page === "reason" && (
          <>
            <h1>¿Para qué lo necesitas?</h1>
            <p className="sub">
              Tus vecinos verán el motivo cuando envíes la solicitud.{" "}
              {details.zone === "urbana"
                ? "Este ejemplo supone una actividad económica en zona urbana."
                : "Este ejemplo es para uso personal."}
            </p>
            {D.reasons
              .filter((_, i) => (details.zone === "personal" ? i >= 3 : i < 3))
              .map((r) => (
                <button
                  key={r}
                  className="option"
                  aria-pressed={details.reason === r}
                  onClick={() => change({ reason: r })}
                >
                  {r}
                  {details.reason === r && <Check />}
                </button>
              ))}
            {action("Revisar solicitud", () => go("review"))}
          </>
        )}
        {page === "review" && (
          <>
            <h1>Revisa tu solicitud</h1>
            <p>{details.reason}</p>
            {rows}
            {!cost.withinLimit && (
              <p className="error">
                La cotización requiere revisión. No habrá desembolso.
              </p>
            )}
            <button className="link" onClick={() => go("sim")}>
              Ajustar monto o plazo
            </button>
            <h2>{summary}</h2>
            {progress}
            <p>
              Al enviar, solo quienes te respaldaron verán el motivo, el monto y
              las cuotas para votar.
            </p>
            {action(ready ? "Enviar al grupo" : "Reunir respaldos", () => {
              begin(true);
              ready ? save(D.submitApplication, "vote") : go("group");
            })}
          </>
        )}
        {(page === "group" || page === "people") && (
          <>
            <h1>{page === "group" ? "Reúne respaldos" : "Mi círculo"}</h1>
            {owner && !sample && page === "people" && (
              <>
                <GroupEntry group={group} open={() => go("community")} />
                <h2 className="mt-5">Respaldos del préstamo</h2>
              </>
            )}
            <div className="group-glass">
              {circle}
              <div>
                <h2>{summary}</h2>
                {(round || owner) && progress}
                <p className="sub">
                  {round
                    ? "Votación del círculo"
                    : owner
                      ? "Respaldos de tu grupo"
                      : "Tu círculo de confianza"}
                </p>
              </div>
            </div>
            <p className="sub">
              Cambia de perfil para probar cómo responde cada vecino. Los datos
              son ficticios.
            </p>
            {members
              .filter((m) =>
                m.id !== id && m.id !== "diana"
                  ? D.getSupportStatus(state, m.id) !== "uninvited"
                  : m.id !== id,
              )
              .map((m) => (
                <button
                  className="option"
                  key={m.id}
                  onClick={() => switchTo(m.id)}
                >
                  <Portrait
                    index={
                      m.id === "diana"
                        ? 7
                        : neighbors.findIndex((n) => n.id === m.id)
                    }
                  />
                  {m.name}
                  <small>
                    {m.id === "diana"
                      ? "Solicitante"
                      : owner
                        ? (
                            {
                              confirmed: "Confirmó",
                              declined: "Declinó",
                              pending: "Pendiente",
                              uninvited: "Sin invitar",
                            } as Record<string, string>
                          )[D.getSupportStatus(state, m.id)]
                        : "Ver perfil"}
                  </small>
                  <ChevronRight />
                </button>
              ))}
            {owner &&
              !ready &&
              !state.sent &&
              neighbors
                .slice(5)
                .filter((m) => D.getSupportStatus(state, m.id) === "uninvited")
                .map((m) => (
                  <button
                    className="option"
                    key={m.id}
                    onClick={() => {
                      if (D.getSupportStatus(state, m.id) === "uninvited")
                        save((s) => D.inviteSupporter(s, m.id));
                      switchTo(m.id);
                    }}
                  >
                    Invitar y ver como {m.name}
                  </button>
                ))}
            {page === "group" && action("Volver al inicio", goHome)}
          </>
        )}
        {page === "invite" && (
          <>
            <h1>¿Respaldas a Diana?</h1>
            <p>
              Al aceptar, podrás revisar su solicitud y votar después. Tu
              respaldo todavía no es un voto.
            </p>
            <div className="ledger">
              <p>
                Aporte máximo <b>{money(D.contributionLimit)}</b>
              </p>
            </div>
            <button
              className="link"
              onClick={() =>
                save((s) => D.respondToInvitation(s, id, "declined"), "home")
              }
            >
              Declinar invitación
            </button>
            {action("Confirmar respaldo", () =>
              save(
                (s) => D.respondToInvitation(s, id, "confirmed"),
                count === D.minimumSupporters - 1 ? "backed" : "home",
              ),
            )}
          </>
        )}
        {page === "groupYes" && round?.status === "approved" && (
          <>
            <Milestone
              approved
              ids={confirmedIds}
              amount={details.amount}
              weeks={details.weeks}
              blocked={!cost.withinLimit}
              supporter
            />
            {action("Continuar como Diana", () => switchTo("diana"))}
          </>
        )}
        {page === "backed" && (
          <>
            <Milestone
              approved={false}
              ids={confirmedIds}
              amount={details.amount}
              weeks={details.weeks}
              supporter
            />
            {action("Continuar como Diana", () => {
              begin(true);
              switchTo("diana");
            })}
          </>
        )}
        {page === "approved" && approved && !account && (
          <>
            <Milestone
              approved
              ids={confirmedIds}
              amount={details.amount}
              weeks={details.weeks}
              blocked={!status?.authorization}
            />
            {status?.authorization
              ? action("Simular desembolso", () =>
                  save(
                    (s) =>
                      registerDisbursement(s, status.authorization).status ===
                      "recorded",
                    "loan",
                  ),
                )
              : action("Volver al inicio", goHome)}
          </>
        )}
        {page === "support" && account?.next && (
          <Support
            key={account.helpReason ?? "draft"}
            account={account}
            send={(reason) => save((s) => requestLoanHelp(s, id, reason))}
            back={() => go("pending")}
          />
        )}
        {page === "pending" && account?.next && (
          <Pending account={account} go={go} />
        )}
        {page === "vote" && refused && (
          <Declined
            details={details}
            revise={() => go("revision")}
            home={goHome}
          />
        )}
        {page === "revision" && refused && status && (
          <Revision
            details={details}
            submit={(plan) =>
              save(
                (s) =>
                  D.submitRevision(
                    s,
                    id,
                    status.version,
                    plan,
                    status.electorate,
                  ),
                "vote",
              )
            }
          />
        )}
        {page === "loan" && account && (
          <>
            {account.next && (
              <button className="option helpLink" onClick={() => go("pending")}>
                <Clock3 size={20} /> Cuota pendiente y ayuda{" "}
                <ChevronRight size={18} />
              </button>
            )}
            <Journey account={account} open={receipt} />
            {action(
              account.next
                ? "Registrar cuota " + account.next.number
                : "Ver cierre del crédito",
              () => go(account.next ? "payment" : "finish"),
            )}
          </>
        )}
        {page === "payment" && account?.next && (
          <>
            <h1>Confirma tu cuota</h1>
            <p>Este pago es una simulación. No se moverá dinero.</p>
            <div className="ledger">
              <p>
                Cuota{" "}
                <b>
                  {account.next.number} de {account.installments.length}
                </b>
              </p>
              <p>
                Total de cuotas restantes{" "}
                <b>{money(account.outstandingCop - account.next.amountCop)}</b>
              </p>
              <p>
                Abono a capital{" "}
                <b>
                  {money(
                    details.schedule[account.next.number - 1].principalCop,
                  )}
                </b>
              </p>
              <p>
                Interés de la cuota{" "}
                <b>
                  {money(details.schedule[account.next.number - 1].interestCop)}
                </b>
              </p>
              <p>
                Vas a registrar <b>{money(account.next.amountCop)}</b>
              </p>
            </div>
            <button className="link" onClick={() => go("support")}>
              <LockKeyhole size={18} />
              {account.helpReason
                ? "Consultar mi ayuda privada"
                : "Pedir ayuda en privado"}
            </button>
            {action("Confirmar pago simulado", () => {
              const number = account.next!.number;
              selectTicket(number);
              save(
                (s) => {
                  const ok = payNextInstallment(s, id, {
                    requestId: account.requestId,
                    version: account.version,
                    number,
                  });
                  if (ok) paymentMemory(s, number, account.installments.length);
                  return ok;
                },
                number === account.installments.length ? "finish" : "receipt",
              );
            })}
          </>
        )}
        {page === "receipt" && account && (
          <>
            <Ticket account={account} n={ticket} />
            {action("Ver mis cuotas", () => go("loan"))}
          </>
        )}
        {page === "finish" && account && !account.next && (
          <>
            <Finish account={account} />
            <button className="link" onClick={() => receipt(account.paidCount)}>
              Ver último comprobante <ChevronRight />
            </button>
            {action("Ver todas mis cuotas", () => go("loan"))}
          </>
        )}
        {page === "vote" && round && !refused && (
          <>
            <div className="event">
              <LockKeyhole />
              Privado para el grupo
            </div>
            <h1>
              {owner || closed || round.decision
                ? outcome
                : "Diana pide tu apoyo"}
            </h1>
            {(status?.version ?? inbox?.version) > 1 && (
              <div className="soft">
                Nueva propuesta · Versión {status?.version ?? inbox?.version}.
                Los votos anteriores no se cuentan.
              </div>
            )}
            <p>{details.reason}</p>
            {rows}
            <h2>
              {round.approvals + round.rejections} de {round.electorateSize}{" "}
              votos
            </h2>
            {progress}
            <p>Se necesita la aprobación de todo el grupo.</p>
            {!cost.withinLimit && (
              <p className="error mt-3">
                La cotización requiere revisión. No habrá desembolso.
              </p>
            )}
            {inbox && (
              <p className="mt-3">
                Tu aporte máximo es de {money(inbox.limit)}.
              </p>
            )}
            {round.decision && (
              <p role="status" className="card mt-4 receipt">
                <Check /> Tu voto fue{" "}
                {round.decision === "approve" ? "a favor" : "en contra"}.
              </p>
            )}
            {!owner && !closed && !round.decision && cost.withinLimit ? (
              <>
                <button
                  className="link"
                  onClick={() =>
                    save((s) =>
                      D.recordVote(
                        s,
                        id,
                        inbox.version,
                        round.number,
                        "reject",
                      ),
                    )
                  }
                >
                  Votar en contra
                </button>
                {action("Votar a favor", () =>
                  save(
                    (s) =>
                      D.recordVote(
                        s,
                        id,
                        inbox.version,
                        round.number,
                        "approve",
                      ),
                    round.approvals + 1 === round.electorateSize
                      ? "groupYes"
                      : undefined,
                  ),
                )}
              </>
            ) : approved && !account ? (
              action("Ver aprobación", () => go("approved"))
            ) : (
              action("Volver al inicio", goHome)
            )}
          </>
        )}
        {page === "reset" && (
          <>
            <h1>¿Reiniciar la demo?</h1>
            <p>
              Se borrarán el círculo, sus invitaciones, los proyectos, los
              reconocimientos, las metas, el jardín y los cambios de esta
              sesión.
            </p>
            {action("Reiniciar", () => {
              try {
                if (!sample) {
                  sessionStorage.removeItem(key);
                  storeGroup(null);
                  updateGroup(null);
                }
              } catch {}
              begin(false);
              set(D.createDemoState());
              switchTo("diana");
            })}
          </>
        )}
        {warning && (
          <p role="alert" className="error">
            {warning}
          </p>
        )}
        <p className="text-note text-muted text-center my-5 disclosure">
          Demo en COP · Sin movimientos de dinero
        </p>
      </motion.main>
      {atTab && (
        <nav className="dock" aria-label="Navegación principal">
          {tabs.map(({ key, title, icon: Icon }) => (
            <button
              key={key}
              data-tab={key}
              aria-current={key === page ? "page" : undefined}
              onClick={() => go(key)}
            >
              {key === page && <span className="lens" aria-hidden />}
              <span
                className="tab-content"
                style={{ viewTransitionName: "tab-" + key }}
              >
                <Icon size={21} strokeWidth={key === page ? 2.25 : 1.8} />
                <span>{title}</span>
              </span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
function Entry() {
  const [surface, change] = useState(document.documentElement.dataset.surface);
  return surface === "partners" ? <Aliados exit={()=>change("ops")} /> : surface === "invest" ? (
    <Operaciones invest only mixed exit={() => {}} />
  ) : surface === "ops" || surface === "mix" ? (
    <Operaciones
      mixed={surface === "mix"}
      exit={() => {
        window.scrollTo(0, 0);
        change("app");
      }}
    />
  ) : (
    <App />
  );
}
createRoot(document.getElementById("root")!).render(
  <MotionConfig reducedMotion="user" transition={spring}>
    <Entry />
  </MotionConfig>,
);
import "./motion.css";
import "./glass.css";

import "./momentos.css";

import "./apoyo.css";

import "./bienvenida.css";

import "./circulo.css";

import "./plaza.css";
