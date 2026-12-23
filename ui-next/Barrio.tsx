import { Heart } from "lucide-react";
export function Barrio() {
  return (
    <svg
      viewBox="0 0 400 218"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden
      className="barrio"
    >
      <defs>
        <linearGradient id="sky" x2="0.15" y2="1">
          <stop stopColor="#537f78" />
          <stop offset=".45" stopColor="#ffbd84" />
          <stop offset="1" stopColor="#ef8057" />
        </linearGradient>
        <linearGradient id="veil">
          <stop stopColor="#073e38" />
          <stop offset=".38" stopColor="#073e38" stopOpacity=".97" />
          <stop offset=".78" stopColor="#073e38" stopOpacity="0" />
        </linearGradient>
        <g id="cabin">
          <path d="M0 0v9" stroke="#173d36" strokeWidth="2" />
          <rect
            x="-12"
            y="8"
            width="24"
            height="19"
            rx="6"
            fill="#ff8153"
            stroke="#213931"
          />
          <path d="M-11 12H11V20H-11Z" fill="#133933" />
          <path d="M-2 12v8m6 -8v8" stroke="#f9dbad" />
          <path d="M-6 25h12" stroke="#ffdfaf" strokeWidth="2" />
        </g>
      </defs>
      <path fill="url(#sky)" d="M0 0H400V218H0Z" />
      <g className="sun">
        {[68, 52, 37].map((r, i) => (
          <circle
            key={r}
            cx="323"
            cy="86"
            r={r}
            fill="#ffedac"
            opacity={i === 2 ? 1 : 0.23}
          />
        ))}
      </g>
      <path
        fill="#ffe7bb"
        opacity=".65"
        className="cloud"
        d="M243 50q6-7 16-6q12-15 27 0q15-1 24 6Zm112 18q6-6 14-5q10-10 20 0q8 0 14 5Z"
      />
      <path d="M140 73Q190 46 245 92T350 89L400 53V218H140" fill="#b77f63" />
      <path
        d="M154 115L213 76L267 104Q293 115 318 102T400 74V218H154"
        fill="#537a66"
      />
      <path d="M167 79Q224 88 272 119T400 90V218H167" fill="#23594d" />
      <g stroke="#183f35" strokeWidth="1.4" fill="none">
        <path d="M222 80L410 6m-188 80L410 12" />
        <path d="M253 65v54m-6 -48l12 -5" strokeWidth="3" />
      </g>
      <g className="ride">
        <use href="#cabin" x="358" y="27" />
      </g>
      <g className="ride2">
        <use href="#cabin" x="273" y="66" />
      </g>
      <path fill="#123e38" d="M155 145Q200 97 260 142T400 112V218H155" />
      {Array.from({ length: 4 }, (_, j) => (
        <g key={j}>
          {Array.from({ length: 10 }, (_, i) => {
            const x = 143 + i * 29 + (j % 2) * 13,
              y =
                128 + j * 26 + Math.sin(i * 0.87 + j * 0.32) * 13 - (i - 6) * 4;
            const color = [
              "#e67046",
              "#ecaa5f",
              "#f7dac0",
              "#73a496",
              "#b64f31",
            ][(i * 3 + j) % 5];
            return (
              <g key={i} transform={"translate(" + x + " " + y + ")"}>
                <path d="M0 0L13 -10 27 0V33H0Z" fill={color} />
                <path d="M27 0l9 -4v33l-9 4" fill="#834335" />
                <path d="M-3 0L13 -12 30 0H26L13 -8 1 1Z" fill="#602f24" />
                <path d="M4 4h6v7H4zM15 5h7v15h-7z" fill="#173f3b" />
                {(i + j) % 3 === 0 && (
                  <rect
                    className="light"
                    style={{ animationDelay: (i % 4) * 0.3 + "s" }}
                    x="4"
                    y="4"
                    width="6"
                    height="7"
                    fill="#ffed99"
                  />
                )}
              </g>
            );
          })}
        </g>
      ))}
      <path
        fill="#0d4236"
        d="M80 218Q185 135 260 196Q304 170 335 202Q360 159 400 167V218Z"
      />
      <path fill="url(#veil)" d="M0 0H400V218H0Z" />
    </svg>
  );
}
export function Portrait({ index: i }: { index: number }) {
  if (i === 7)
    return (
      <svg
        className="portrait"
        viewBox="0 0 48 48"
        aria-hidden
        style={{ background: "#f4d398" }}
      >
        <circle cx="21" cy="9" r="8" fill="#322524" />
        <path d="M7 36Q3 8 23 8Q41 6 41 36Z" fill="#322524" />
        <path
          d="M11 15Q17 6 30 10"
          fill="none"
          stroke="#e8734b"
          strokeWidth="2.6"
        />
        <path d="M0 50Q4 33 20 33H30Q45 34 48 50Z" fill="#db5329" />
        <path d="M12 35L17 34V43H32V34L36 36V48H12Z" fill="#fff1d6" />
        <rect x="21" y="29" width="8" height="10" rx="4" fill="#b5633c" />
        <path
          d="M11 23Q9 28 16 29Q33 42 37 24V17Q29 20 22 14Q20 20 14 23Z"
          fill="#dc8b5c"
        />
        <circle
          cx="13"
          cy="29"
          r="2"
          stroke="#ffd27c"
          strokeWidth="1.4"
          fill="none"
        />
        <path
          d="M22 23v1m10 -1v1"
          stroke="#3e251c"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path d="M23 28q4 5 8 0" fill="#fff9e4" />
      </svg>
    );
  const skin = [
    "#b66944",
    "#da9565",
    "#f5bd88",
    "#965235",
    "#d98c66",
    "#c97b54",
    "#eda679",
  ][i % 7];
  const hair = ["#362320", "#302621", "#693b26", "#241d23", "#422122"][i % 5];
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden
      className="portrait"
      style={{
        background: ["#f6c47e", "#a1ccbb", "#efb5a6", "#d2cbeb", "#ffdb94"][
          i % 5
        ],
      }}
    >
      {i % 2 === 0 && <circle cx="24" cy="21" r="17" fill={hair} />}
      {i % 3 === 0 && <circle cx="24" cy="8" r="8" fill={hair} />}
      <path
        d="M2 50Q5 32 24 33T46 50"
        fill={["#cc492e", "#276057", "#fff2dd", "#faab56", "#408670"][i % 5]}
      />
      <rect x="20" y="27" width="8" height="12" rx="4" fill={skin} />
      <rect x="11" y="9" width="26" height="25" rx="12" fill={skin} />
      <path
        d={
          i % 2
            ? "M10 21Q6 4 22 5T38 20L32 13Q17 18 14 13Z"
            : "M10 22Q6 4 24 5T38 23Q29 19 27 12Q23 18 10 22"
        }
        fill={hair}
      />
      <path
        d="M19 21v1m10 -1v1"
        stroke="#291b17"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M21 27q3 3 6 0" stroke="#fff4dd" strokeWidth="1.6" fill="none" />
      {i % 3 === 1 && (
        <g stroke="#342722" fill="none">
          <circle cx="18" cy="22" r="4" />
          <circle cx="30" cy="22" r="4" />
          <path d="M22 22h4" />
        </g>
      )}
    </svg>
  );
}
export function Circle({
  indices,
  total,
  done,
}: {
  indices: number[];
  total: number;
  done: number;
}) {
  return (
    <span className="wheel" aria-hidden>
      <svg viewBox="0 0 120 120" className="orbit">
        {indices.map((v, i) => (
          <circle
            key={v}
            cx="60"
            cy="60"
            r="42"
            pathLength="100"
            fill="none"
            stroke={i < done ? "#34816b" : "#c5cec2"}
            strokeWidth="4"
            strokeDasharray={100 / total + " 100"}
            transform={"rotate(" + (-90 + (i * 360) / total) + " 60 60)"}
          />
        ))}
      </svg>
      <span className="beat">
        <Heart size={21} fill="currentColor" />
      </span>
      {indices.map((v, i) => {
        const a = (i * 2 * Math.PI) / total;
        return (
          <span
            key={v}
            className="person"
            style={{
              top: 50 - 35 * Math.cos(a) + "%",
              left: 50 + 35 * Math.sin(a) + "%",
              animationDelay: i * 75 + "ms",
            }}
          >
            <Portrait index={v} />
          </span>
        );
      })}
    </span>
  );
}
