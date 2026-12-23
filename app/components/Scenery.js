// Plants, far-off landmarks and weather. Each environment picks its own.
import { noise } from "./level";

// (0, 0) is the foot of the plant.
export function Plant({ kind, color }) {
  if (kind === "cactus") {
    return (
      <g stroke={color} strokeLinecap="round" fill="none">
        <path d="M0 0 V-130" strokeWidth="22" />
        <path d="M0 -60 H-30 V-100 M0 -78 H32 V-122" strokeWidth="14" strokeLinejoin="round" />
      </g>
    );
  }
  if (kind === "autumn" || kind === "sakura") {
    return (
      <g>
        <path d="M0 0 V-90 M0 -55 L-22 -86 M0 -68 L24 -100" stroke="#5a3424" strokeWidth="8" fill="none" />
        <g fill={color}>
          <circle cx="0" cy="-122" r="36" />
          <circle cx="-30" cy="-95" r="27" opacity="0.9" />
          <circle cx="30" cy="-104" r="29" opacity="0.85" />
        </g>
        {kind === "sakura" && (
          <g fill="#ffd7e5">
            {[[-24, -108], [6, -138], [26, -112], [-4, -100], [38, -92], [-38, -88]].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="8" />
            ))}
          </g>
        )}
      </g>
    );
  }
  if (kind === "bamboo") {
    return (
      <g stroke={color} fill="none" strokeLinecap="round">
        {[[-18, -150, 0], [4, -200, 1], [24, -125, 2]].map(([x, top, n]) => (
          <g key={n}>
            <path d={`M${x} 0 L${x + 4} ${top}`} strokeWidth="8" strokeDasharray="30 3" strokeLinecap="butt" />
            <path d={`M${x + 4} ${top + 20} q22 -16 34 -6 M${x + 3} ${top + 55} q-24 -14 -34 -2`} strokeWidth="5" />
          </g>
        ))}
      </g>
    );
  }
  if (kind === "dead") {
    return (
      <path d="M0 0 L-3 -70 L-30 -104 L-48 -100 M-30 -104 L-34 -132 M-3 -70 L6 -118 L-8 -150 M6 -118 L28 -138 M-1 -54 L30 -88 L52 -86 M30 -88 L36 -112" fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    );
  }
  if (kind === "palm") {
    return (
      <g fill="none" strokeLinecap="round">
        <path d="M0 0 Q18 -70 4 -140" stroke="#8a6238" strokeWidth="11" />
        <path d="M4 -140 q-40 -26 -70 8 M4 -140 q-24 -44 -62 -30 M4 -140 q4 -46 40 -40 M4 -140 q38 -30 66 6 M4 -140 q34 -2 46 36" stroke={color} strokeWidth="10" />
      </g>
    );
  }
  if (kind === "cypress") {
    return (
      <g>
        <rect x="-4" y="-20" width="8" height="22" fill="#4a3524" />
        <path d="M0 -170 C30 -110 30 -40 0 -16 C-30 -40 -30 -110 0 -170 Z" fill={color} />
      </g>
    );
  }
  return (
    <g fill={color}>
      <rect x="-5" y="-42" width="10" height="44" />
      <path d="M0 -150 L34 -86 L18 -90 L46 -34 L-46 -34 L-18 -90 L-34 -86 Z" />
      {kind === "snowpine" && <path d="M0 -150 L22 -108 L8 -114 L-4 -106 L-22 -108 Z M18 -90 L32 -62 L14 -68 Z" fill="#fff" />}
    </g>
  );
}

// Something to look at in the distance. (0, 0) is its base.
export function Landmark({ kind, time }) {
  const flag = (x, y, color) => (
    <g>
      <path d={`M${x} ${y} v-34`} stroke="#2c2320" strokeWidth="3" />
      <path d={`M${x} ${y - 34} q14 ${Math.sin(time * 4 + x) * 6} 28 0 v16 q-14 ${Math.sin(time * 4 + x) * 6} -28 0 Z`} fill={color} />
    </g>
  );
  const ship = (sail, mark) => (
    <g transform={`translate(0 ${-18 + Math.sin(time * 1.4) * 3}) rotate(${Math.sin(time) * 2})`}>
      <path d="M-70 -8 Q0 26 70 -8 L54 18 H-54 Z" fill="#4a2c20" />
      <path d="M-22 0 V-96 M28 0 V-76" stroke="#3a241a" strokeWidth="4" />
      <path d="M-48 -88 H4 Q14 -56 4 -28 H-48 Q-36 -58 -48 -88 Z M8 -70 H48 Q56 -48 48 -24 H8 Q16 -46 8 -70 Z" fill={sail} />
      {mark}
    </g>
  );

  switch (kind) {
    case "temple":
      return (
        <g fill="#d9c7a8">
          <rect x="-90" y="-10" width="180" height="10" />
          {[-72, -44, -16, 12, 40, 68].map((x) => <rect key={x} x={x - 5} y="-84" width="12" height="74" />)}
          <rect x="-86" y="-98" width="172" height="14" />
          <path d="M-90 -98 L0 -134 L90 -98 Z" fill="#c4ae8c" />
        </g>
      );
    case "dojo":
    case "shiro": {
      const wall = kind === "shiro" ? "#efe4d4" : "#2b3f4c";
      return (
        <g>
          {kind === "shiro" && <path d="M-80 0 L-60 -34 H60 L80 0 Z" fill="#6a5a62" />}
          {[0, 1, 2].map((n) => (
            <g key={n} transform={`translate(0 ${-n * 42 - (kind === "shiro" ? 34 : 0)})`}>
              <rect x={-42 + n * 9} y="-30" width={84 - n * 18} height="30" fill={wall} />
              <path d={`M${-66 + n * 10} -26 Q0 -44 ${66 - n * 10} -26 L${40 - n * 9} -44 H${-40 + n * 9} Z`} fill="#23303c" />
              <rect x="-5" y="-20" width="10" height="12" fill="#ffd28a" />
            </g>
          ))}
        </g>
      );
    }
    case "domes":
      return (
        <g fill="#8a4a5e">
          <rect x="-96" y="-46" width="192" height="46" />
          <rect x="-34" y="-80" width="68" height="40" />
          <path d="M-36 -78 C-46 -112 -8 -112 0 -136 C8 -112 46 -112 36 -78 Z M-90 -44 C-92 -72 -52 -72 -54 -44 Z M54 -44 C52 -72 92 -72 90 -44 Z" fill="#c77a5a" />
          <rect x="-112" y="-118" width="14" height="118" />
          <path d="M-114 -116 q9 -28 18 0 Z" />
          {[-66, -14, 22, 62].map((x) => <path key={x} d={`M${x} -10 v-14 q7 -12 14 0 v14 Z`} fill="#ffd28a" />)}
        </g>
      );
    case "church":
      return (
        <g fill="#111815">
          <path d="M-60 0 V-62 L-28 -86 L4 -62 V0 Z" />
          <path d="M4 0 V-118 L14 -106 L22 -126 L30 -100 L34 -108 V0 Z" />
          <path d="M19 -126 V-150 M10 -142 H28" stroke="#111815" strokeWidth="5" />
          <path d="M-36 0 V-30 q8 -14 16 0 V0 Z" fill="#9fd44a" opacity="0.7" />
          <path d="M55 0 v-24 M46 -16 h18 M82 0 v-18 M75 -12 h14 M-86 0 v-20 M-94 -13 h16" stroke="#111815" strokeWidth="5" />
        </g>
      );
    case "longship":
      return ship("#e8ded0", <path d="M-34 -86 V-30 M-14 -86 V-30 M28 -68 V-26 M-70 -8 q-18 -20 -8 -38 q14 2 16 14" stroke="#b8392f" strokeWidth="8" fill="none" />);
    case "galleon":
      return ship("#f2ead8", <g><rect x="-22" y="-118" width="30" height="20" fill="#111" /><circle cx="-7" cy="-110" r="5" fill="#fff" /></g>);
    default:
      return (
        <g fill="#787d80">
          <rect x="-70" y="-60" width="140" height="60" />
          {[-84, 56].map((x) => (
            <g key={x}>
              <rect x={x} y="-98" width="28" height="98" fill="#868b8e" />
              <path d={`M${x - 5} -98 L${x + 14} -130 L${x + 33} -98 Z`} fill="#7a3b3b" />
              <rect x={x + 10} y="-80" width="8" height="14" fill="#2c2320" />
            </g>
          ))}
          {[-56, -32, -8, 16, 40].map((x) => <rect key={x} x={x} y="-70" width="14" height="10" />)}
          <path d="M-16 0 V-24 q16 -22 32 0 V0 Z" fill="#2c2320" />
          {flag(-70, -128, "#c0392f")}
          {flag(70, -128, "#2f5fa8")}
        </g>
      );
  }
}

// A soldier (or zombie) far away. (0, 0) is between the feet; marches on the spot.
export function Soldier({ kind, time, phase }) {
  const step = Math.sin(time * (kind === "zombie" ? 2.2 : 5) + phase) * (kind === "ninja" ? 12 : 8);
  const zombie = kind === "zombie";
  const color = { spartan: "#4a241c", ninja: "#05080c", arab: "#4a2430", zombie: "#6f8a4a", viking: "#2c3c4c", knight: "#3c4248", samurai: "#3a2236", pirate: "#123844" }[kind];
  return (
    <g stroke={color} strokeWidth="6" strokeLinecap="round" fill="none" transform={zombie ? `rotate(${9 + Math.sin(time + phase) * 5})` : undefined}>
      <path d={`M${-step} 0 L0 -26 L${step} 0 M0 -26 L0 -52`} />
      <path d={zombie ? `M0 -48 L24 ${-46 + step * 0.4} M0 -44 L22 ${-36 - step * 0.4}` : "M0 -46 L14 -34 M0 -46 L-10 -30"} strokeWidth="5" />
      <circle cx={zombie ? 3 : 0} cy="-62" r="9" fill={color} stroke="none" />
      {kind === "spartan" && <g><path d="M14 0 V-88" strokeWidth="3" /><circle cx="-4" cy="-38" r="13" fill="#b8863a" stroke="none" /><path d="M-10 -68 q10 -16 20 -2" stroke="#b8392f" /></g>}
      {kind === "ninja" && <path d="M-8 -30 L12 -66 M-6 -64 q-16 2 -22 10" strokeWidth="3" />}
      {kind === "arab" && <g><path d="M-9 -64 q9 -16 18 0" stroke="#e8dcc0" /><path d="M14 -34 q22 -6 26 -24" strokeWidth="3" stroke="#d8dde4" /></g>}
      {kind === "viking" && <g><path d="M-8 -68 q-10 -2 -10 -12 M8 -68 q10 -2 10 -12" stroke="#e8ded0" strokeWidth="3" /><circle cx="8" cy="-38" r="12" fill="#9c3a30" stroke="none" /></g>}
      {kind === "knight" && <g><path d="M14 -34 V-78 M8 -44 H20" strokeWidth="3" stroke="#c9d0d8" /><path d="M-16 -46 h16 v14 l-8 10 l-8 -10 Z" fill="#8a2f2a" stroke="none" /></g>}
      {kind === "samurai" && <g><path d="M12 -34 q22 -10 30 -34" strokeWidth="3" stroke="#d8dde4" /><path d="M-12 -68 L0 -74 L12 -68 M-10 -72 q-4 -10 -10 -10 M10 -72 q4 -10 10 -10" strokeWidth="3" /></g>}
      {kind === "pirate" && <g><path d="M-14 -68 q14 -14 28 0 Z" fill="#111" /><path d="M14 -34 q18 -8 20 -26" strokeWidth="3" stroke="#d8dde4" /></g>}
    </g>
  );
}

const wrap = (v, size) => ((v % size) + size) % size;

const WEATHER = {
  snow: { n: 80, vx: -14, vy: 40, color: ["#fff"], r: 2.4 },
  leaves: { n: 30, vx: -30, vy: 30, color: ["#8fbf5a", "#5f8f3f"], r: 4.5 },
  petals: { n: 40, vx: -26, vy: 24, color: ["#ffc2d6", "#fff0f5"], r: 4 },
  sand: { n: 45, vx: -120, vy: 5, color: ["#ffd9a0"], r: 1.3 },
  fireflies: { n: 24, vx: 6, vy: -5, color: ["#e4ff8a"], r: 2.2 },
  sparkle: { n: 40, vx: -4, vy: 9, color: ["#dffcff"], r: 1.8 },
  butterflies: { n: 9, vx: 16, vy: 0, color: ["#fff0a8", "#ff9fbd", "#fff"], r: 5 },
  spores: { n: 30, vx: -5, vy: -14, color: ["#b6e35a"], r: 2.4 },
  embers: { n: 30, vx: -12, vy: -26, color: ["#ffb45a", "#ff7a3c"], r: 2 },
  crows: { n: 6, vx: 40, vy: 0, color: ["#1d2126"], r: 10 },
  gulls: { n: 6, vx: 34, vy: 0, color: ["#fff"], r: 9 },
};

export function Weather({ kind, width, time, camera, top = 0, lite = false }) {
  const style = WEATHER[kind];

  return (
    <g pointerEvents="none">
      {Array.from({ length: lite ? Math.ceil(style.n / 3) : style.n }, (_, i) => {
        const pace = 0.6 + noise(i + 40) * 0.8;
        const sway = Math.sin(time * 1.2 + i) * 12;
        const x = wrap(noise(i + 1) * (width + 60) + time * style.vx * pace - camera * 0.5 + sway, width + 60) - 30;
        const r = style.r * (0.6 + noise(i + 3) * 0.7);
        const color = style.color[i % style.color.length];

        if (kind === "gulls" || kind === "crows" || kind === "butterflies") {
          const gull = kind !== "butterflies";
          const y = (gull ? 90 : 320) + noise(i + 2) * (gull ? 110 : 130) + Math.sin(time * (gull ? 1 : 2.3) + i) * (gull ? 9 : 26);
          const flap = Math.sin(time * (gull ? 5 : 16) + i * 2);
          return gull ? (
            <path key={i} d={`M${x - r} ${y - flap * r * 0.5} Q${x - r / 2} ${y - r * 0.5} ${x} ${y} Q${x + r / 2} ${y - r * 0.5} ${x + r} ${y - flap * r * 0.5}`} fill="none" stroke={color} strokeWidth="2.5" />
          ) : (
            <g key={i} transform={`translate(${x} ${y}) scale(${0.3 + Math.abs(flap) * 0.7} 1)`} fill={color}>
              <ellipse cx={-r * 0.8} cy={-2} rx={r} ry={r * 0.8} />
              <ellipse cx={r * 0.8} cy={-2} rx={r} ry={r * 0.8} />
            </g>
          );
        }

        const y = wrap(noise(i + 2) * (620 - top) + time * style.vy * pace + sway, 620 - top) - 10 + top;
        const flat = kind === "leaves" || kind === "petals";
        const twinkle = ["fireflies", "sparkle", "spores", "embers"].includes(kind) ? 0.5 + 0.5 * Math.sin(time * 2.5 + i) : 0.85;
        return (
          <ellipse key={i} cx={x} cy={y} fill={color} opacity={twinkle}
            rx={kind === "sand" ? r * 6 : r} ry={flat ? r * 0.55 : r}
            transform={flat ? `rotate(${(time * 70 + i * 47) % 360} ${x} ${y})` : undefined} />
        );
      })}
    </g>
  );
}
