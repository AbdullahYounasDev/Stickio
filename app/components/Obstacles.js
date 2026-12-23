// Things on the path. Each environment has its own; the sizes match what the man bumps into.

const WOOD = "#7a4b2c", PALE = "#d9a86c", DARK = "#3d2415", STONE = "#9aa0a8", SHADE = "#676d78";

const planks = (l, t, w, h, a, b, line) => (
  <g stroke={line} strokeWidth="2">
    {[0, 1, 2].map((n) => (
      <rect key={n} x={l} y={t + (n * h) / 3} width={w} height={h / 3} rx="2" fill={n % 2 ? b : a} />
    ))}
    <path d={`M${l + 10} ${t} v${h} M${l + w - 10} ${t} v${h}`} />
  </g>
);

const bricks = (l, t, w, h, a, b, line) => {
  const rows = Math.max(2, Math.round(h / 18));
  return (
    <g stroke={line} strokeWidth="2">
      {Array.from({ length: rows }, (_, n) => (
        <g key={n}>
          <rect x={l} y={t + (n * h) / rows} width={w} height={h / rows} fill={n % 2 ? b : a} />
          <path d={`M${l + w * (n % 2 ? 0.33 : 0.62)} ${t + (n * h) / rows} v${h / rows}`} />
        </g>
      ))}
    </g>
  );
};

const lying = (l, t, w, h, bark, cut, line) => (
  <g>
    <rect x={l} y={t} width={w} height={h} rx={h * 0.3} fill={bark} />
    <path d={`M${l + h} ${t + 9} h${w * 0.3} M${l + h + 6} ${t + h - 10} h${w * 0.25}`} stroke={line} strokeWidth="2" />
    <ellipse cx={l + h * 0.38} cy={t + h / 2} rx={h * 0.38} ry={h / 2} fill={cut} />
    <ellipse cx={l + h * 0.38} cy={t + h / 2} rx={h * 0.2} ry={h * 0.28} fill="none" stroke={bark} strokeWidth="2" />
  </g>
);

// Each drawing fills the box: left l, top t, width w, height h.
const LOOKS = {
  log: (l, t, w, h) => lying(l, t, w, h, WOOD, PALE, DARK),
  pillar: (l, t, w, h) => lying(l, t, w, h, "#c98a58", "#edc089", "#8a5230"),
  stump: (l, t, w, h) => (
    <g>
      <path d={`M${l - 6} ${t + h} L${l} ${t + h - 10} V${t + 3} H${l + w} V${t + h - 10} L${l + w + 6} ${t + h} Z`} fill={WOOD} />
      <ellipse cx={l + w / 2} cy={t + 4} rx={w / 2} ry="5" fill={PALE} />
      <ellipse cx={l + w / 2} cy={t + 4} rx={w / 4} ry="2.5" fill="none" stroke={WOOD} strokeWidth="1.5" />
    </g>
  ),
  crates: (l, t, w, h) => planks(l, t, w, h, "#bd8550", "#a8713f", DARK),
  bench: (l, t, w, h) => (
    <g fill={STONE} stroke={SHADE} strokeWidth="2">
      <rect x={l + 8} y={t + 10} width="12" height={h - 10} />
      <rect x={l + w - 20} y={t + 10} width="12" height={h - 10} />
      <rect x={l} y={t} width={w} height="12" rx="4" />
    </g>
  ),
  lantern: (l, t, w, h) => (
    <g fill={STONE} stroke={SHADE} strokeWidth="2">
      <rect x={l + w * 0.3} y={t + h * 0.55} width={w * 0.4} height={h * 0.45} />
      <rect x={l + w * 0.14} y={t + h * 0.24} width={w * 0.72} height={h * 0.34} />
      <rect x={l + w * 0.34} y={t + h * 0.3} width={w * 0.32} height={h * 0.22} fill="#ffd978" />
      <path d={`M${l - 4} ${t + h * 0.26} L${l + 8} ${t} H${l + w - 8} L${l + w + 4} ${t + h * 0.26} Z`} />
    </g>
  ),
  rocks: (l, t, w, h) => (
    <g fill={STONE} stroke={SHADE} strokeWidth="2" strokeLinejoin="round">
      <path d={`M${l} ${t + h} L${l + 4} ${t + h * 0.35} L${l + w * 0.24} ${t} L${l + w * 0.5} ${t + h * 0.12} L${l + w * 0.56} ${t + h} Z`} />
      <path d={`M${l + w * 0.42} ${t + h} L${l + w * 0.46} ${t + h * 0.24} L${l + w * 0.74} ${t} L${l + w - 3} ${t + h * 0.3} L${l + w} ${t + h} Z`} fill="#adb3bb" />
    </g>
  ),
  barrel: (l, t, w, h) => (
    <g>
      <path d={`M${l + 3} ${t} H${l + w - 3} Q${l + w + 8} ${t + h / 2} ${l + w - 3} ${t + h} H${l + 3} Q${l - 8} ${t + h / 2} ${l + 3} ${t} Z`} fill="#a5673a" stroke={DARK} strokeWidth="2" />
      <path d={`M${l - 1} ${t + h * 0.25} H${l + w + 1} M${l - 1} ${t + h * 0.75} H${l + w + 1}`} stroke="#4c4f57" strokeWidth="5" />
    </g>
  ),
  castle: (l, t, w, h) => (
    <g fill="#e8c07a" stroke="#a87c43" strokeWidth="2" strokeLinejoin="round">
      <path d={`M${l} ${t + h} V${t} h12 v8 h10 v-8 h12 v18 h${w - 68} v-18 h12 v8 h10 v-8 h12 V${t + h} Z`} />
      <path d={`M${l + w / 2 - 9} ${t + h} v-14 q9 -12 18 0 v14 Z`} fill="#a87c43" />
      <path d={`M${l + 17} ${t} v-18 l16 6 l-16 6`} fill="#e5484d" stroke="#8a2b2f" />
    </g>
  ),
  sled: (l, t, w, h) => (
    <g fill="none" stroke="#a63a3a" strokeWidth="5" strokeLinecap="round">
      <path d={`M${l + 4} ${t + h - 3} H${l + w - 12} q16 0 8 -18`} stroke="#6d7782" />
      <path d={`M${l + 16} ${t + h - 4} v-16 M${l + w - 22} ${t + h - 4} v-16`} />
      <rect x={l + 2} y={t} width={w - 8} height="14" rx="4" fill="#c04646" />
    </g>
  ),
  snowman: (l, t, w, h) => (
    <g fill="#fff" stroke="#9db6d0" strokeWidth="2">
      <circle cx={l + w / 2} cy={t + h * 0.68} r={w * 0.5} />
      <circle cx={l + w / 2} cy={t + h * 0.26} r={w * 0.33} />
      <circle cx={l + w * 0.4} cy={t + h * 0.22} r="2" fill="#222" stroke="none" />
      <circle cx={l + w * 0.6} cy={t + h * 0.22} r="2" fill="#222" stroke="none" />
      <path d={`M${l + w / 2} ${t + h * 0.3} l12 3 l-12 3 Z`} fill="#f08a2c" stroke="none" />
      <path d={`M${l + w * 0.2} ${t + h * 0.45} h${w * 0.6}`} stroke="#c0453f" strokeWidth="6" />
    </g>
  ),
  ice: (l, t, w, h) => bricks(l, t, w, h, "#b4e2f7", "#96cfec", "#4f89ad"),
  bricks: (l, t, w, h) => bricks(l, t, w, h, "#d69a64", "#bf7f4e", "#7a4428"),
  pumpkins: (l, t, w, h) => (
    <g stroke="#9c4a12" strokeWidth="2">
      {[0.26, 0.74].map((at) => (
        <g key={at}>
          <ellipse cx={l + w * at} cy={t + h / 2} rx={w * 0.26} ry={h / 2} fill="#e9791f" />
          <ellipse cx={l + w * at} cy={t + h / 2} rx={w * 0.11} ry={h / 2} fill="#f59132" />
          <path d={`M${l + w * at} ${t + 2} q2 -10 9 -11`} fill="none" stroke="#4f6b2a" strokeWidth="4" />
        </g>
      ))}
    </g>
  ),
  mushroom: (l, t, w, h) => (
    <g>
      <rect x={l + w * 0.3} y={t + h * 0.4} width={w * 0.4} height={h * 0.6} rx="6" fill="#f0e2c6" />
      <path d={`M${l - 8} ${t + h * 0.5} Q${l} ${t} ${l + w / 2} ${t} Q${l + w} ${t} ${l + w + 8} ${t + h * 0.5} Z`} fill="#c8402f" />
      {[[0.2, 0.28], [0.5, 0.14], [0.76, 0.32]].map(([px, py]) => (
        <circle key={px} cx={l + w * px} cy={t + h * py} r="4" fill="#fff" />
      ))}
    </g>
  ),
  hay: (l, t, w, h) => (
    <g stroke="#a57c22" strokeWidth="2">
      <rect x={l} y={t} width={w} height={h} rx="8" fill="#e3b84a" />
      <path d={`M${l + 6} ${t + h * 0.3} h${w - 12} M${l + 10} ${t + h * 0.55} h${w - 24} M${l + 6} ${t + h * 0.78} h${w - 14}`} fill="none" />
      <path d={`M${l + w * 0.3} ${t} v${h} M${l + w * 0.7} ${t} v${h}`} stroke="#7b4a26" strokeWidth="4" />
    </g>
  ),
  beehive: (l, t, w, h) => (
    <g fill="#e8b04a" stroke="#96671f" strokeWidth="2">
      {[0, 1, 2, 3].map((n) => (
        <rect key={n} x={l + [7, 2, -2, 1][n]} y={t + (n * h) / 4} width={w - 2 * [7, 2, -2, 1][n]} height={h / 4} rx={h / 8} />
      ))}
      <circle cx={l + w / 2} cy={t + h * 0.72} r="6" fill="#4a3210" />
    </g>
  ),
  planter: (l, t, w, h) => (
    <g>
      {planks(l, t + 12, w, h - 12, "#8f6a4c", "#7d5a3f", DARK)}
      {[0.12, 0.3, 0.5, 0.7, 0.88].map((at, n) => (
        <circle key={at} cx={l + w * at} cy={t + 6 + (n % 2) * 4} r="8" fill={n % 2 ? "#c89bf5" : "#ff9fbd"} />
      ))}
    </g>
  ),
  pot: (l, t, w, h) => (
    <g fill="#b5603a" stroke="#6e3420" strokeWidth="2">
      <path d={`M${l + 8} ${t + 8} Q${l - 8} ${t + h * 0.55} ${l + 8} ${t + h} H${l + w - 8} Q${l + w + 8} ${t + h * 0.55} ${l + w - 8} ${t + 8} Z`} />
      <rect x={l + 3} y={t} width={w - 6} height="9" rx="3" />
      <path d={`M${l + 2} ${t + h * 0.55} l8 -8 l8 8 l8 -8 l8 8 l8 -8`} fill="none" stroke="#f0c08a" />
    </g>
  ),
  crystal: (l, t, w, h) => (
    <g fill="#8fe3f0" stroke="#e5fdff" strokeWidth="1.5" strokeLinejoin="round">
      <path d={`M${l} ${t + h} L${l + 4} ${t + 16} L${l + 13} ${t} L${l + 22} ${t + 18} L${l + 22} ${t + h} Z`} />
      <path d={`M${l + 18} ${t + h} L${l + 22} ${t + 12} L${l + 33} ${t} L${l + w} ${t + 20} L${l + w} ${t + h} Z`} opacity="0.8" />
    </g>
  ),
};

// Steps are built from whatever the environment uses for its big obstacle.
const STEP_LOOK = { crates: "crates", rocks: "rocks", castle: "bricks", ice: "ice", hay: "hay", planter: "crates", bricks: "bricks" };

// Something to stand on. (x, y) is the left end of its base.
export function Block({ look, x, y, width, height, biome }) {
  const name = look === "step" ? STEP_LOOK[biome.looks.big] : biome.looks[look];
  return LOOKS[name](x, y - height, width, height);
}

// A barrier to crouch under. (x, y) is the left end of its underside.
export function Barrier({ x, y, width, biome }) {
  const kind = biome.looks.barrier;
  const right = x + width;
  const ropes = <path d={`M${x + 14} ${y - 30} V-500 M${right - 14} ${y - 30} V-500`} stroke="#4a3524" strokeWidth="4" />;
  const dots = (gap) => Array.from({ length: Math.floor((width - 12) / gap) + 1 }, (_, n) => x + 8 + n * gap);

  if (kind === "icicles") {
    const teeth = Math.round(width / 18);
    const step = width / teeth;
    const tips = Array.from({ length: teeth }, (_, n) => `L${right - (n + 0.5) * step} ${y} L${right - (n + 1) * step} ${y - 18}`).join(" ");
    return (
      <g>
        {ropes}
        <path d={`M${x} ${y - 46} H${right} V${y - 18} ${tips} Z`} fill="#bfe6fb" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
      </g>
    );
  }
  if (kind === "torii") {
    return (
      <g fill="#c8433d">
        <path d={`M${x + 8} ${y} V-500 M${right - 8} ${y} V-500`} stroke="#c8433d" strokeWidth="6" />
        <rect x={x} y={y - 18} width={width} height="18" />
        <path d={`M${x - 14} ${y - 46} Q${x + width / 2} ${y - 36} ${right + 14} ${y - 46} l-4 16 Q${x + width / 2} ${y - 22} ${x - 10} ${y - 30} Z`} fill="#8e2a2c" />
      </g>
    );
  }
  if (kind === "net") {
    return (
      <g>
        {ropes}
        <rect x={x} y={y - 52} width={width} height="10" rx="4" fill="#8a5a34" />
        <g stroke="#e9ddb8" strokeWidth="2" fill="none">
          {dots(18).map((at) => (
            <path key={at} d={`M${at} ${y - 42} q8 20 0 34`} />
          ))}
          <path d={`M${x} ${y - 28} H${right} M${x} ${y - 14} H${right}`} />
        </g>
        {dots(26).map((at) => (
          <circle key={at} cx={at} cy={y - 6} r="6" fill="#e5744d" />
        ))}
      </g>
    );
  }
  if (kind === "arch") {
    return (
      <g>
        {ropes}
        <rect x={x} y={y - 22} width={width} height="14" rx="7" fill="#4f7d45" />
        {dots(15).map((at, n) => (
          <circle key={at} cx={at} cy={y - 9 - (n % 3) * 7} r="8" fill={["#c89bf5", "#ff9fbd", "#fff0a8"][n % 3]} />
        ))}
      </g>
    );
  }
  if (kind === "lintel") {
    return (
      <g>
        {ropes}
        {bricks(x, y - 44, width, 44, "#d69a64", "#bf7f4e", "#7a4428")}
      </g>
    );
  }
  const leaf = biome.tree === "autumn" ? "#d9632b" : biome.edge;
  return (
    <g>
      {ropes}
      {lying(x, y - 34, width, 34, WOOD, PALE, DARK)}
      {dots(20).map((at, n) => (
        <ellipse key={at} cx={at + 16} cy={y - 32 + (n % 2) * 4} rx="10" ry="6" fill={leaf} />
      ))}
    </g>
  );
}
