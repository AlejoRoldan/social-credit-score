import source from "./simbolo.svg?raw";
const logo =
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source.trim());
const favicon = document.createElement("link");
favicon.rel = "icon";
favicon.href = logo;
document.head.appendChild(favicon);
export function Marca({ size = 30 }: { size?: number }) {
  return (
    <img
      className="marca"
      width={size}
      height={size}
      aria-hidden="true"
      alt=""
      src={logo}
    />
  );
}

export function Manana() {
  return (
    <svg
      aria-hidden="true"
      className="manana"
      viewBox="0 0 360 288"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="am" x2="0.1" y2="1">
          <stop stopColor="#7ec3b5" />
          <stop offset=".52" stopColor="#ffe3a8" />
          <stop offset="1" stopColor="#ffad78" />
        </linearGradient>
        <clipPath id="barrio">
          <path d="M0 288V127Q0 0 180 0Q360 0 360 127V288Z" />
        </clipPath>
        <g id="tele">
          <path stroke="#1d443d" strokeWidth="3" d="M0 0v10" />
          <rect x="-16" y="8" width="32" height="24" rx="8" fill="#cf4b29" />
          <path d="M-14 13h28v10h-28z" fill="#163e34" />
          <path d="M-5 13v10m10-10v10" stroke="#fff2c4" strokeWidth="2" />
          <path stroke="#ffcc83" strokeWidth="2" d="M-10 28h20" />
        </g>
      </defs>
      <g clipPath="url(#barrio)">
        <rect width="360" height="288" fill="url(#am)" />
        <g className="sun">
          {[80, 60, 42].map((r) => (
            <circle
              key={r}
              cx="252"
              cy="94"
              r={r}
              fill="#ffefae"
              opacity={r === 42 ? 1 : 0.31}
            />
          ))}
        </g>
        <path
          className="mist"
          d="M48 75q13-11 29-9q19-21 39-1q16-3 28 10ZM262 58q10-7 19-5q14-15 30 0q10-1 18 5Z"
          fill="#fff8db"
          opacity=".86"
        />
        <path
          d="M0 93Q80 72 158 136Q187 120 230 130Q294 83 360 81V290H0Z"
          fill="#91ad80"
        />
        <path
          d="M0 112Q40 89 94 122T220 159Q300 112 360 104V290H0Z"
          fill="#4f8572"
        />
        <path d="M0 131Q90 111 155 167T360 133V290H0Z" fill="#276356" />
        <path
          d="M-4 10L334 146M-4 15L334 151M300 132V194"
          fill="none"
          stroke="#164034"
          strokeWidth="1.7"
        />
        <g className="via-a">
          <use href="#tele" x="87" y="47" />
        </g>
        <g className="via-b">
          <use href="#tele" x="227" y="108" />
        </g>
        <path
          d="M184 35q6 -3 12 3q6 -8 12 -7m-3 16q4-2 8 1q3-5 9-5"
          fill="none"
          stroke="#164034"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        {[0, 1, 2].map((row) => (
          <g key={row}>
            {Array.from({ length: 11 }, (_, i) => (
              <g
                key={i}
                transform={
                  "translate(" +
                  (i * 38 - 13 - row * 6) +
                  " " +
                  (151 + row * 37 + Math.sin(i * 1.3 + row) * 13) +
                  ")"
                }
              >
                <path
                  d="M0 0L16 -13 32 0V42H0Z"
                  fill={
                    ["#ffd298", "#ec9568", "#f8e8c7", "#d96649", "#6bb19a"][
                      (i * 3 + row) % 5
                    ]
                  }
                />
                <path d="M32 0l11 -5v42l-11 5" fill="#854433" />
                <path
                  d="M-2 1L16 -14 34 1"
                  stroke="#8b402b"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  d="M5 5h8v9H5zM18 5h8v9h-8zM10 20h11v20H10z"
                  fill="#224a42"
                />
              </g>
            ))}
          </g>
        ))}
        <path d="M0 232Q70 218 129 255Q288 203 360 256V288H0Z" fill="#133e35" />
        <g transform="translate(3 10)">
          <path
            d="M94 248Q87 188 109 160Q97 82 149 77Q205 68 213 136Q230 178 211 239"
            fill="#302624"
          />
          <circle cx="134" cy="78" r="27" fill="#302624" />
          <path
            d="M117 100Q143 72 181 86"
            stroke="#ef8155"
            fill="none"
            strokeWidth="8"
          />
          <path
            d="M62 297Q59 207 93 183Q122 165 145 164L184 164Q237 164 250 197L268 296"
            fill="#ed7249"
          />
          <path
            d="M114 173l-3 50h96l-5 -52 11 4 9 64v55H94v-63l8-54Z"
            fill="#ffebcb"
          />
          <path d="M141 135L137 169Q156 204 182 169L178 132Z" fill="#bc6741" />
          <path
            d="M129 99Q162 116 194 97Q208 167 170 164Q139 164 130 142Q108 141 115 126Q117 121 126 125Z"
            fill="#d98759"
          />
          <path
            d="M124 125Q147 116 154 96Q170 111 198 111L196 86 134 86Z"
            fill="#302624"
          />
          <circle
            cx="120"
            cy="140"
            r="6"
            stroke="#ffcf71"
            strokeWidth="3"
            fill="none"
          />
          <g stroke="#3e251c" strokeLinecap="round" fill="none">
            <path d="M149 118q5-4 11-1m21-1q5-3 9 0" strokeWidth="2.5" />
            <path d="M156 125v3m29-4v3" strokeWidth="4" />
            <path d="M174 126l2 9-5 1" stroke="#a45234" strokeWidth="2" />
          </g>
          <path d="M158 142q11 3 23-1q-12 17-23 1" fill="#fff6dc" />
          <path
            d="M140 185Q152 199 181 184M89 200l-9 13m30 2-5 6m119-29 6 9"
            fill="none"
            stroke="#ffb274"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <g
            className="vapor"
            stroke="#fff6d8"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          >
            <path d="M182 220q-9-6-3-15t-3-13m19 24q-5-7 0-11" />
          </g>
          <ellipse cx="182" cy="248" rx="75" ry="18" fill="#893c20" />
          {[0, 1, 2, 3, 4].map((n) => (
            <ellipse
              key={n}
              cx="183"
              cy={244 - n * 5}
              rx="43"
              ry="9"
              fill="#ffc862"
              stroke="#c37832"
              strokeWidth="2"
            />
          ))}
          <path d="M107 244Q174 264 257 244L237 284H129Z" fill="#c77935" />
          <path
            d="M118 258Q179 272 248 258M125 270Q180 284 242 270"
            fill="none"
            stroke="#f6b75b"
            strokeWidth="5"
          />
          <path
            d="M70 284Q50 258 71 228L106 239L123 250Q153 249 153 263L123 264Q154 270 147 278L112 278Q90 297 70 284M275 268Q285 254 255 237L229 251Q206 253 211 263L238 262Q211 272 215 278L251 277Z"
            fill="#d98759"
          />
        </g>
        {[0, 1].map((n) => (
          <g key={n} transform={n ? "translate(360 0) scale(-1 1)" : ""}>
            <path
              fill="#0c473d"
              d="M0 288V185Q34 209 28 247Q47 214 67 206Q70 258 49 270Q76 246 97 257L83 288Z"
            />
            <path
              d="M13 288Q14 247 0 226M30 286Q45 230 60 218"
              fill="none"
              stroke="#78aa7d"
              strokeWidth="2"
            />
            <path
              d="M16 270Q35 248 55 260Q36 276 16 270M0 240Q17 243 19 258Q7 260 0 240"
              fill="#ff994f"
            />
          </g>
        ))}
      </g>
    </svg>
  );
}
