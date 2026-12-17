import { useId } from "react";

export function Bloom({ tone = "#ed6538" }: { tone?: string }) {
  return (
    <svg viewBox="-22 -22 44 44" width="36" height="36" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse
          key={i}
          rx="6"
          ry="10"
          cy="-10"
          fill={tone}
          transform={`rotate(${i * 45})`}
        />
      ))}
      <circle r="8" fill="#ffdc81" />
      <circle r="4" fill="#8a3e21" />
    </svg>
  );
}
const branches = [
  [222, 173, -153, 1.02],
  [232, 154, -28, 1.04],
  [229, 134, -152, 0.85],
  [226, 110, -47, 0.89],
  [224, 96, -127, 0.72],
  [239, 170, -68, 0.54],
  [209, 159, -99, 0.55],
  [248, 143, 2, 0.69],
  [205, 120, 155, 0.55],
  [227, 74, -70, 0.53],
  [185, 148, -137, 0.47],
  [265, 135, -62, 0.56],
];
export function Jardin({
  level,
  wide = false,
}: {
  level: number;
  wide?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const paint = (s: string) => "url(#" + id + s + ")";
  const hour = new Date().getHours(),
    night = hour >= 19 || hour < 6;
  const sky = night
    ? ["#32586c", "#ebad8a"]
    : hour < 12
      ? ["#82cabe", "#fff2ad"]
      : ["#efa778", "#ffe3a4"];
  return (
    <svg
      className="ev-garden"
      viewBox="0 0 352 260"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        {[
          sky,
          ["#508f73", "#163e36"],
          ["#ffab65", "#a63920"],
          ["#75b75c", "#0c6146"],
          ["#fbe27a", "#5b993d"],
          ["#123d35", "#123d3500"],
        ].map(([a, b], i) => (
          <linearGradient
            key={i}
            id={id + i}
            x2={i === 0 ? 0 : 1}
            y2={i === 0 ? 1 : 0}
          >
            <stop stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
        <radialGradient id={id + "sun"}>
          <stop stopColor="#fffbbc" />
          <stop offset="1" stopColor="#fff6aa" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="352" height="260" fill={paint("0")} />
      <circle cx="278" cy="80" r="94" fill={paint("sun")} />
      <circle cx="278" cy="80" r="34" fill={night ? "#fffdeb" : "#fff4b4"} />
      <path
        d="M0 102 Q50 48 133 118 T267 119 L332 80 L352 89 V220 H0"
        fill="#719581"
      />
      <path
        d="M0 85 Q65 120 110 158 T254 140 Q311 93 352 103 V249 H0"
        fill={paint("1")}
      />
      <path d="M0 127 Q105 111 209 190 T352 141 V260 H0" fill="#154e46" />
      {Array.from({ length: 14 }, (_, i) => (
        <g
          key={i}
          transform={`translate(${i * 29 - 12} ${177 + Math.sin(i * 1.26) * 13})`}
        >
          <path
            d="M0 42V0L13 -9L26 0V42"
            fill={["#e7bd7b", "#f19156", "#f8dcaa", "#69a99b"][i % 4]}
          />
          <path d="M-3 1L13 -11L29 1H25L13 -6L1 2Z" fill="#873d27" />
          <path
            d="M4 5h5v7H4zm11 0h6v7h-6zM8 18h9v19H8"
            fill={night ? "#ffe49c" : "#285647"}
          />
        </g>
      ))}
      <path d="M0 201 Q60 159 175 217 Q230 226 352 177 V260H0" fill="#133e34" />
      <path d="M0 218 L352 208 V260H0" fill="#e89a60" />
      <path d="M0 242 L352 229 V260H0" fill="#9f492e" />
      {!wide && <rect width="224" height="260" fill={paint("5")} />}
      <g transform={wide ? "translate(-50 -6)" : "translate(22 -6)"}>
        <ellipse
          cx="237"
          cy="232"
          rx="64"
          ry="7"
          fill="#58261d"
          opacity=".39"
        />
        <g
          transform={
            "translate(224 177) scale(" +
            [0, 0.54, 0.7, 0.88, 1, 1][level] +
            ") translate(-224 -177)"
          }
        >
          <g className="ev-sway">
            <path
              d="M223 197 C206 146 248 131 224 69"
              fill="none"
              stroke="#2c5d32"
              strokeWidth="6"
            />
            {branches.slice(0, 2 + level * 2).map(([x, y, a, s], i) => (
              <g
                key={i}
                transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}
              >
                <path
                  d="M0 0Q16 -36 70 -6Q34 23 0 0"
                  fill={paint(i % 3 === 1 ? "4" : "3")}
                  stroke="#205e3b"
                  strokeWidth=".9"
                />
                <path
                  d="M0 0Q38 -9 68 -6Q20 19 0 0"
                  fill="#092f2c"
                  opacity=".23"
                />
                <path
                  d="M1 0Q35 -8 61 -6"
                  stroke="#dce392"
                  opacity=".74"
                  fill="none"
                />
              </g>
            ))}
            {[
              [226, 66],
              [276, 122],
              [187, 110],
              [248, 96],
              [181, 151],
            ]
              .slice(0, [0, 0, 0, 0, 1, 5][level])
              .map(([x, y], i) => (
                <g
                  key={i}
                  transform={`translate(${x} ${y}) scale(${i === 0 ? 1.4 : 0.86})`}
                >
                  <g className="ev-bloom" transform="translate(-18 -18)">
                    <Bloom tone={i % 2 ? "#fff6cd" : "#ff693e"} />
                  </g>
                </g>
              ))}
          </g>
        </g>
        <path
          d="M185 184H267L257 225 Q254 239 198 231 Q194 230 193 224Z"
          fill={paint("2")}
        />
        <rect x="180" y="176" width="92" height="15" rx="5" fill="#ee7541" />
        <ellipse cx="226" cy="177" rx="45" ry="5" fill="#fbad71" />
        <ellipse cx="226" cy="177" rx="38" ry="3" fill="#5c3823" />
        <path d="M224 178v-7" stroke="#28552e" strokeWidth="4" />
        {level < 4 && (
          <g className="ev-fly">
            <path
              d="M188 84C156 42 164 92 183 87C166 97 190 103 188 84"
              fill="#f76e38"
              stroke="#85381d"
            />
            <path
              d="M188 84C195 39 215 73 193 83C212 83 197 101 188 84"
              fill="#ffd060"
              stroke="#85381d"
            />
            <path
              d="M186 78L191 91"
              stroke="#392f26"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        )}
        <path
          d="M189 199Q225 206 263 199 M192 214Q225 221 259 214"
          fill="none"
          stroke="#ffe5a8"
          strokeWidth="3"
        />
        {[199, 212, 225, 238, 251].map((x, i) => (
          <path
            key={i}
            transform={`translate(${x} ${209 - Math.abs(2 - i)})`}
            d="M-5 0L0 -5L5 0L0 5Z"
            fill="#ffe5a8"
          />
        ))}
      </g>
      <g fill="#fff5c7" className="ev-light">
        {[
          [178, 74],
          [321, 55],
          [209, 42],
          [310, 167],
        ].map(([x, y], i) => (
          <path
            key={i}
            transform={`translate(${x} ${y})`}
            d="M0 -6Q0 0 5 0Q0 0 0 6Q0 0 -5 0Q0 0 0 -6"
          />
        ))}
      </g>
      <path
        d="M126 0 Q170 36 210 0M300 0Q319 30 352 25"
        stroke="#215646"
        strokeWidth="2"
        fill="none"
      />
      {[146, 163, 180, 197, 306, 324, 340, 350].map((x, i) => (
        <ellipse
          key={i}
          cx={x}
          cy={i < 4 ? 10 : 13}
          rx="7"
          ry="20"
          transform={`rotate(${i % 2 ? 47 : -34} ${x} 13)`}
          fill={i % 2 ? "#26614c" : "#104434"}
        />
      ))}
    </svg>
  );
}
