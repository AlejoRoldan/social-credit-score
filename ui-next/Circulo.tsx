import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Clock3,
  Heart,
  Mail,
  Plus,
  Search,
  Send,
  Users,
  UserPlus,
  X,
} from "lucide-react";
import { supporters } from "../backend/domain/demo-state.mjs";
import { Barrio, Portrait } from "./Barrio";
import { Marca } from "./Marca";

const contacts = (supporters as readonly { id: string; name: string }[]).map(
  (n, i) => ({ ...n, index: i }),
);
const styles = ["Amanecer", "Montaña", "Atardecer"];
const greetings = [
  "Me gustaría que hiciéramos equipo. ¿Te unes a mi círculo de confianza?",
  "Gracias por estar ahí. Me encantaría contar contigo en este grupo del barrio.",
  "Estamos armando un círculo para apoyarnos entre vecinos. ¿Te animas?",
];
const statusText = { waiting: "Pendiente", yes: "Se unió", no: "Declinó" };
type Answer = keyof typeof statusText;
type Invite = { id: string; note: string; answer: Answer };
export type Group = { name: string; style: number; invites: Invite[] };
const storeKey = "entrevecinos-7-grupo";
export function readGroup(): Group | null {
  try {
    const g = JSON.parse(
      sessionStorage.getItem(storeKey) ?? "null",
    ) as Group | null;
    if (
      g &&
      typeof g.name === "string" &&
      styles[g.style] &&
      Array.isArray(g.invites) &&
      g.invites.every(
        (i) =>
          contacts.some((c) => c.id === i.id) &&
          typeof i.note === "string" &&
          Object.hasOwn(statusText, i.answer),
      )
    )
      return g;
  } catch {}
  return null;
}
export function storeGroup(g: Group | null) {
  try {
    if (g) sessionStorage.setItem(storeKey, JSON.stringify(g));
    else sessionStorage.removeItem(storeKey);
    return true;
  } catch {
    return false;
  }
}
const contact = (id: string) => contacts.find((c) => c.id === id)!;
function Cover({ name, style }: { name: string; style: number }) {
  return (
    <div className={"cover terrain" + style}>
      <Barrio />
      <div>
        <span>
          <Users size={16} /> Círculo de Diana
        </span>
        <strong>{name || "Tu círculo"}</strong>
      </div>
    </div>
  );
}
export function GroupEntry({
  group,
  open,
}: {
  group: Group | null;
  open: () => void;
}) {
  const joined = group?.invites.filter((x) => x.answer === "yes").length ?? 0;
  const waiting =
    group?.invites.filter((x) => x.answer === "waiting").length ?? 0;
  return (
    <button className="communityEntry" onClick={open}>
      <span>
        <UserPlus size={23} />
      </span>
      <div>
        <strong>{group?.name ?? "Crear círculo de confianza"}</strong>
        <small>
          {group
            ? (joined + 1 === 1
                ? "1 integrante"
                : joined + 1 + " integrantes") +
              " · " +
              waiting +
              (waiting === 1 ? " pendiente" : " pendientes")
            : "Elige vecinos y personaliza tu invitación."}
        </small>
      </div>
      <ChevronRight size={18} />
    </button>
  );
}
function Connections({
  group,
  onOpen,
}: {
  group: Group;
  onOpen: (id: string) => void;
}) {
  const active = group.invites.filter((x) => x.answer !== "no");
  const points = active.map((x, i) => {
    const theta = (i * 2 * Math.PI) / active.length - Math.PI / 2;
    return { ...x, x: 50 + 36 * Math.cos(theta), y: 50 + 36 * Math.sin(theta) };
  });
  return (
    <div className={"connections terrain" + group.style}>
      <div className="network">
        <svg viewBox="0 0 100 100" aria-hidden>
          <circle
            cx="50"
            cy="50"
            r="36"
            fill="none"
            stroke="#ffffff36"
            strokeWidth=".6"
          />
          {points.map((p) => (
            <line
              key={p.id}
              x1={50}
              y1={50}
              x2={p.x}
              y2={p.y}
              strokeWidth={p.answer === "yes" ? 1.3 : 0.7}
              stroke={p.answer === "yes" ? "#ffda8e" : "#fffbe3"}
              strokeDasharray={p.answer === "yes" ? "none" : "2 2"}
            />
          ))}
        </svg>
        <div className="core">
          <Portrait index={7} />
          <span>Diana</span>
        </div>
        {points.map((p, i) => (
          <button
            key={p.id}
            style={{
              left: p.x + "%",
              top: p.y + "%",
              animationDelay: i * 50 + "ms",
            }}
            onClick={() => onOpen(p.id)}
            aria-label={
              "Ver conexión con " +
              contact(p.id).name +
              ", " +
              statusText[p.answer]
            }
          >
            <Portrait index={contact(p.id).index} />
            <small>{contact(p.id).name}</small>
            <i>
              {p.answer === "yes" ? <Check size={13} /> : <Clock3 size={13} />}
            </i>
          </button>
        ))}
      </div>
      <div className="keyline">
        <span>Se unió</span>
        <span>Pendiente</span>
      </div>
    </div>
  );
}
export function Circulo({
  group,
  update,
  exit,
  initialGuest,
}: {
  group: Group | null;
  update: (g: Group) => void;
  exit: () => void;
  initialGuest?: string;
}) {
  const [view, setView] = useState(
    initialGuest ? "guest" : group ? "map" : "create",
  );
  const [name, rename] = useState(group?.name ?? "");
  const [style, theme] = useState(group?.style ?? 0);
  const [picks, select] = useState<string[]>([]);
  const [notes, write] = useState<Record<string, string>>({});
  const [query, search] = useState("");
  const [current, focus] = useState(initialGuest ?? "");
  const [warning, warn] = useState(false);
  const [fresh, sent] = useState(false);
  const person = contact(current);
  const invitation = group?.invites.find((x) => x.id === current);
  const available = contacts.filter(
    (c) => !group?.invites.some((i) => i.id === c.id),
  );
  const filtered = available.filter((c) =>
    c.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .includes(
        query.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""),
      ),
  );
  const note = (id: string) => notes[id] ?? greetings[0];
  const message = (text: string) => write({ ...notes, [current]: text });
  const valid = picks.every((id) => note(id).trim().length > 0);
  const guestMode = ["guest", "decline", "welcome", "declined"].includes(view);
  const step = ["create", "choose", "compose", "review"].indexOf(view);
  const heading = group?.name ?? name.trim();
  const joined = group?.invites.filter((i) => i.answer === "yes").length ?? 0;
  function nav(next: string) {
    setView(next);
  }
  function back() {
    if (
      view === "map" ||
      view === "create" ||
      (initialGuest && view !== "decline")
    ) {
      exit();
      return;
    }
    const parent: Record<string, string> = {
      choose: group ? "map" : "create",
      compose: "choose",
      review: "compose",
      guest: "map",
      decline: "guest",
      welcome: "map",
      declined: "map",
    };
    nav(parent[view]);
  }
  function commit(g: Group) {
    warn(!storeGroup(g));
    update(g);
  }
  function create() {
    if (!picks.length || !valid) return;
    commit({
      name: heading,
      style,
      invites: [
        ...(group?.invites ?? []),
        ...picks.map((id): Invite => ({
          id,
          note: note(id).trim(),
          answer: "waiting",
        })),
      ],
    });
    sent(true);
    select([]);
    write({});
    search("");
    nav("map");
  }
  function answer(value: Answer) {
    if (!group || invitation?.answer !== "waiting") return;
    commit({
      ...group,
      invites: group.invites.map((i) =>
        i.id === current ? { ...i, answer: value } : i,
      ),
    });
    nav(value === "yes" ? "welcome" : "declined");
  }
  function open(id: string) {
    focus(id);
    sent(false);
    nav("guest");
  }
  useEffect(() => {
    window.scrollTo(0, 0);
    const h = document.querySelector("h1");
    h?.setAttribute("tabindex", "-1");
    h?.focus({ preventScroll: true });
  }, [view]);
  const primary = (label: string, fn: () => void, disabled = false) => (
    <footer>
      <button className="cta" onClick={fn} disabled={disabled}>
        {label}
        <ArrowRight />
      </button>
    </footer>
  );
  const card = (text: string) => (
    <article className="letter">
      <Cover name={heading} style={style} />
      <div className="paper">
        <div className="recipient">
          <Portrait index={person.index} />
          Hola, {person.name}
        </div>
        <p>{text}</p>
        <span className="signature">Con cariño, Diana</span>
      </div>
    </article>
  );
  return (
    <div className="phone community" data-view={view}>
      <header>
        <button onClick={back}>
          <ArrowLeft size={18} />
          {view === "map" || (initialGuest && view !== "decline")
            ? "Inicio"
            : "Volver"}
        </button>
        {guestMode ? (
          <span className="viewing">
            Demo · {person.name}
            <Portrait index={person.index} />
          </span>
        ) : (
          <strong>
            <Marca size={26} />
            entrevecinos
          </strong>
        )}
      </header>
      <main key={view}>
        {step >= 0 && (
          <div className="steps">
            <span>
              Paso {step + (group ? 0 : 1)} de {group ? 3 : 4}
            </span>
            {[0, 1, 2, 3].slice(group ? 1 : 0).map((i) => (
              <i key={i} className={i <= step ? "filled" : ""} />
            ))}
          </div>
        )}
        {warning && (
          <p role="alert" className="error">
            La pestaña no pudo guardar el círculo. Se perderá al recargar.
          </p>
        )}
        {view === "create" && (
          <>
            <h1>Un nombre para tu círculo</h1>
            <p>
              Piensa en eso que los une, como la cuadra, el mercado o el café de
              los sábados.
            </p>
            <Cover name={heading} style={style} />
            <label className="field">
              Nombre del círculo
              <input
                placeholder="Ej. La cuadra del sol"
                maxLength={60}
                value={name}
                onChange={(e) => rename(e.target.value)}
              />
            </label>
            <div className="between sub">
              <span>De 2 a 60 caracteres</span>
              <span>{name.length}/60</span>
            </div>
            <fieldset>
              <legend>Elige la portada</legend>
              <div className="palettes">
                {styles.map((s, i) => (
                  <button
                    key={i}
                    aria-pressed={style === i}
                    onClick={() => theme(i)}
                  >
                    <i className={"terrain" + i} />
                    {s}
                  </button>
                ))}
              </div>
            </fieldset>
            {primary("Elegir vecinos", () => nav("choose"), heading.length < 2)}
          </>
        )}
        {view === "choose" && (
          <>
            <h1>¿A quién invitas?</h1>
            <p>
              Elige entre los perfiles ficticios. Unirse al círculo no implica
              respaldar un préstamo.
            </p>
            <label className="search">
              <Search size={19} />
              <input
                type="search"
                aria-label="Buscar por nombre"
                placeholder="Buscar por nombre"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
            <div className="between">
              <strong aria-live="polite">
                {picks.length} de {available.length} elegidos
              </strong>
              {!query.trim() && (
                <button
                  className="link"
                  onClick={() =>
                    select(
                      picks.length === available.length
                        ? []
                        : available.map((x) => x.id),
                    )
                  }
                >
                  {picks.length === available.length
                    ? "Quitar todos"
                    : "Elegir todos"}
                </button>
              )}
            </div>
            {filtered.map((c) => (
              <button
                className="option pick"
                key={c.id}
                aria-pressed={picks.includes(c.id)}
                onClick={() =>
                  select(
                    picks.includes(c.id)
                      ? picks.filter((id) => id !== c.id)
                      : [...picks, c.id],
                  )
                }
              >
                <Portrait index={c.index} />
                {c.name}
                <i>
                  {picks.includes(c.id) ? (
                    <Check size={17} />
                  ) : (
                    <Plus size={17} />
                  )}
                </i>
              </button>
            ))}
            {!filtered.length && (
              <p>
                No encontramos ese nombre.{" "}
                <button className="link" onClick={() => search("")}>
                  Mostrar todos
                </button>
              </p>
            )}
            {primary(
              "Personalizar invitaciones",
              () => {
                focus(picks[0]);
                nav("compose");
              },
              !picks.length,
            )}
          </>
        )}
        {view === "compose" && (
          <>
            <h1>Una invitación para cada vecino</h1>
            <p>Toca un nombre para personalizar su tarjeta.</p>
            <div className="pills">
              {picks.map((id) => (
                <button
                  key={id}
                  aria-pressed={id === current}
                  onClick={() => focus(id)}
                >
                  <Portrait index={contact(id).index} />
                  {contact(id).name}
                  {!note(id).trim() && " · Falta texto"}
                </button>
              ))}
            </div>
            <label className="field">
              Mensaje para {person.name}
              <textarea
                key={current}
                maxLength={220}
                rows={4}
                value={note(current)}
                onChange={(e) => message(e.target.value)}
              />
            </label>
            <div className="between sub">
              <span>Sin teléfonos ni datos privados</span>
              <span>{note(current).length}/220</span>
            </div>
            <div className="phrases">
              {["Cercano", "Agradecido", "Del barrio"].map((s, i) => (
                <button
                  key={s}
                  aria-pressed={note(current) === greetings[i]}
                  onClick={() => message(greetings[i])}
                >
                  {s}
                </button>
              ))}
            </div>
            <p className="sub">
              La tarjeta incluye el saludo con su nombre y la firma de Diana.
            </p>
            {primary("Revisar tarjetas", () => nav("review"), !valid)}
          </>
        )}
        {view === "review" && (
          <>
            <h1>Así les llegará</h1>
            <p>
              Solo se crean invitaciones dentro de la demo. No se envían correos
              ni mensajes reales.
            </p>
            <div className="pills">
              {picks.map((id) => (
                <button
                  key={id}
                  aria-pressed={id === current}
                  onClick={() => focus(id)}
                >
                  {contact(id).name}
                </button>
              ))}
            </div>
            {card(note(current).trim())}
            <button className="link" onClick={() => nav("compose")}>
              Editar mensajes
            </button>
            {primary(
              "Simular envío a " +
                picks.length +
                (picks.length === 1 ? " vecino" : " vecinos"),
              create,
            )}
          </>
        )}
        {view === "map" && group && (
          <>
            <h1>{group.name}</h1>
            <p aria-live="polite">
              {joined + 1} {joined === 0 ? "integrante" : "integrantes"} ·{" "}
              {group.invites.filter((i) => i.answer === "waiting").length} por
              responder
            </p>
            {fresh && (
              <div className="saved" role="status">
                <Check size={18} /> Invitaciones listas en la demo
              </div>
            )}
            <Connections group={group} onOpen={open} />
            <h2>Invitaciones</h2>
            <p className="sub">
              Toca un retrato o un nombre para ver la invitación desde ese
              perfil.
            </p>
            {group.invites.map((i) => (
              <button
                key={i.id}
                className="option pick"
                onClick={() => open(i.id)}
              >
                <Portrait index={contact(i.id).index} />
                {contact(i.id).name}
                <small>{statusText[i.answer]}</small>
                <ChevronRight size={16} />
              </button>
            ))}
            {available.length > 0 && (
              <button
                className="link"
                onClick={() => {
                  sent(false);
                  nav("choose");
                }}
              >
                <UserPlus size={18} />
                Invitar a más vecinos
              </button>
            )}
            <p className="sub">
              Las respuestas del círculo son independientes de los respaldos y
              votos del préstamo.
            </p>
            {primary("Volver al inicio", exit)}
          </>
        )}
        {view === "guest" && invitation && (
          <>
            <h1>
              {invitation.answer === "waiting"
                ? "Diana te invita a su círculo"
                : "Tu invitación"}
            </h1>
            {card(invitation.note)}
            {invitation.answer === "waiting" ? (
              <>
                <p>
                  Si aceptas, Diana verá que te uniste. No estás aprobando un
                  crédito ni asumiendo un pago.
                </p>
                <div className="between">
                  <button className="link" onClick={back}>
                    Decidir después
                  </button>
                  <button className="link" onClick={() => nav("decline")}>
                    Declinar
                  </button>
                </div>
                {primary("Unirme al círculo", () => answer("yes"))}
              </>
            ) : (
              <>
                <p>
                  {invitation.answer === "yes"
                    ? "Ya formas parte de este círculo."
                    : "Declinaste esta invitación."}
                </p>
                {primary(
                  invitation.answer === "yes" ? "Ver bienvenida" : "Volver",
                  invitation.answer === "yes" ? () => nav("welcome") : back,
                )}
              </>
            )}
          </>
        )}
        {view === "decline" && (
          <>
            <h1>¿Declinar la invitación?</h1>
            <p>
              Diana verá tu respuesta. No tienes que explicar el motivo. En esta
              demo la decisión es definitiva.
            </p>
            <button className="link" onClick={back}>
              Seguir pensando
            </button>
            {primary("Confirmar que declino", () => answer("no"))}
          </>
        )}
        {view === "declined" && (
          <>
            <h1>Gracias por responder, {person.name}.</h1>
            <p>Tu respuesta quedó registrada. No te uniste al círculo.</p>
            {primary(
              initialGuest ? "Volver al inicio" : "Volver como Diana",
              back,
            )}
          </>
        )}
        {view === "welcome" && (
          <>
            <div className={"reunion terrain" + style}>
              <div>
                <Portrait index={7} />
                <Heart size={30} fill="#ffc673" />
                <Portrait index={person.index} />
              </div>
              <span>{heading}</span>
            </div>
            <h1>¡Qué bueno tenerte aquí, {person.name}!</h1>
            <p>
              Ya haces parte del círculo de Diana. Si más adelante alguien te
              pide respaldo, podrás decidir en ese momento.
            </p>
            <div className="saved">
              <Check size={20} /> Invitación aceptada
            </div>
            {primary(
              initialGuest ? "Volver al inicio" : "Ver conexiones como Diana",
              back,
            )}
          </>
        )}
      </main>
    </div>
  );
}
