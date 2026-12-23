// Things on the path. Each environment has its own; the sizes match what the man bumps into.

const WOOD = "#7a4b2c", PALE = "#d9a86c", DARK = "#3d2415", STONE = "#9aa0a8", SHADE = "#676d78", IRON = "#4a4f57", GOLD = "#e8b84a";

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
  // Sparta
  drum: (l, t, w, h) => (
    <g stroke="#8d816a" strokeWidth="2">
      <rect x={l} y={t} width={w} height={h} rx="6" fill="#e8e0cf" />
      {[0.2, 0.4, 0.6, 0.8].map((at) => <path key={at} d={`M${l + w * at} ${t + 3} v${h - 6}`} />)}
      <rect x={l - 3} y={t} width="8" height={h} fill="#d3c8b2" />
    </g>
  ),
  amphora: (l, t, w, h) => (
    <g fill="#c0653a" stroke="#52250f" strokeWidth="2">
      <path d={`M${l + w * 0.3} ${t + 6} C${l - 10} ${t + h * 0.3} ${l} ${t + h * 0.8} ${l + w * 0.34} ${t + h} H${l + w * 0.66} C${l + w} ${t + h * 0.8} ${l + w + 10} ${t + h * 0.3} ${l + w * 0.7} ${t + 6} Z`} />
      <path d={`M${l + w * 0.3} ${t + 8} q-18 0 -10 18 M${l + w * 0.7} ${t + 8} q18 0 10 18`} fill="none" strokeWidth="4" />
      <rect x={l + w * 0.22} y={t} width={w * 0.56} height="8" rx="3" />
      <path d={`M${l + 4} ${t + h * 0.48} H${l + w - 4}`} stroke="#2a1006" strokeWidth="7" />
    </g>
  ),
  shields: (l, t, w, h) => (
    <g>
      <rect x={l} y={t} width={w} height={h} fill="#6d5a44" />
      <path d={`M${l} ${t + 2} H${l + w}`} stroke="#c89a4a" strokeWidth="5" />
      {[0.24, 0.76].map((at) => (
        <g key={at}>
          <circle cx={l + w * at} cy={t + h / 2 + 2} r={h * 0.42} fill="#c89a4a" stroke="#5e431c" strokeWidth="3" />
          <path d={`M${l + w * at - 9} ${t + h * 0.72} L${l + w * at} ${t + h * 0.3} L${l + w * at + 9} ${t + h * 0.72}`} fill="none" stroke="#9c2a22" strokeWidth="5" />
        </g>
      ))}
    </g>
  ),
  // Ninja
  bamboo: (l, t, w, h) => (
    <g stroke="#2f4a1e" strokeWidth="2">
      {[0, 1, 2].map((n) => <rect key={n} x={l} y={t + (n * h) / 3} width={w} height={h / 3} rx={h / 6} fill={n % 2 ? "#8fae4a" : "#a3c257"} />)}
      <path d={`M${l + w * 0.2} ${t} v${h} M${l + w * 0.78} ${t} v${h}`} stroke="#6b4a2a" strokeWidth="6" />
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
  palisade: (l, t, w, h) => (
    <g stroke={DARK} strokeWidth="2">
      {[0, 1, 2, 3, 4].map((n) => (
        <path key={n} d={`M${l + (n * w) / 5} ${t + h} V${t + 10} l${w / 10} -10 l${w / 10} 10 V${t + h} Z`} fill={n % 2 ? "#7d5433" : "#93653e"} />
      ))}
      <path d={`M${l} ${t + h * 0.4} H${l + w} M${l} ${t + h * 0.75} H${l + w}`} stroke="#c9b27a" strokeWidth="4" />
    </g>
  ),
  // Arabia
  carpet: (l, t, w, h) => (
    <g stroke="#4a1410" strokeWidth="2">
      <rect x={l} y={t} width={w} height={h} rx={h / 2} fill="#a8322c" />
      <path d={`M${l + w * 0.34} ${t} v${h} M${l + w * 0.62} ${t} v${h}`} stroke={GOLD} strokeWidth="7" />
      <ellipse cx={l + h * 0.4} cy={t + h / 2} rx={h * 0.4} ry={h / 2} fill="#d9534a" />
      <ellipse cx={l + h * 0.4} cy={t + h / 2} rx={h * 0.18} ry={h * 0.24} fill={GOLD} />
    </g>
  ),
  jar: (l, t, w, h) => (
    <g fill="#b5603a" stroke="#6e3420" strokeWidth="2">
      <path d={`M${l + 8} ${t + 8} Q${l - 8} ${t + h * 0.55} ${l + 8} ${t + h} H${l + w - 8} Q${l + w + 8} ${t + h * 0.55} ${l + w - 8} ${t + 8} Z`} />
      <rect x={l + 3} y={t} width={w - 6} height="9" rx="3" />
      <path d={`M${l + 2} ${t + h * 0.55} l8 -8 l8 8 l8 -8 l8 8 l8 -8`} fill="none" stroke="#f0c08a" />
    </g>
  ),
  market: (l, t, w, h) => (
    <g>
      {planks(l, t + 14, w, h - 14, "#bd8550", "#a8713f", DARK)}
      {[0.14, 0.34, 0.54].map((at) => <circle key={at} cx={l + w * at} cy={t + 9} r="9" fill="#e9791f" stroke="#9c4a12" />)}
      <path d={`M${l + w * 0.68} ${t + 14} q4 -18 14 -14 q10 4 8 14 Z`} fill="#3f6fb0" stroke="#1d3a66" />
    </g>
  ),
  // Zombies
  coffin: (l, t, w, h) => (
    <g stroke="#1c120c" strokeWidth="2">
      <path d={`M${l} ${t + h * 0.5} L${l + w * 0.24} ${t} H${l + w} V${t + h} H${l + w * 0.24} Z`} fill="#5a4030" />
      <path d={`M${l + w * 0.5} ${t + 6} V${t + h - 6} M${l + w * 0.36} ${t + h * 0.4} H${l + w * 0.64}`} stroke="#b9b39a" strokeWidth="4" />
    </g>
  ),
  grave: (l, t, w, h) => (
    <g>
      <path d={`M${l} ${t + h} V${t + w / 2} A${w / 2} ${w / 2} 0 0 1 ${l + w} ${t + w / 2} V${t + h} Z`} fill="#8b9086" stroke="#3b4038" strokeWidth="2" />
      <text x={l + w / 2} y={t + h * 0.55} textAnchor="middle" fontSize="14" fontFamily="Georgia, serif" fill="#2c2f2a">RIP</text>
      <path d={`M${l + 6} ${t + h * 0.65} l8 8 l-4 6`} fill="none" stroke="#3b4038" strokeWidth="2" />
    </g>
  ),
  crypt: (l, t, w, h) => (
    <g>
      {bricks(l, t, w, h, "#6d716a", "#5a5e57", "#2c2f2a")}
      <circle cx={l + w / 2} cy={t + h * 0.45} r="12" fill="#e3e0cc" />
      <path d={`M${l + w / 2 - 6} ${t + h * 0.62} h12 v8 h-12 Z`} fill="#e3e0cc" />
      <path d={`M${l + w / 2 - 6} ${t + h * 0.43} h3 M${l + w / 2 + 3} ${t + h * 0.43} h3`} stroke="#14160f" strokeWidth="5" />
    </g>
  ),
  // Vikings
  logs: (l, t, w, h) => lying(l, t, w, h, WOOD, PALE, DARK),
  mead: (l, t, w, h) => (
    <g>
      <path d={`M${l + 3} ${t} H${l + w - 3} Q${l + w + 8} ${t + h / 2} ${l + w - 3} ${t + h} H${l + 3} Q${l - 8} ${t + h / 2} ${l + 3} ${t} Z`} fill="#a5673a" stroke={DARK} strokeWidth="2" />
      <path d={`M${l - 1} ${t + h * 0.25} H${l + w + 1} M${l - 1} ${t + h * 0.75} H${l + w + 1}`} stroke={IRON} strokeWidth="5" />
    </g>
  ),
  runes: (l, t, w, h) => (
    <g stroke="#3f4752" strokeWidth="2">
      <path d={`M${l} ${t + h} L${l + 6} ${t + 8} L${l + w * 0.3} ${t} L${l + w * 0.46} ${t + h} Z`} fill="#8c96a3" />
      <path d={`M${l + w * 0.5} ${t + h} L${l + w * 0.58} ${t + 4} L${l + w * 0.86} ${t} L${l + w} ${t + h} Z`} fill="#737e8c" />
      <path d={`M${l + w * 0.2} ${t + 14} v24 l10 -12 l-10 -4 M${l + w * 0.72} ${t + 12} v28 M${l + w * 0.64} ${t + 20} l16 10`} fill="none" stroke="#7fe6ff" strokeWidth="3" />
    </g>
  ),
  // Knights
  anvil: (l, t, w, h) => (
    <g fill={IRON} stroke="#1f2227" strokeWidth="2">
      <path d={`M${l - 4} ${t + 4} L${l + 14} ${t} H${l + w} V${t + 13} H${l + w * 0.66} L${l + w * 0.6} ${t + h - 10} H${l + w * 0.8} V${t + h} H${l + w * 0.2} V${t + h - 10} H${l + w * 0.4} L${l + w * 0.34} ${t + 13} H${l + 14} Z`} />
    </g>
  ),
  barrel: (l, t, w, h) => (
    <g>
      <path d={`M${l + 3} ${t} H${l + w - 3} Q${l + w + 8} ${t + h / 2} ${l + w - 3} ${t + h} H${l + 3} Q${l - 8} ${t + h / 2} ${l + 3} ${t} Z`} fill="#8f5a34" stroke={DARK} strokeWidth="2" />
      <path d={`M${l - 1} ${t + h * 0.28} H${l + w + 1} M${l - 1} ${t + h * 0.72} H${l + w + 1}`} stroke={IRON} strokeWidth="5" />
    </g>
  ),
  rampart: (l, t, w, h) => (
    <g>
      {bricks(l, t + 12, w, h - 12, "#a4a39c", "#8b8a83", "#4e4d48")}
      {[0, 0.4, 0.8].map((at) => <rect key={at} x={l + w * at} y={t} width={w * 0.2} height="13" fill="#a4a39c" stroke="#4e4d48" strokeWidth="2" />)}
    </g>
  ),
  // Samurai
  taiko: (l, t, w, h) => (
    <g stroke="#3a120c" strokeWidth="2">
      <rect x={l} y={t} width={w} height={h} rx="12" fill="#a8322c" />
      <ellipse cx={l + 12} cy={t + h / 2} rx="12" ry={h / 2} fill="#efe2c4" />
      {[0.35, 0.55, 0.75, 0.92].map((at) => <circle key={at} cx={l + w * at} cy={t + 7} r="3" fill={GOLD} />)}
    </g>
  ),
  sake: (l, t, w, h) => (
    <g stroke="#5a4a2a" strokeWidth="2">
      <rect x={l} y={t} width={w} height={h} rx="8" fill="#e6d3a0" />
      <path d={`M${l} ${t + h * 0.22} H${l + w} M${l} ${t + h * 0.78} H${l + w}`} stroke="#8a6a3a" strokeWidth="5" />
      <circle cx={l + w / 2} cy={t + h / 2} r={w * 0.22} fill="#b5302a" />
    </g>
  ),
  // Pirates
  cannonballs: (l, t, w, h) => (
    <g fill="#2b2f36" stroke="#0f1114" strokeWidth="2">
      {[[0.18, 0.74], [0.5, 0.74], [0.82, 0.74], [0.34, 0.28], [0.66, 0.28]].map(([px, py]) => (
        <g key={`${px}-${py}`}>
          <circle cx={l + w * px} cy={t + h * py} r={h * 0.27} />
          <circle cx={l + w * px - 3} cy={t + h * py - 3} r="2" fill="#aeb6c2" stroke="none" />
        </g>
      ))}
    </g>
  ),
  keg: (l, t, w, h) => (
    <g>
      {LOOKS.barrel(l, t, w, h)}
      <text x={l + w / 2} y={t + h * 0.62} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#f3e2b0">TNT</text>
    </g>
  ),
  chest: (l, t, w, h) => (
    <g stroke={DARK} strokeWidth="2">
      <path d={`M${l} ${t + h * 0.4} Q${l} ${t} ${l + 18} ${t} H${l + w - 18} Q${l + w} ${t} ${l + w} ${t + h * 0.4} Z`} fill="#93603a" />
      <rect x={l} y={t + h * 0.4} width={w} height={h * 0.6} fill="#7d4f2e" />
      <path d={`M${l} ${t + h * 0.4} H${l + w} M${l + 14} ${t + 2} V${t + h} M${l + w - 14} ${t + 2} V${t + h}`} stroke={GOLD} strokeWidth="5" />
      <rect x={l + w / 2 - 8} y={t + h * 0.32} width="16" height="18" rx="3" fill={GOLD} />
    </g>
  ),
};

// Something to stand on. (x, y) is the left end of its base.
export function Block({ look, x, y, width, height, biome }) {
  if (look === "step") return bricks(x, y - height, width, height, ...biome.stone);
  return LOOKS[biome.looks[look]](x, y - height, width, height);
}

// A barrier to crouch under. (x, y) is the left end of its underside.
export function Barrier({ x, y, width, biome }) {
  const kind = biome.looks.barrier;
  const right = x + width;
  const ropes = <path d={`M${x + 14} ${y - 30} V-500 M${right - 14} ${y - 30} V-500`} stroke="#4a3524" strokeWidth="4" />;
  const dots = (gap) => Array.from({ length: Math.floor((width - 12) / gap) + 1 }, (_, n) => x + 8 + n * gap);

  // A row of points hanging from a bar: spears, ninja blades or the teeth of a gate.
  if (kind === "spears" || kind === "blades" || kind === "portcullis") {
    const bar = { spears: "#7a4b2c", blades: "#3a2a20", portcullis: IRON }[kind];
    const tip = kind === "spears" ? "#e0b45a" : "#cfd6de";
    return (
      <g>
        {ropes}
        <rect x={x} y={y - 46} width={width} height="14" fill={bar} stroke="#14100c" strokeWidth="2" />
        {dots(19).map((at) => (
          <g key={at}>
            <path d={`M${at + 2} ${y - 32} V${y - 14}`} stroke={bar} strokeWidth="5" />
            <path d={`M${at - 4} ${y - 15} L${at + 2} ${y} L${at + 8} ${y - 15} Z`} fill={tip} stroke="#14100c" />
          </g>
        ))}
        {kind === "portcullis" && <path d={`M${x} ${y - 22} H${right}`} stroke={bar} strokeWidth="5" />}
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
  if (kind === "awning") {
    const stripe = width / Math.round(width / 23);
    return (
      <g>
        {ropes}
        {Array.from({ length: Math.round(width / 23) }, (_, n) => (
          <path key={n} d={`M${x + n * stripe} ${y - 46} h${stripe} v34 q${-stripe / 2} 16 ${-stripe} 0 Z`} fill={n % 2 ? "#f0e2c0" : "#a8322c"} stroke="#4a1410" />
        ))}
      </g>
    );
  }
  if (kind === "net") {
    return (
      <g>
        {ropes}
        <rect x={x} y={y - 52} width={width} height="10" rx="4" fill="#8a5a34" />
        <g stroke="#e9ddb8" strokeWidth="2" fill="none">
          {dots(18).map((at) => <path key={at} d={`M${at} ${y - 42} q8 20 0 34`} />)}
          <path d={`M${x} ${y - 28} H${right} M${x} ${y - 14} H${right}`} />
        </g>
        {dots(26).map((at) => <circle key={at} cx={at} cy={y - 6} r="6" fill="#2b2f36" />)}
      </g>
    );
  }
  if (kind === "prow") {
    return (
      <g>
        {ropes}
        {lying(x, y - 32, width, 32, "#6b4630", PALE, DARK)}
        <path d={`M${right - 6} ${y - 18} q30 -6 24 -40 q14 4 16 16 l-10 2 l6 8 q-10 22 -36 14 Z`} fill="#8a3f2c" stroke={DARK} strokeWidth="2" />
        {dots(30).map((at) => <circle key={at} cx={at + 14} cy={y - 14} r="11" fill="#c94a3a" stroke={GOLD} strokeWidth="3" />)}
      </g>
    );
  }
  return (
    <g>
      {ropes}
      {lying(x, y - 34, width, 34, "#2d231c", "#5a4a3c", "#0d0a08")}
      {dots(24).map((at, n) => (
        <g key={at} stroke="#9aa096" strokeWidth="2.5" fill="none">
          {[0, 1, 2].slice(0, 2 + (n % 2)).map((k) => <ellipse key={k} cx={at + 6} cy={y - 22 + k * 8} rx="3" ry="5" />)}
        </g>
      ))}
    </g>
  );
}
