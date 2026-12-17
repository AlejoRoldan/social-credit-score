export function Parque() {
  return (
    <svg
      className="park"
      aria-hidden
      viewBox="0 0 400 210"
      preserveAspectRatio="xMaxYMid slice"
    >
      <defs>
        <linearGradient id="evening" x2=".2" y2="1">
          <stop stopColor="#7ebca9" />
          <stop offset=".6" stopColor="#ffe8ac" />
        </linearGradient>
        <linearGradient id="forest">
          <stop stopColor="#123e36" />
          <stop offset=".43" stopColor="#123e36" stopOpacity=".95" />
          <stop offset=".84" stopColor="#123e36" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 0h400v210H0z" fill="url(#evening)" />
      <circle className="sun" cx="306" cy="69" r="44" fill="#ffdf85" />
      <path
        className="mist"
        d="M217 42q10-8 20-6q14-15 34 0q12-3 20 6Z"
        fill="#fff6dd"
      />
      <path d="M0 42Q55 20 200 65T400 52V210H0" fill="#77a47f" />
      <path d="M0 70Q100 21 246 110Q350 55 400 78V210H0" fill="#407860" />
      {[211, 233, 266, 289, 323, 350, 375].map((x, i) => (
        <g
          key={x}
          transform={"translate(" + x + " " + (99 + Math.sin(i) * 12) + ")"}
        >
          <path
            d="M0 0l14 -10 14 10v35H0Z"
            fill={["#ffeab4", "#e37a57", "#f4bb72"][i % 3]}
          />
          <path d="M5 4h7v9H5Zm12 0h6v12h-6Z" fill="#405448" />
        </g>
      ))}
      <path d="M0 128Q152 126 201 142T400 122V210H0" fill="#86b364" />
      <path d="M400 164Q298 155 268 210H400" fill="#ffda99" />
      <path
        d="M190 1q87 73 219 6"
        stroke="#153930"
        strokeWidth="2"
        fill="none"
      />
      {[213, 236, 259, 282, 305, 328, 351, 374, 397].map((x, i) => (
        <path
          key={x}
          className="flag"
          style={{ animationDelay: 80 * i + "ms" }}
          transform={
            "translate(" + x + " " + (39 - Math.pow(x - 293, 2) * 0.003) + ")"
          }
          d="M-7 0h14L0 15Z"
          fill={["#e46641", "#ffdf79", "#fff4d1"][i % 3]}
        />
      ))}
      <g fill="#174b3c">
        <circle cx="393" cy="91" r="38" />
        <circle cx="373" cy="108" r="30" />
        <path d="M378 114h9v59h-9z" />
      </g>
      <path d="M241 120h109v58H241Z" fill="#ffebb4" />
      <path d="M251 129h88v32h-88z" fill="#623820" />
      <path d="M229 119l22 -29h87l23 29" fill="#cc4c2c" />
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i}>
          <path
            d={"M" + (229 + i * 19) + " 119h19v4q-9 16-19 0Z"}
            fill={i % 2 ? "#fff0bf" : "#dc5a34"}
          />
          {i % 2 === 1 && (
            <path
              d={
                "M" +
                (229 + i * 19) +
                " 119l" +
                (17 - i * 5) +
                " -29h13l" +
                (-11 + i * 5) +
                " 29Z"
              }
              fill="#fff0bf"
            />
          )}
        </g>
      ))}
      {[264, 282, 300, 318, 332].map((x, i) => (
        <g key={x}>
          <circle
            cx={x}
            cy="151"
            r="9"
            fill={["#ff8b41", "#8db552", "#f6ca4f"][i % 3]}
          />
          <path d={"M" + x + " 145q-10-2-7-10q10 3 7 10"} fill="#65a45c" />
        </g>
      ))}
      <path d="M236 155h117v8H236zM245 178h102v6H245z" fill="#b46136" />
      <path
        d="M128 210Q216 151 280 210M346 210Q359 178 400 180V210"
        fill="#195943"
      />
      <path fill="url(#forest)" d="M0 0h400v210H0z" />
    </svg>
  );
}
