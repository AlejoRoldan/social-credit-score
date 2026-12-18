import { useId, useState } from "react";
import { Download, ArrowUpRight, ArrowDownRight } from "lucide-react";
export const num = (n: number) => Math.round(n).toLocaleString("es-CO");
export const money = (n: number) =>
  (n < -0.5 ? "−" : "") + "$" + num(Math.abs(n));
export const pct = (n: number) =>
  n.toLocaleString("es-CO", { maximumFractionDigits: 2 }) + " %";
export const short = (n: number) =>
  Math.abs(n) >= 1e6
    ? (n < 0 ? "−" : "") +
      "$" +
      (Math.abs(n) / 1e6).toLocaleString("es-CO", {
        maximumFractionDigits: 1,
      }) +
      " M"
    : money(n);
export const date = (n: number) =>
  new Date(n).toLocaleDateString("es-CO", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
  });
export function csv(name: string, rows: (string | number)[][]) {
  const blob = new Blob(
    [
      "\ufeff" +
        rows
          .map((r) =>
            r
              .map(
                (v) =>
                  '"' +
                  (typeof v === "number" ? Math.round(v) : v)
                    .toString()
                    .replaceAll('"', '""') +
                  '"',
              )
              .join(";"),
          )
          .join("\r\n"),
    ],
    { type: "text/csv;charset=utf-8" },
  );
  const link = document.createElement("a");
  link.download = name + ".csv";
  link.href = URL.createObjectURL(blob);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}
export function Export({
  run,
  label = "Exportar CSV",
}: {
  run: () => void;
  label?: string;
}) {
  return (
    <button className="op-btn" onClick={run}>
      <Download size={16} />
      {label}
    </button>
  );
}
export function Trend({
  data,
  labels,
  title,
  format = short,
  detail = money,
  footer,
  accent = "#ffce83",
}: {
  data: number[];
  labels: string[];
  title: string;
  format?: (n: number) => string;
  detail?: (n: number) => string;
  footer?: string;
  accent?: string;
}) {
  const [index, select] = useState(-1),
    id = useId().replace(/:/g, "");
  const last = data.length - 1,
    i = index < 0 ? last : Math.min(last, index);
  const max = Math.max(...data),
    min = Math.min(...data);
  const gap = Math.max(max - min, Math.abs(max) * 0.06, 1);
  const lo = min === 0 ? 0 : min - gap * 0.12,
    hi = max === 0 && min === 0 ? 3 : max + gap * 0.12;
  const x = (j: number) => (j / last) * 600,
    y = (v: number) => 178 - (170 * (v - lo)) / (hi - lo);
  const line = data
    .map((v, j) => (j ? "L" : "M") + x(j) + " " + y(v))
    .join(" ");
  const ticks = Array.from({ length: 5 }, (_, n) => Math.round((n * last) / 4));
  return (
    <div className="op-trend">
      <div className="op-between">
        <div>
          <small>{title}</small>
          <strong key={title}>{detail(data[i])}</strong>
        </div>
        <span>{labels[i]}</span>
      </div>
      <div className="op-plot">
        <div className="op-axis">
          {[0, 1, 2, 3].map((n) => (
            <span key={n}>{format(hi - (n * (hi - lo)) / 3)}</span>
          ))}
        </div>
        <div
          className="op-draw"
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            select(
              Math.max(
                0,
                Math.min(
                  last,
                  Math.round((last * (e.clientX - r.left)) / r.width),
                ),
              ),
            );
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") select(-1);
          }}
        >
          <svg
            viewBox="0 0 600 188"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={id} x2="0" y2="1">
                <stop stopColor={accent} stopOpacity=".45" />
                <stop offset="1" stopColor={accent} stopOpacity=".015" />
              </linearGradient>
            </defs>
            {[0, 1, 2, 3].map((n) => (
              <path
                key={n}
                d={"M0 " + (8 + (170 * n) / 3) + "h600"}
                stroke="#ffffff40"
                strokeDasharray="4 6"
              />
            ))}
            {min < 0 && max > 0 && (
              <path d={"M0 " + y(0) + "h600"} stroke="#fff" />
            )}
            <path d={line + " L600 185H0Z"} fill={"url(#" + id + ")"} />
            <path
              className="op-line"
              key={title}
              d={line}
              fill="none"
              stroke={accent}
              strokeWidth="3"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={"M" + x(i) + " 0V180"}
              stroke="#fffeedbb"
              strokeDasharray="4 4"
            />
          </svg>
          <i
            style={{
              left: x(i) / 6 + "%",
              top: y(data[i]) / 1.88 + "%",
              background: accent,
            }}
          />
          <input
            type="range"
            min={0}
            max={last}
            value={i}
            onChange={(e) => select(+e.target.value)}
            aria-label={title}
            aria-valuetext={labels[i] + " · " + detail(data[i])}
          />
          <div className="op-labels">
            {ticks.map((t) => (
              <span key={t}>{labels[t]}</span>
            ))}
          </div>
        </div>
      </div>
      {footer && <p>{footer}</p>}
    </div>
  );
}
export function Metric({
  label,
  value,
  sub,
  icon: Icon,
  diff,
  tone = 0,
  open,
}: {
  label: string;
  value: string;
  sub: string;
  icon: any;
  diff?: number;
  tone?: number;
  open?: () => void;
}) {
  const Tag = open ? "button" : "div";
  return (
    <Tag className={"op-card op-metric tone" + tone} onClick={open}>
      <span>
        <i>
          <Icon size={19} />
        </i>
        {label}
      </span>
      <strong>{value}</strong>
      <small>
        {diff !== undefined && (
          <b>
            {diff >= 0 ? (
              <ArrowUpRight size={15} />
            ) : (
              <ArrowDownRight size={15} />
            )}
            {pct(Math.abs(diff))}
          </b>
        )}
        {sub}
      </small>
    </Tag>
  );
}
export function Bars({ rows }: { rows: [string, number, string?][] }) {
  const max = Math.max(1, ...rows.map((r) => Math.abs(r[1])));
  return (
    <div className="op-bars">
      {rows.map(([label, n, v]) => (
        <div key={label}>
          <div className="op-between">
            {label}
            <b>{v ?? money(n)}</b>
          </div>
          <div>
            <i
              style={{
                width: (100 * Math.abs(n)) / max + "%",
                background: n < 0 ? "#c05832" : undefined,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
