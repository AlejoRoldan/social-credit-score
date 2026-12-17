import { useState, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  ChevronRight,
  Heart,
  HandHeart,
  Leaf,
  Wallet,
  Sprout,
  ChartNoAxesCombined,
  Eye,
  EyeOff,
  CheckCheck,
} from "lucide-react";
import * as P from "../backend/domain/project-state.mjs";
import { createDemoState, supporters } from "../backend/domain/demo-state.mjs";
import { getProjectFund } from "../backend/domain/finance-state.mjs";
import type { Group } from "./Circulo";
import { Portrait } from "./Barrio";
import { Parque } from "./Parque";
export type Demo = ReturnType<typeof createDemoState> & {
  life?: { events: Event[]; seen: Record<string, string[]> };
};
export type Section =
  | "plaza"
  | "fund"
  | "projects"
  | "thanks"
  | "health"
  | "alerts"
  | "feed"
  | "form"
  | "confirm";
type Event = {
  key: string;
  text: string;
  to: Section;
  from?: string;
  forId?: string;
  groupOnly?: boolean;
};
type Item = {
  id: number;
  purpose: string;
  amountCop: number;
  status: string;
  votes: Record<string, string>;
  approvals: number;
};
const members = [
  { id: "diana", name: "Diana", index: 7 },
  ...(supporters as { id: string; name: string }[]).map((p, index) => ({
    ...p,
    index,
  })),
];
const member = (id: string) => members.find((p) => p.id === id)!;
const pilot = ["diana", ...P.projectElectorate];
const options = [
  "Huerta del barrio",
  "Libros para compartir",
  "Pintura para el parque",
];
const greetings = [
  "Por tender una mano",
  "Por escuchar con cariño",
  "Por cuidar el barrio",
];
const states: Record<string, string> = {
  waiting: "En votación",
  approved: "Aprobado",
  recorded: "Giro registrado",
  rejected: "No aprobado",
};
const money = (n: number) => "$" + n.toLocaleString("es-CO");
const empty = { events: [], seen: {} } as NonNullable<Demo["life"]>;
const accepted = (g: Group | null) => [
  "diana",
  ...(g?.invites.filter((x) => x.answer === "yes").map((x) => x.id) ?? []),
];
function model(state: Demo, id: string, g: Group | null) {
  const life = state.life ?? empty;
  const custom = accepted(g);
  const groupMember = !!g && custom.includes(id);
  const eligible = pilot.includes(id);
  const project = P.getProjectCase(state, id);
  const item = project?.current as Item | undefined;
  const events: Event[] = life.events.filter((e) =>
    e.groupOnly ? groupMember : eligible,
  );
  if (groupMember)
    for (const key of custom.slice(1))
      events.push({
        key: "joined" + key,
        text: member(key).name + " se unió a " + g!.name,
        to: "health",
        groupOnly: true,
      });
  if (eligible)
    events.push({
      key: "start",
      text: "El fondo abrió con una reserva y una parte disponible para proyectos.",
      to: "fund",
    });
  if (item?.status === "waiting" && Object.keys(item.votes).length)
    events.unshift({
      key: "progress" + item.id,
      text:
        "«" +
        item.purpose +
        "» lleva " +
        Object.keys(item.votes).length +
        " de 5 votos.",
      to: "projects",
    });
  const alerts = events.filter(
    (e) =>
      !e.key.startsWith("progress") &&
      e.from !== id &&
      (!e.forId || e.forId === id),
  );
  if (project?.canVote)
    alerts.unshift({
      key: "vote" + item!.id,
      text: "Falta tu voto para «" + item!.purpose + "».",
      to: "projects",
    });
  if (project?.canConfirm)
    alerts.unshift({
      key: "pay" + item!.id,
      text: "El grupo aprobó el proyecto. Falta confirmar el giro.",
      to: "projects",
    });
  const seen = life.seen[id] ?? [];
  const unread = alerts.filter((e) => !seen.includes(e.key));
  return {
    project,
    item,
    events,
    alerts,
    unread,
    custom,
    groupMember,
    eligible,
  };
}
export function PlazaEntry({
  state,
  id,
  group,
  open,
}: {
  state: Demo;
  id: string;
  group: Group | null;
  open: (s: Section) => void;
}) {
  const { unread, eligible, groupMember } = model(state, id, group);
  if (!eligible && !groupMember) return null;
  return (
    <div className="portal">
      <button onClick={() => open("plaza")}>
        <span>
          <Sprout />
        </span>
        Vida del círculo
        <ChevronRight size={17} />
      </button>
      <button
        aria-label={"Notificaciones, " + unread.length + " sin leer"}
        onClick={() => open("alerts")}
      >
        <Bell size={21} />
        {unread.length > 0 && <b>{unread.length}</b>}
      </button>
    </div>
  );
}
export function LedgerHistory({
  state,
  hidden,
  viewer,
}: {
  state: Demo;
  hidden: boolean;
  viewer: string;
}) {
  const pc = P.getProjectCase(state, viewer);
  if (!pc) return null;
  const items: Item[] = [...pc.history, pc.current]
    .filter((i) => i?.status === "recorded")
    .reverse();
  return items.length ? (
    <div className="glass-list">
      {items.map((i) => (
        <div className="event" key={i.id}>
          <Leaf size={18} />
          <span>{i.purpose}</span>
          <strong style={{ marginLeft: "auto" }}>
            {hidden ? "••••••" : "−" + money(i.amountCop)}
          </strong>
        </div>
      ))}
    </div>
  ) : (
    <p className="sub">Aún no hay giros de proyectos en esta demo.</p>
  );
}
export function Plaza({
  state,
  initial,
  viewer,
  group,
  save,
  exit,
  hidden,
  hide,
  warning,
}: {
  state: Demo;
  initial: Section;
  viewer: string;
  group: Group | null;
  save: (fn: (s: Demo) => boolean) => void;
  exit: () => void;
  hidden: boolean;
  hide: (v: boolean) => void;
  warning: string;
}) {
  const [id, as] = useState(viewer);
  const [page, set] = useState<Section>(initial);
  const [purpose, title] = useState("");
  const [amount, cost] = useState("");
  const [person, choose] = useState("");
  const [note, write] = useState("");
  const [filter, select] = useState("Todo");
  const [point, inspect] = useState<number | null>(null);
  const [metric, show] = useState(0);
  const [local, scope] = useState(false);
  const [notice, say] = useState("");
  const {
    project: pc,
    item,
    events,
    alerts,
    unread,
    custom,
    groupMember,
    eligible,
  } = model(state, id, group);
  const user = member(id);
  const fund = getProjectFund(state);
  const moneyView = (n: number) => (hidden ? "••••••" : money(n));
  const list: Item[] = pc ? [...pc.history, ...(item ? [item] : [])] : [];
  const recorded = list.filter((i) => i.status === "recorded");
  const voting = list.reduce((sum, i) => sum + Object.keys(i.votes).length, 0);
  const participation = list.length
    ? Math.round((100 * voting) / (list.length * P.projectElectorate.length))
    : 0;
  const thanks = events.filter((e) => e.to === "thanks");
  const recipients = (local || !eligible ? custom : pilot).filter(
    (k) => k !== id,
  );
  const currentVotes = item ? Object.keys(item.votes).length : 0;
  const validation = P.validateProjectProposal(state, purpose, Number(amount));
  const audience = new Set([
    ...(eligible ? pilot : []),
    ...(groupMember ? custom : []),
  ]);
  const reached = new Set(thanks.map((e) => e.forId)).size;
  const reach = Math.round((100 * reached) / audience.size);
  const metrics = [
    {
      label: "Participación",
      value: list.length ? participation + " %" : "Sin votos",
      text: list.length
        ? voting +
          " votos registrados de " +
          list.length * 5 +
          " posibles en " +
          list.length +
          " propuestas."
        : "El porcentaje aparecerá al abrir la primera votación.",
      to: "projects",
    },
    {
      label: "Proyectos",
      value: String(recorded.length),
      text:
        recorded.length +
        " de " +
        list.length +
        " propuestas recibieron un giro simulado.",
      to: "fund",
    },
    {
      label: "Reconocimientos",
      value: String(thanks.length),
      text:
        "El grupo ha reconocido a " +
        new Set(thanks.map((e) => e.forId)).size +
        " personas distintas.",
      to: "thanks",
    },
    {
      label: "Alcance",
      value: reach + " %",
      text:
        reached +
        " de " +
        audience.size +
        " personas recibieron al menos un agradecimiento en los círculos visibles.",
      to: "feed",
    },
    ...(groupMember
      ? [
          {
            label: "Integrantes",
            value: String(custom.length),
            text:
              group!.name +
              " reúne a Diana y " +
              (custom.length - 1) +
              " vecinos que aceptaron la invitación.",
            to: "feed",
          },
        ]
      : []),
  ].filter((_, i) => eligible || i >= 2);
  const focus = metrics[metric] ?? metrics[0];
  function go(where: Section) {
    set(where);
    select("Todo");
    say("");
    inspect(null);
  }
  function change(next: string) {
    as(next);
    choose("");
    write("");
    scope(false);
    show(0);
    title("");
    cost("");
    go(
      !pilot.includes(next) &&
        ["form", "confirm", "projects", "fund"].includes(page)
        ? "plaza"
        : page === "form" || page === "confirm"
          ? "projects"
          : page,
    );
  }
  useEffect(() => {
    window.scrollTo(0, 0);
    const h = document.querySelector("h1");
    h?.setAttribute("tabindex", "-1");
    h?.focus({ preventScroll: true });
  }, [page, id]);
  function record(
    fn: (s: Demo) => boolean,
    text: string,
    to: Section,
    extra: Partial<Event> = {},
  ) {
    save((s) => {
      if (!fn(s)) return false;
      if (!text) return true;
      const life = s.life ?? structuredClone(empty);
      life.events.unshift({
        key: "e" + life.events.length,
        text,
        to,
        from: id,
        ...extra,
      });
      s.life = life;
      return true;
    });
  }
  function mark(keys: string[]) {
    save((s) => {
      const life = s.life ?? structuredClone(empty);
      life.seen[id] = [...new Set([...(life.seen[id] ?? []), ...keys])];
      s.life = life;
      return true;
    });
  }
  const action = (label: string, fn: () => void, disabled = false) => (
    <footer>
      <button className="cta" disabled={disabled} onClick={fn}>
        {label}
        <ArrowRight />
      </button>
    </footer>
  );
  const back = () =>
    page === "plaza"
      ? exit()
      : go(page === "form" || page === "confirm" ? "projects" : "plaza");
  const who = (
    <label className="profile">
      <Portrait index={user.index} />
      {user.name} ▾
      <select
        value={id}
        aria-label="Perfil de comunidad"
        onChange={(e) => change(e.target.value)}
      >
        {members
          .filter((m) => pilot.includes(m.id) || custom.includes(m.id))
          .map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
      </select>
    </label>
  );
  const bell = (
    <button
      className="bell"
      aria-label={"Notificaciones, " + unread.length + " sin leer"}
      onClick={() => go("alerts")}
    >
      <Bell size={21} />
      {unread.length > 0 && <b>{unread.length}</b>}
    </button>
  );
  function feed(rows: Event[], notifications = false) {
    return (
      <div className="stream">
        {!rows.length && (
          <p className="sub">No hay novedades en esta categoría.</p>
        )}
        {rows.map((e) => (
          <button
            key={e.key}
            className={
              "post " + (notifications && unread.includes(e) ? "new" : "")
            }
            onClick={() => {
              if (notifications) mark([e.key]);
              if (e.to === "thanks") {
                scope(!!e.groupOnly);
                choose("");
                write("");
              }
              go(e.to);
            }}
          >
            {e.from && e.to === "thanks" ? (
              <Portrait index={member(e.from).index} />
            ) : (
              <span>
                <Sprout />
              </span>
            )}
            <div>
              {e.text}
              <small>
                {e.groupOnly ? group?.name : "Círculo piloto"} ·{" "}
                {e.to === "thanks"
                  ? "Reconocimiento"
                  : e.to === "projects"
                    ? "Proyecto"
                    : e.to === "fund"
                      ? "Fondo"
                      : "Comunidad"}
              </small>
            </div>
            <ChevronRight size={17} />
          </button>
        ))}
      </div>
    );
  }
  const buttons = (
    <div className="tiles">
      {eligible && (
        <>
          <button onClick={() => go("fund")}>
            <Wallet />
            <span>Fondo común</span>
            <b>{moneyView(fund.availableCop)}</b>
            <small>Disponibles</small>
          </button>
          <button onClick={() => go("projects")}>
            <Sprout />
            <span>Proyectos</span>
            <b>{item ? states[item.status] : "Proponer"}</b>
            <small>
              {item ? currentVotes + " de 5 votos" : "Abrir votación"}
            </small>
          </button>
        </>
      )}
      <button
        onClick={() => {
          scope(groupMember && custom.length > 1);
          choose("");
          go("thanks");
        }}
      >
        <Heart />
        <span>Reconocimientos</span>
        <b>Dar gracias</b>
        <small>{thanks.length} en el muro</small>
      </button>
      <button onClick={() => go("health")}>
        <ChartNoAxesCombined />
        <span>Salud del círculo</span>
        <b>{eligible && list.length ? participation + " %" : "Ver señales"}</b>
        <small>{eligible ? "Participación" : "Integrantes"}</small>
      </button>
    </div>
  );
  const last = item && (
    <article className="proposal">
      <small>
        {states[item.status]} · Propuesta {item.id}
      </small>
      <h2>{item.purpose}</h2>
      <strong>{moneyView(item.amountCop)}</strong>
      <div className="ballots">
        {P.projectElectorate.map((k) => (
          <i key={k} className={item.votes[k] ? "filled" : ""} />
        ))}
      </div>
      <p>
        {currentVotes} de 5 votos · {item.approvals} a favor
      </p>
      {item.status === "waiting" && (
        <p>
          Se necesitan cinco votos a favor.{" "}
          {item.votes[id] ? "Tu voto ya quedó registrado." : ""}
        </p>
      )}
      {item.status === "approved" && (
        <p>Falta confirmar el giro. El saldo aún no ha cambiado.</p>
      )}
      {item.status === "rejected" && (
        <p>No hubo unanimidad. El fondo sigue intacto.</p>
      )}
      {item.status === "recorded" && (
        <p>El giro simulado ya figura en la libreta.</p>
      )}
    </article>
  );
  return (
    <div className="phone plaza">
      <header>
        <button onClick={back}>
          <ArrowLeft size={19} />
          {page === "plaza" ? "Inicio" : "Volver"}
        </button>
        <div>
          {page !== "alerts" && bell}
          {who}
        </div>
      </header>
      <main key={page + id}>
        {warning && (
          <p className="error" role="alert">
            {warning}
          </p>
        )}
        {notice && (
          <p className="saved" role="status">
            <Check size={16} />
            {notice}
          </p>
        )}
        {page === "plaza" && (
          <>
            <h1>Vida del círculo</h1>
            <button
              className="festival"
              onClick={() => go(eligible ? "projects" : "thanks")}
            >
              <Parque />
              <span>{eligible ? "Círculo piloto" : group?.name}</span>
              <strong>
                {eligible
                  ? item
                    ? item.purpose.length > 36
                      ? item.purpose.slice(0, 33) + "…"
                      : item.purpose
                    : "¿Qué hacemos juntos?"
                  : "Gracias por estar aquí"}
              </strong>
              <small>
                {eligible ? "Ver proyectos" : "Dar las gracias"}{" "}
                <ArrowRight size={17} />
              </small>
            </button>
            {buttons}
            <div className="between">
              <h2>Muro del barrio</h2>
              <button className="link" onClick={() => go("feed")}>
                Ver todo
                <ChevronRight size={16} />
              </button>
            </div>
            {feed(events.slice(0, 3))}
          </>
        )}
        {page === "feed" && (
          <>
            <h1>Muro del barrio</h1>
            <p>Actividad compartida, sin detalles de créditos personales.</p>
            <div className="filters">
              {["Todo", "Proyectos", "Gracias"].map((x) => (
                <button
                  key={x}
                  aria-pressed={filter === x}
                  onClick={() => select(x)}
                >
                  {x}
                </button>
              ))}
            </div>
            {feed(
              events.filter(
                (e) =>
                  filter === "Todo" ||
                  (filter === "Gracias"
                    ? e.to === "thanks"
                    : e.to === "projects" || e.to === "fund"),
              ),
            )}
          </>
        )}
        {page === "alerts" && (
          <>
            <h1>Notificaciones</h1>
            <p>
              {unread.length} sin leer para {user.name}
            </p>
            <div className="between">
              <button
                className="link"
                aria-pressed={filter !== "Todo"}
                onClick={() => select(filter === "Todo" ? "Nuevas" : "Todo")}
              >
                {filter === "Todo" ? "Solo sin leer" : "Ver todas"}
              </button>
              <button
                className="link"
                disabled={!unread.length}
                onClick={() => mark(unread.map((e) => e.key))}
              >
                <CheckCheck size={17} />
                Marcar todas
              </button>
            </div>
            {feed(filter === "Todo" ? alerts : unread, true)}
          </>
        )}
        {page === "projects" && pc && (
          <>
            <h1>Proyectos colectivos</h1>
            <p>
              Fondo del círculo piloto · {moneyView(fund.availableCop)}{" "}
              disponibles
            </p>
            {last || (
              <div className="empty">
                <Parque />
                <h2>¿Qué le hace falta al barrio?</h2>
                <p>Propón una idea y revisa con el grupo cuánto costaría.</p>
              </div>
            )}
            <h2>Perfiles de votación</h2>
            <p className="sub">
              En esta demo, Ana, Camilo, Elena, José y Luz pueden proponer y
              votar. Toca un retrato para probar su perfil en esta sección.
            </p>
            <div className="voters">
              {P.projectElectorate.map((k) => (
                <button
                  aria-pressed={id === k}
                  key={k}
                  onClick={() => change(k)}
                >
                  <Portrait index={member(k).index} />
                  {member(k).name}
                </button>
              ))}
            </div>
            {pc.canVote && (
              <button className="link" onClick={() => go("confirm")}>
                Votar en contra
              </button>
            )}
            {pc.history.length > 0 && (
              <>
                <h2>Propuestas anteriores</h2>
                {pc.history.map((i: Item) => (
                  <p className="soft" key={i.id}>
                    {i.purpose} · {moneyView(i.amountCop)} · {states[i.status]}
                  </p>
                ))}
              </>
            )}
            {pc.canPropose &&
              fund.availableCop > 0 &&
              action("Proponer proyecto", () => go("form"))}
            {pc.canVote &&
              action("Votar a favor", () =>
                record(
                  (s) => P.voteOnProject(s, id, item!.id, "approve"),
                  item!.approvals === 4
                    ? "El círculo aprobó «" + item!.purpose + "»."
                    : "",
                  "projects",
                ),
              )}
            {pc.canConfirm && action("Revisar giro", () => go("confirm"))}
            {id === "diana" && action("Probar como Ana", () => change("ana"))}
          </>
        )}
        {page === "form" && pc?.canPropose && (
          <>
            <h1>Propón un proyecto</h1>
            <p>
              Quedan {moneyView(fund.availableCop)} disponibles, sin tocar la
              reserva.
            </p>
            <label>
              ¿Qué quieres hacer?
              <input
                value={purpose}
                maxLength={90}
                placeholder="Ej. Huerta del barrio"
                onChange={(e) => title(e.target.value)}
              />
            </label>
            <div className="filters">
              {options.map((x) => (
                <button key={x} onClick={() => title(x)}>
                  {x}
                </button>
              ))}
            </div>
            <label>
              Valor en pesos colombianos
              <input
                inputMode="numeric"
                maxLength={8}
                value={amount}
                placeholder="20000"
                onChange={(e) => cost(e.target.value.replace(/\D/g, ""))}
              />
            </label>
            {amount && (
              <div className="soft" aria-live="polite">
                {validation.status === "exceeds-available"
                  ? "Supera el disponible por " +
                    moneyView(Number(amount) - fund.availableCop)
                  : "Disponible tras el giro · " +
                    moneyView(fund.availableCop - Number(amount))}
              </div>
            )}
            <p className="sub">
              El grupo verá el nombre y el costo. No incluyas datos privados.
            </p>
            {action(
              "Abrir votación",
              () => {
                record(
                  (s) =>
                    P.submitProjectProposal(s, id, purpose, Number(amount))
                      .status === "submitted",
                  user.name + " propuso «" + purpose.trim() + "».",
                  "projects",
                );
                title("");
                cost("");
                go("projects");
              },
              validation.status !== "valid",
            )}
          </>
        )}
        {page === "confirm" && pc && item && (
          <>
            <h1>{pc.canVote ? "¿Votar en contra?" : "Confirma el giro"}</h1>
            {last}
            <p>
              {pc.canVote
                ? "El proyecto se cerrará sin usar dinero del fondo."
                : "El saldo disponible quedará en " +
                  moneyView(fund.availableCop - item.amountCop) +
                  ". No se mueve dinero real."}
            </p>
            {action(
              pc.canVote ? "Confirmar voto en contra" : "Simular giro",
              () => {
                if (pc.canVote)
                  record(
                    (s) => P.voteOnProject(s, id, item.id, "reject"),
                    "«" + item.purpose + "» cerró sin unanimidad.",
                    "projects",
                  );
                else
                  record(
                    (s) =>
                      P.confirmProjectTransfer(s, id, item.id).status ===
                      "recorded",
                    "Se registró el giro de «" + item.purpose + "».",
                    "fund",
                  );
                go(pc.canVote ? "projects" : "fund");
              },
            )}
          </>
        )}
        {page === "fund" && eligible && (
          <>
            <h1>Fondo común</h1>
            <p>Círculo piloto · Movimientos simulados</p>
            <button className="link" onClick={() => hide(!hidden)}>
              {hidden ? <EyeOff /> : <Eye />}
              {hidden ? "Mostrar saldo" : "Ocultar saldo"}
            </button>
            <History
              items={recorded}
              show={moneyView}
              hidden={hidden}
              index={point}
              inspect={inspect}
            />
            <div className="ledger">
              <p>
                Reserva <b>{moneyView(fund.reserveCop)}</b>
              </p>
              <p>
                Compromisos <b>{moneyView(fund.commitmentsCop)}</b>
              </p>
              <p>
                Disponible hoy <b>{moneyView(fund.availableCop)}</b>
              </p>
            </div>
            <h2>Giros del grupo</h2>
            <LedgerHistory state={state} hidden={hidden} viewer={id} />
            {action("Ver proyectos", () => go("projects"))}
          </>
        )}
        {page === "health" && (
          <>
            <h1>Salud del círculo</h1>
            <p>
              Estos indicadores describen la actividad de la demo. No afectan
              las solicitudes de crédito.
            </p>
            <div className="measures">
              {metrics.map((m, i) => (
                <button
                  key={m.label}
                  aria-pressed={focus === m}
                  onClick={() => show(i)}
                >
                  <strong>{m.value}</strong>
                  {m.label}
                </button>
              ))}
            </div>
            <div key={focus.label} className="soft signal" aria-live="polite">
              <div className="dial" aria-hidden>
                <svg viewBox="0 0 88 88">
                  <circle
                    cx="44"
                    cy="44"
                    r="37"
                    stroke="#d3e4d9"
                    fill="none"
                    strokeWidth="8"
                  />
                  <circle
                    className="trace"
                    cx="44"
                    cy="44"
                    r="37"
                    fill="none"
                    strokeWidth="8"
                    strokeLinecap="round"
                    stroke="#1d6951"
                    pathLength="100"
                    transform="rotate(-90 44 44)"
                    strokeDasharray={
                      (focus.label === "Participación"
                        ? participation
                        : focus.label === "Proyectos"
                          ? (100 * recorded.length) / Math.max(1, list.length)
                          : focus.label === "Integrantes"
                            ? (100 * (custom.length - 1)) /
                              Math.max(1, group?.invites.length ?? 0)
                            : reach) + " 100"
                    }
                  />
                </svg>
                {focus.label === "Participación" ? (
                  <ChartNoAxesCombined />
                ) : focus.label === "Proyectos" ? (
                  <Sprout />
                ) : (
                  <Heart />
                )}
              </div>
              <h2>{focus.label}</h2>
              <p>{focus.text}</p>
              <button className="link" onClick={() => go(focus.to as Section)}>
                Ver detalle
                <ChevronRight size={16} />
              </button>
            </div>
            <p className="sub">
              La participación y los giros corresponden al círculo piloto. Los
              agradecimientos cuentan los de tus grupos visibles.
            </p>
          </>
        )}
        {page === "thanks" && (
          <>
            <h1>Dar las gracias</h1>
            {eligible && groupMember && custom.length > 1 && (
              <div className="filters">
                {["Círculo piloto", group!.name].map((t, i) => (
                  <button
                    key={i}
                    aria-pressed={local === !!i}
                    onClick={() => {
                      scope(!!i);
                      choose("");
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
            <p>
              Elige a alguien del grupo. El mensaje será visible en su muro
              compartido.
            </p>
            <div className="voters people">
              {recipients.map((k) => (
                <button
                  key={k}
                  aria-pressed={person === k}
                  onClick={() => choose(k)}
                >
                  <Portrait index={member(k).index} />
                  {member(k).name}
                </button>
              ))}
            </div>
            <div className="gratitude">
              <HandHeart />
              <strong>
                {person
                  ? "Gracias, " + member(person).name
                  : "Gracias por estar"}
              </strong>
              <span>{note || "Elige una frase o escribe la tuya."}</span>
            </div>
            <div className="filters">
              {greetings.map((t) => (
                <button key={t} onClick={() => write(t)}>
                  {t}
                </button>
              ))}
            </div>
            <label>
              Mensaje sin datos privados
              <textarea
                value={note}
                maxLength={120}
                onChange={(e) => write(e.target.value)}
              />
            </label>
            {action(
              "Publicar reconocimiento",
              () => {
                record(
                  () => true,
                  user.name +
                    " agradeció a " +
                    member(person).name +
                    " · " +
                    note.trim(),
                  "thanks",
                  { forId: person, groupOnly: local || !eligible },
                );
                choose("");
                write("");
                go("feed");
                say("Tu mensaje ya está en el muro.");
              },
              !person || !note.trim(),
            )}
          </>
        )}
        <p className="sub demo-note">
          Demo local · El perfil de comunidad se usa solo aquí.
        </p>
      </main>
    </div>
  );
}
function History({
  items,
  show,
  hidden,
  index,
  inspect,
}: {
  items: Item[];
  show: (n: number) => string;
  hidden: boolean;
  index: number | null;
  inspect: (n: number) => void;
}) {
  const baseline = getProjectFund({});
  const opening = baseline.balanceCop;
  const values = [opening];
  for (const row of items) values.push(values.at(-1)! - row.amountCop);
  const i = index ?? values.length - 1;
  const points = values.map((v, j) => [
    12 + (276 * j) / Math.max(1, items.length),
    14 + (76 * (opening - v)) / baseline.availableCop,
  ]);
  return (
    <div className="history">
      <small>
        {i === 0 ? "Saldo de apertura" : "Después de " + items[i - 1].purpose}
      </small>
      <strong aria-live="polite">{show(values[i])}</strong>
      {!hidden && (
        <svg viewBox="0 0 300 106" aria-hidden>
          <path
            d="M12 14H288M12 52H288M12 90H288"
            stroke="#ffffff30"
            strokeDasharray="4 4"
          />
          <polyline
            fill="none"
            stroke="#ffd283"
            strokeWidth="3"
            points={points.map((p) => p.join(",")).join(" ")}
          />
          {points.map(([x, y], j) => (
            <circle
              key={j}
              cx={x}
              cy={y}
              r={i === j ? 7 : 4}
              fill={i === j ? "#ffd283" : "#fffaf2"}
            />
          ))}
        </svg>
      )}
      {items.length ? (
        <>
          <input
            aria-label="Explorar saldo por movimiento"
            type="range"
            min={0}
            max={items.length}
            value={i}
            onChange={(e) => inspect(+e.target.value)}
          />
          <div className="between">
            <button onClick={() => inspect(0)}>Apertura</button>
            <button onClick={() => inspect(items.length)}>Último giro</button>
          </div>
        </>
      ) : (
        <p>El primer giro añadirá otro punto a la gráfica.</p>
      )}
    </div>
  );
}
