import { assess, colombiaDay, unavailable } from "../backend/domain/credit-engine-state.mjs";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Users,
  LockKeyhole,
  Eye,
  Check,
  HeartHandshake,
  Wallet,
  ChevronRight,
} from "lucide-react";
import { Marca, Manana } from "./Marca";
import { Circle } from "./Barrio";
import * as D from "../backend/domain/v10-state.mjs";
const money = (x: number) => "$" + x.toLocaleString("es-CO");
export function Bienvenida({
  done,
  replay,
}: {
  done: (target: string) => void;
  replay: boolean;
}) {
  const [step, set] = useState(0);
  const [amount, choose] = useState(300000);
  const plan = assess({
    amount,
    weeks: 5,
    reason: D.reasons[3],
    zone: "personal",
  }, colombiaDay()).plan;
  const titles = [
    "Cómo funciona",
    "Ver un ejemplo",
    "Quién ve mis datos",
    "Entrar como Diana",
  ];
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector("h1")?.focus({ preventScroll: true });
  }, [step]);
  return (
    <div className="phone intro" data-intro={step}>
      <header>
        <strong>
          <Marca size={35} />
          entrevecinos
        </strong>
        <button onClick={() => done("home")}>
          {replay ? "Cerrar" : "Saltar intro"}
        </button>
      </header>
      <main key={step}>
        {step === 0 && (
          <>
            <div className="morning">
              <Manana />
              <span className="city">
                <i />
                Medellín
              </span>
            </div>
            <div className="hello">
              <h1 tabIndex={-1}>
                El crédito empieza <em>entre vecinos.</em>
              </h1>
              <p>
                Conoce a Diana. Vende desayunos en su barrio y quiere comprar
                insumos con un préstamo respaldado por su círculo.
              </p>
              <div className="free">
                <LockKeyhole size={17} />
                Demo sin registro ni dinero real
              </div>
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <div className="gather">
              <Circle indices={[0, 1, 2, 3, 4]} total={5} done={5} />
            </div>
            <h1 tabIndex={-1}>
              Cinco respaldos <em>para empezar.</em>
            </h1>
            <p>
              Diana invita a personas de confianza. Con cinco respaldos puede
              enviarles su solicitud.
            </p>
            <div className="facts-intro">
              <section>
                <HeartHandshake />
                <div>
                  <b>Respaldar</b>
                  <p>
                    En este ejemplo, el aporte de cada vecino tiene un límite de{" "}
                    {money(D.contributionLimit)}.
                  </p>
                </div>
              </section>
              <section>
                <Check />
                <div>
                  <b>Votar</b>
                  <p>
                    Después de respaldar, cada vecino decide su voto. Todos
                    deben votar a favor para aprobar la solicitud.
                  </p>
                </div>
              </section>
            </div>
          </>
        )}
        {step === 2 && !plan && <p role="alert">{unavailable}</p>}
        {step === 2 && plan && (
          <>
            <h1 tabIndex={-1}>
              Las cuentas, <em>desde el inicio.</em>
            </h1>
            <p>
              Elige un monto para ver cuánto pagaría Diana en cinco semanas.
              Este ejemplo no cambia la solicitud.
            </p>
            <div className="trial">
              <fieldset>
                <legend>Préstamo en pesos colombianos</legend>
                <div>
                  {D.amounts.map((n) => (
                    <button
                      key={n}
                      aria-pressed={n === amount}
                      onClick={() => choose(n)}
                    >
                      {money(n)}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div aria-live="polite" aria-atomic="true">
                <div className="weekly">
                  <Wallet size={23} />
                  <span>5 cuotas semanales de</span>
                  <strong key={amount}>{money(plan.installment)}</strong>
                </div>
                <dl>
                  {[
                    ["Diana recibe", amount],
                    ["Interés total", plan.interest],
                    ["Total a pagar", plan.total],
                  ].map(([label, n]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{money(Number(n))}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
            <p className="intro-small">
              Consumo · {(plan.ea * 100).toLocaleString("es-CO")} % EA · Sin cargos adicionales. Simulación del {plan.day}.
            </p>
          </>
        )}
        {step === 3 && (
          <>
            <h1 tabIndex={-1}>
              ¿Quién ve <em>tus datos?</em>
            </h1>
            <p>
              En esta demo usas perfiles ficticios. No necesitas compartir datos
              personales.
            </p>
            <div className="facts-intro">
              <section>
                <Users />
                <div>
                  <b>El grupo que respalda</b>
                  <p>
                    Al enviar la solicitud, estas personas ven el motivo, el
                    monto y las cuotas para votar.
                  </p>
                </div>
              </section>
              <section>
                <LockKeyhole />
                <div>
                  <b>El perfil de Diana</b>
                  <p>
                    Solo aquí aparece el motivo de ayuda privada. La demo no
                    envía mensajes.
                  </p>
                </div>
              </section>
              <section>
                <Eye />
                <div>
                  <b>Quien use esta pestaña</b>
                  <p>
                    Puede cambiar de perfil y consultar lo guardado. La demo no
                    tiene contraseña.
                  </p>
                </div>
              </section>
            </div>
            <p className="intro-small">
              Para borrar el avance, entra en Actividad y elige «Reiniciar
              demo».
            </p>
            <button className="link scenes" onClick={() => done("guide")}>
              Explorar las ocho situaciones <ChevronRight size={17} />
            </button>
          </>
        )}
      </main>
      <div className="intro-actions">
        <div className="intro-dots" aria-label={"Paso " + (step + 1) + " de 4"}>
          {[0, 1, 2, 3].map((i) => (
            <i key={i} className={step === i ? "current" : ""} />
          ))}
        </div>
        <div>
          {step > 0 && (
            <button
              className="prev"
              aria-label="Paso anterior"
              onClick={() => set(step - 1)}
            >
              <ArrowLeft size={21} />
            </button>
          )}
          <button
            className="cta"
            onClick={() => (step === 3 ? done("home") : set(step + 1))}
          >
            {step === 3 && replay ? "Volver al inicio" : titles[step]}
            <ArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
}
