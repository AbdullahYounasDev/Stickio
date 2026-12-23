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
  switch (kind) {
    case "tent":
      return (
        <g>
          <path d="M-60 0 L0 -70 L60 0 Z" fill="#46527f" />
          <path d="M-16 0 L0 -44 L16 0 Z" fill="#ffc46b" />
          <circle cx="92" cy="-6" r={11 + Math.sin(time * 9) * 2} fill="#ff9a3c" />
          <circle cx="92" cy="-8" r="5" fill="#ffe08a" />
        </g>
      );
    case "pagoda":
      return (
        <g fill="#6e4a70">
          {[0, 1, 2, 3].map((n) => (
            <g key={n} transform={`translate(0 ${-n * 42})`}>
              <rect x={-30 + n * 5} y="-30" width={60 - n * 10} height="30" />
              <path d={`M${-52 + n * 7} -26 Q0 -46 ${52 - n * 7} -26 L${30 - n * 5} -44 H${-30 + n * 5} Z`} fill="#4f3457" />
              <rect x="-4" y="-20" width="8" height="12" fill="#ffd9a0" />
            </g>
          ))}
          <path d="M0 -170 v-24" stroke="#4f3457" strokeWidth="4" />
        </g>
      );
    case "boat":
      return (
        <g transform={`translate(0 ${-18 + Math.sin(time * 1.4) * 3}) rotate(${Math.sin(time) * 2})`}>
          <path d="M-46 0 H46 L30 16 H-30 Z" fill="#7a3f35" />
          <path d="M0 0 V-82" stroke="#5a3a2a" strokeWidth="4" />
          <path d="M3 -80 L44 -12 H3 Z" fill="#fff" />
          <path d="M-3 -66 L-32 -12 H-3 Z" fill="#ffd3a8" />
        </g>
      );
    case "cabin":
      return (
        <g>
          <rect x="-48" y="-52" width="96" height="52" fill="#6b4634" />
          <path d="M-62 -48 L0 -100 L62 -48 Z" fill="#f5f9fd" />
          <rect x="-30" y="-36" width="22" height="20" fill="#ffd978" />
          <rect x="12" y="-32" width="20" height="32" fill="#3f2a20" />
          {[0, 1, 2].map((n) => {
            const t = (time * 0.25 + n / 3) % 1;
            return <circle key={n} cx={30 + t * 26} cy={-92 - t * 60} r={6 + t * 12} fill="#fff" opacity={0.6 * (1 - t)} />;
          })}
        </g>
      );
    case "balloon":
      return (
        <g transform={`translate(0 ${-190 + Math.sin(time * 0.7) * 12})`}>
          <path d="M-22 40 L-10 70 M22 40 L10 70" stroke="#4a2f22" strokeWidth="2" />
          <ellipse cx="0" cy="0" rx="42" ry="50" fill="#d9573f" />
          <ellipse cx="0" cy="0" rx="18" ry="50" fill="#f5c04a" />
          <rect x="-13" y="68" width="26" height="18" rx="3" fill="#7a4b2c" />
        </g>
      );
    case "windmill":
      return (
        <g>
          <path d="M-30 0 L-18 -100 H18 L30 0 Z" fill="#ece3d8" />
          <path d="M-24 -98 L0 -122 L24 -98 Z" fill="#a34f4f" />
          <g transform={`translate(0 -96) rotate(${(time * 25) % 360})`}>
            {[0, 90, 180, 270].map((a) => (
              <path key={a} d="M0 0 L6 -70 L22 -68 L8 -8 Z" transform={`rotate(${a})`} fill="#fff" stroke="#8a7a6a" strokeWidth="2" />
            ))}
            <circle r="7" fill="#8a7a6a" />
          </g>
        </g>
      );
    case "pyramid":
      return (
        <g>
          <path d="M-130 0 L-30 -130 L70 0 Z" fill="#c77a52" />
          <path d="M-30 -130 L70 0 H10 Z" fill="#9d5640" />
          <path d="M40 0 L100 -78 L160 0 Z" fill="#b06a4c" />
        </g>
      );
    default:
      return (
        <g>
          <path d="M-62 0 C-62 -76 62 -76 62 0 Z" fill="#cfeaf7" />
          <path d="M-52 -26 H52 M-34 -48 H34 M-20 -26 V0 M18 -26 V0 M0 -48 V-26" stroke="#8fb8d0" strokeWidth="2" />
          <path d="M40 0 V-20 C40 -40 70 -40 70 -20 V0 Z" fill="#cfeaf7" />
          <path d="M47 0 V-18 C47 -30 63 -30 63 -18 V0 Z" fill="#ffcf7a" />
        </g>
      );
  }
}

const wrap = (v, size) => ((v % size) + size) % size;

const WEATHER = {
  snow: { n: 80, vx: -14, vy: 40, color: ["#fff"], r: 2.4 },
  leaves: { n: 30, vx: -30, vy: 30, color: ["#d9632b", "#e8a33a"], r: 4.5 },
  petals: { n: 40, vx: -26, vy: 24, color: ["#ffc2d6", "#fff0f5"], r: 4 },
  sand: { n: 45, vx: -120, vy: 5, color: ["#ffd9a0"], r: 1.3 },
  fireflies: { n: 24, vx: 6, vy: -5, color: ["#e4ff8a"], r: 2.2 },
  sparkle: { n: 40, vx: -4, vy: 9, color: ["#dffcff"], r: 1.8 },
  butterflies: { n: 9, vx: 16, vy: 0, color: ["#fff0a8", "#ff9fbd", "#fff"], r: 5 },
  gulls: { n: 6, vx: 34, vy: 0, color: ["#fff"], r: 9 },
};

export function Weather({ kind, width, time, camera }) {
  const style = WEATHER[kind];

  return (
    <g pointerEvents="none">
      {Array.from({ length: style.n }, (_, i) => {
        const pace = 0.6 + noise(i + 40) * 0.8;
        const sway = Math.sin(time * 1.2 + i) * 12;
        const x = wrap(noise(i + 1) * (width + 60) + time * style.vx * pace - camera * 0.5 + sway, width + 60) - 30;
        const r = style.r * (0.6 + noise(i + 3) * 0.7);
        const color = style.color[i % style.color.length];

        if (kind === "gulls" || kind === "butterflies") {
          const gull = kind === "gulls";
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

        const y = wrap(noise(i + 2) * 620 + time * style.vy * pace + sway, 620) - 10;
        const flat = kind === "leaves" || kind === "petals";
        const twinkle = kind === "fireflies" || kind === "sparkle" ? 0.5 + 0.5 * Math.sin(time * 2.5 + i) : 0.85;
        return (
          <ellipse key={i} cx={x} cy={y} fill={color} opacity={twinkle}
            rx={kind === "sand" ? r * 6 : r} ry={flat ? r * 0.55 : r}
            transform={flat ? `rotate(${(time * 70 + i * 47) % 360} ${x} ${y})` : undefined} />
        );
      })}
    </g>
  );
}
